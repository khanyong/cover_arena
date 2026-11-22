begin;
create schema if not exists ros_reader_private;
revoke all on schema ros_reader_private from public;
grant usage on schema ros_reader_private to anon, authenticated;
create table ros_reader_private.library (
 slug text primary key check(slug='quantum-vibration-novel'),
 catalog jsonb not null,
 state jsonb not null,
 editions jsonb not null default '{}'::jsonb,
 revision bigint not null,
 updated_at timestamptz not null default now()
);
alter table ros_reader_private.library enable row level security;
revoke all on ros_reader_private.library from public,anon,authenticated;
create table ros_reader_private.history (
 slug text not null, revision bigint not null, state jsonb not null,
 actor uuid, created_at timestamptz not null default now(), primary key(slug,revision)
);
alter table ros_reader_private.history enable row level security;
revoke all on ros_reader_private.history from public,anon,authenticated;

create function ros_reader_private.is_author(c jsonb) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from jsonb_array_elements_text(c->'ownerIds') x where x::uuid=auth.uid());
$$;
create function ros_reader_private.can_read(c jsonb,s jsonb,p_scene text) returns boolean language sql stable security definer set search_path='' as $$
 select s->'scenes'->p_scene->>'release' is not null and (
  s->'scenes'->p_scene->>'policy'='public' or ros_reader_private.is_author(c) or
  exists(select 1 from auth.users u cross join lateral jsonb_array_elements(s->'grants') g
   where u.id=auth.uid() and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
   and lower(u.email)=g->>'email' and g->>'sceneId'=p_scene)
 );
$$;
create function ros_reader_private.read_index() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l ros_reader_private.library%rowtype; output jsonb;
begin
 select * into strict l from ros_reader_private.library where slug='quantum-vibration-novel';
 select jsonb_agg(jsonb_build_object('id',x->>'id','act',x->>'act','title',x->'title',
  'policy',l.state->'scenes'->(x->>'id')->>'policy',
  'ready',l.state->'scenes'->(x->>'id')->>'release' is not null,
  'canRead',ros_reader_private.can_read(l.catalog,l.state,x->>'id')) order by n)
 into output from jsonb_array_elements(l.catalog->'scenes') with ordinality t(x,n);
 return jsonb_build_object('slug',l.slug,'title',l.catalog->'title','revision',l.revision,'signedIn',auth.uid() is not null,'owner',ros_reader_private.is_author(l.catalog),'scenes',output);
end;$$;
create function ros_reader_private.read_scene(p_scene text,p_language text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l ros_reader_private.library%rowtype; id text; e jsonb; metadata jsonb;
begin
 select * into strict l from ros_reader_private.library where slug='quantum-vibration-novel';
 if p_language not in ('en','ko') or not l.state->'scenes' ? p_scene then raise exception 'INVALID_SCENE' using errcode='22023'; end if;
 id:=l.state->'scenes'->p_scene->>'release';
 if id is null then raise exception 'READER_NOT_READY' using errcode='P0001';end if;
 if not ros_reader_private.can_read(l.catalog,l.state,p_scene) then
  if auth.uid() is null then raise exception 'READER_LOGIN_REQUIRED' using errcode='42501';else raise exception 'READER_ACCESS_REQUIRED' using errcode='42501';end if;
 end if;
 e:=l.editions->id;
 if e is null or e->>'sceneId'<>p_scene or encode(extensions.digest(convert_to(e->'texts'->>p_language,'UTF8'),'sha256'),'hex')<>e->'hashes'->>p_language then raise exception 'READER_INTEGRITY';end if;
 select x into metadata from jsonb_array_elements(l.catalog->'scenes') x where x->>'id'=p_scene;
 return jsonb_build_object('sceneId',p_scene,'language',p_language,'title',metadata->'title'->>p_language,'releaseId',id,'text',e->'texts'->>p_language,'sha256',e->'hashes'->>p_language);
end;$$;
create function ros_reader_private.read_admin() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare l ros_reader_private.library%rowtype;
begin
 select * into strict l from ros_reader_private.library where slug='quantum-vibration-novel';
 if not ros_reader_private.is_author(l.catalog) then raise exception 'READER_AUTHOR_ONLY' using errcode='42501';end if;
 return jsonb_build_object('catalog',l.catalog,'state',l.state);
end;$$;
create function ros_reader_private.commit_state(p_expected_revision bigint,p_state jsonb,p_editions jsonb) returns bigint language plpgsql security definer set search_path='' as $$
declare l ros_reader_private.library%rowtype; e jsonb; scene text; id text; language text; key text;
begin
 select * into strict l from ros_reader_private.library where slug='quantum-vibration-novel' for update;
 if not ros_reader_private.is_author(l.catalog) then raise exception 'READER_AUTHOR_ONLY' using errcode='42501';end if;
 if l.revision<>p_expected_revision or (p_state->>'revision')::bigint<>l.revision+1 then raise exception 'READER_REVISION_CONFLICT' using errcode='40001';end if;
 if jsonb_typeof(p_editions)<>'array' or jsonb_array_length(p_editions)>1 or jsonb_typeof(p_state->'scenes')<>'object' or jsonb_typeof(p_state->'grants')<>'array' or jsonb_typeof(p_state->'history')<>'array' then raise exception 'INVALID_READER_STATE';end if;
 if (select array_agg(x order by x) from jsonb_object_keys(p_state->'scenes') x) is distinct from (select array_agg(x order by x) from jsonb_object_keys(l.state->'scenes') x) then raise exception 'INVALID_SCENE';end if;
 for e in select value from jsonb_array_elements(p_editions) loop
  id:=e->>'id';scene:=e->>'sceneId';
  if id !~ '^[a-f0-9]{64}$' or not l.state->'scenes' ? scene or e->>'designation'<>'AUTHOR_DESIGNATED_FINAL_READER_EDITION' or e->>'designatedBy'<>auth.uid()::text then raise exception 'INVALID_READER_EDITION';end if;
  foreach language in array array['en','ko'] loop
   if coalesce(length(e->'texts'->>language),0)=0 or octet_length(e->'texts'->>language)>500000 or encode(extensions.digest(convert_to(e->'texts'->>language,'UTF8'),'sha256'),'hex')<>e->'hashes'->>language then raise exception 'READER_INTEGRITY';end if;
  end loop;
  if l.editions ? id and l.editions->id<>e then raise exception 'IMMUTABLE_READER_CONFLICT';end if;
  l.editions:=l.editions||jsonb_build_object(id,e);
 end loop;
 for key,e in select k,v from jsonb_each(p_state->'scenes') t(k,v) loop
  id:=e->>'release';
  if e->>'policy' not in ('public','restricted') or (id is not null and (l.editions->id is null or l.editions->id->>'sceneId'<>key)) then raise exception 'INVALID_READER_STATE';end if;
 end loop;
 for e in select value from jsonb_array_elements(p_state->'grants') loop
  if not l.state->'scenes' ? (e->>'sceneId') or coalesce(e->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or lower(e->>'email')<>e->>'email' then raise exception 'INVALID_EMAIL';end if;
 end loop;
 update ros_reader_private.library set state=p_state,editions=l.editions,revision=l.revision+1,updated_at=now() where slug=l.slug;
 insert into ros_reader_private.history(slug,revision,state,actor) values(l.slug,l.revision+1,p_state,auth.uid());
 return l.revision+1;
end;$$;
revoke all on all functions in schema ros_reader_private from public;
grant execute on function ros_reader_private.read_index(),ros_reader_private.read_scene(text,text) to anon,authenticated;
grant execute on function ros_reader_private.read_admin(),ros_reader_private.commit_state(bigint,jsonb,jsonb) to authenticated;
-- Public RPC wrappers are invokers. Only private functions have the narrow authority to read manuscript data.
create function public.ros_reader_index() returns jsonb language sql stable security invoker set search_path='' as $$select ros_reader_private.read_index()$$;
create function public.ros_reader_scene(p_scene text,p_language text default 'ko') returns jsonb language sql stable security invoker set search_path='' as $$select ros_reader_private.read_scene(p_scene,p_language)$$;
create function public.ros_reader_admin() returns jsonb language sql stable security invoker set search_path='' as $$select ros_reader_private.read_admin()$$;
create function public.ros_reader_commit(p_expected_revision bigint,p_state jsonb,p_editions jsonb) returns bigint language sql security invoker set search_path='' as $$select ros_reader_private.commit_state(p_expected_revision,p_state,p_editions)$$;
revoke all on function public.ros_reader_index(),public.ros_reader_scene(text,text),public.ros_reader_admin(),public.ros_reader_commit(bigint,jsonb,jsonb) from public;
grant execute on function public.ros_reader_index(),public.ros_reader_scene(text,text) to anon,authenticated;
grant execute on function public.ros_reader_admin(),public.ros_reader_commit(bigint,jsonb,jsonb) to authenticated;
-- Existing manuscript sources belong to the author workspace. Public readers use only designated reader editions.
create policy ros_reader_author_sources on public.novel_documents as restrictive for select to anon,authenticated
 using (not (slug ~ '^quantum-vibration-(novel|vol[234])') or auth.uid()=any(array['3b3baba4-c608-45e5-98e9-fac61577b005'::uuid,'d5355824-7e26-4874-8bd2-ce58ca29a5b8'::uuid]));
notify pgrst,'reload schema';
commit;
