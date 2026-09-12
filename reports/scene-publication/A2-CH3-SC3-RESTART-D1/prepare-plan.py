"""Read local evidence only and emit an initial position-context mapping plan."""
import json, difflib, hashlib, re
from pathlib import Path
from collections import Counter

root=Path(__file__).parent
parts=[]
for file in sorted(root.glob('preflight-active-*.json')):
    parts.extend(json.loads(file.read_text()))
approved=(root/'approved.md').read_bytes()
assert hashlib.sha256(approved).hexdigest()=='e07f21f6d339c761dec264bb20bcaf6b8273d3bd89c0a2420a1afda0c02bc6f8'
assert len(parts)==942
a=[x['version']['body_markdown'] for x in parts]
b=approved.decode().removesuffix('\n').split('\n\n')
assert len(b)==233 and len(approved)==22894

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
    x,y=Counter(tokens(x)),Counter(tokens(y));v=sum((x&y).values())
    return 2*v/max(1,sum(x.values())+sum(y.values()))

plan=[]
def add(k,inds,reuse,score):
    old=parts[inds[0]]
    reuse = reuse or (len(inds)==1 and old['version']['body_markdown']==b[k])
    plan.append({'position':k+1,'body':b[k],'unit_id':old['map']['unit_id'],'previous_version_id':old['version']['id'],'parent_version_ids':[parts[j]['version']['id'] for j in inds] if not reuse else [],'reuse':reuse,'change_type':'merge' if len(inds)>1 else 'rewrite','old_positions':[j+1 for j in inds],'similarity':round(score,4),'mapping_note':('Context-position replacement mapping, not a claim of direct textual derivation.' if not reuse and score<0.3 else 'Source-scene contextual block mapping; approved text and boundaries unchanged.')})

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
                for size in range(1,min(40,n-x-(m-y-1))+1):
                    score=sim(' '.join(a[i+x:i+x+size]),b[k+y])
                    val=v+score-0.003*abs((x+size/2)/n-(y+0.5)/m)
                    if val>dp[y+1][x+size]:dp[y+1][x+size]=val;back[y+1,x+size]=(y,x,size)
    y,x=m,n;items=[]
    while y or x:
        py,px,size=back[y,x]
        if size:items.append((k+py,list(range(i+px,i+px+size)),sim(' '.join(a[i+px:i+px+size]),b[k+py])))
        y,x=py,px
    for kk,inds,score in reversed(items):add(kk,inds,False,score)

assert len(plan)==233 and len({q['unit_id'] for q in plan})==233
assert [q['position'] for q in plan]==list(range(1,234))
assert '\n\n'.join(q['body'] for q in plan)+'\n'==approved.decode()
reader=json.loads((root/'preflight-reader-scene.json').read_text())['scene']
r=[]
for p in reader['paragraphs']:
    r.extend(p['versions'][p['activeVersion']]['content'].split('\n\n'))
assert a==r
result={'plan':plan,'canon_differences':[],'expected_current_sha256':hashlib.sha256(('\n\n'.join(a)+'\n').encode()).hexdigest(),'expected_current_reader_sha256':hashlib.sha256(('\n\n'.join(r)+'\n').encode()).hexdigest(),'expected_sha256':hashlib.sha256(approved).hexdigest(),'expected_new_versions':sum(not q['reuse'] for q in plan),'expected_reused_versions':sum(q['reuse'] for q in plan),'expected_lineage_edges':sum(len(q['parent_version_ids']) for q in plan),'expected_excluded_maps':len(a)-233,'expected_lineage_unreferenced_units':len(a)-len({i for q in plan for i in q['old_positions']})}
print(json.dumps(result,ensure_ascii=False,indent=2))
