"""Read local sources only; emit proposed exact-body mapping JSON to stdout."""
import json, difflib, hashlib, re
from pathlib import Path
root=Path(__file__).parent
p=json.loads((root/'preflight.json').read_text())
source=Path('/Volumes/ACASIS/Downloads_ACASIS/Office/A1-CH3-SC2-RESTART-D1_APPROVED_COPY_ALL.txt').read_bytes()
approved=source.split(b'\nBEGIN MANUSCRIPT\n')[1].split(b'END MANUSCRIPT')[0]
assert hashlib.sha256(approved).hexdigest()=='78671e792ee275beb04268ca857d455fc5da553a7f2806a336f4f903af927eeb'
assert approved==(root/'approved.md').read_bytes()
a=[x['version']['body_markdown'] for x in p['old_blocks']]
b=approved.decode().removesuffix('\n').split('\n\n')
assert len(b)==175 and len(approved)==14517
ops=[list(x) for x in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes()]
i=0
while i<len(ops):
 o=ops[i]
 if o[4]-o[3]>o[2]-o[1]:
  assert i+1<len(ops)
  t=ops.pop(i+1);o[0]='replace';o[2]=t[2];o[4]=t[4]
 else:i+=1
def tokens(s):return re.findall(r"[\w']+",s.lower())
def sim(x,y):
 from collections import Counter
 x,y=Counter(tokens(x)),Counter(tokens(y));v=sum((x&y).values())
 return 2*v/max(1,sum(x.values())+sum(y.values()))
plan=[]
def add(k,inds,reuse,score):
 old=p['old_blocks'][inds[0]]
 reuse = reuse or (len(inds)==1 and old['version']['body_markdown']==b[k])
 plan.append({'position':k+1,'body':b[k],'unit_id':old['map']['unit_id'],'previous_version_id':old['version']['id'],'parent_version_ids':[p['old_blocks'][j]['version']['id'] for j in inds] if not reuse else [],'reuse':reuse,'change_type':'merge' if len(inds)>1 else 'rewrite','old_positions':[j+1 for j in inds],'similarity':round(score,4),'mapping_note':('Context-position replacement mapping, not a claim of direct textual derivation.' if not reuse and score<0.3 else 'Source-scene contextual block mapping; approved text and boundaries unchanged.')})
for tag,i,j,k,l in ops:
 if tag=='equal':
  for off in range(j-i):add(k+off,[i+off],True,1)
  continue
 if k==l:continue
 n,m=j-i,l-k
 dp=[[-1e9]*(n+1) for _ in range(m+1)];back={};dp[0][0]=0
 for y in range(m+1):
  for x in range(n+1):
   v=dp[y][x]
   if v< -1e8:continue
   if x<n and v-0.005>dp[y][x+1]:dp[y][x+1]=v-0.005;back[y,x+1]=(y,x,0)
   if y<m:
    for size in range(1,min(30,n-x-(m-y-1))+1):
     score=sim(' '.join(a[i+x:i+x+size]),b[k+y])
     # Small positional preference only breaks weak lexical ties within this gap.
     val=v+score-0.003*abs((x+size/2)/n-(y+0.5)/m)
     if val>dp[y+1][x+size]:dp[y+1][x+size]=val;back[y+1,x+size]=(y,x,size)
 y,x=m,n;items=[]
 while y or x:
  py,px,size=back[y,x]
  if size:items.append((k+py,list(range(i+px,i+px+size)),sim(' '.join(a[i+px:i+px+size]),b[k+py])))
  y,x=py,px
 for kk,inds,score in reversed(items):add(kk,inds,False,score)
assert len(plan)==175 and len({q['unit_id'] for q in plan})==175
assert [q['position'] for q in plan]==list(range(1,176))
assert '\n\n'.join(q['body'] for q in plan)+'\n'==approved.decode()
r=p['expected_scene']['paragraphs'][0];r=r['versions'][r['activeVersion']]['content'].removesuffix('\n').split('\n\n')
diff=[{'position':i+1,'reader':r[i],'working':a[i],'version_id':p['old_blocks'][i]['version']['id'],'base_version_id':p['old_blocks'][i]['version']['base_version_id']} for i in range(len(a)) if a[i]!=r[i]]
assert all(p['old_blocks'][q['position']-1]['version']['change_type']=='canon_normalization' for q in diff)
print(json.dumps({'plan':plan,'canon_differences':diff,'expected_current_sha256':hashlib.sha256(('\n\n'.join(a)+'\n').encode()).hexdigest(),'expected_current_reader_sha256':hashlib.sha256(('\n\n'.join(r)+'\n').encode()).hexdigest(),'expected_sha256':hashlib.sha256(approved).hexdigest(),'expected_new_versions':sum(not q['reuse'] for q in plan),'expected_reused_versions':sum(q['reuse'] for q in plan),'expected_lineage_edges':sum(len(q['parent_version_ids']) for q in plan),'expected_excluded_maps':len(a)-175,'expected_lineage_unreferenced_units':len(a)-len({i for q in plan for i in q['old_positions']})},ensure_ascii=False))

