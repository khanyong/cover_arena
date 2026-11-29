import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import {build} from 'esbuild';
const root=fileURLToPath(new URL('../../',import.meta.url));const dest=process.argv[2]||'/private/tmp/cover-arena-isolated';
const result=await build({absWorkingDir:dest,entryPoints:['pages/app/index.js','pages/admin.js','pages/auth.js','pages/_app.js',...fs.readdirSync(dest+'/pages/api').filter(n=>n.endsWith('.js')).map(n=>'pages/api/'+n)],bundle:true,write:false,packages:'external',platform:'node',format:'esm',loader:{'.js':'jsx','.css':'empty'},metafile:true,outdir:'/private/tmp/arena-preview-analysis'});
const original=JSON.parse(fs.readFileSync(root+'/package.json'));const deps={};
for(const item of Object.values(result.metafile.outputs).flatMap(o=>o.imports||[]).filter(i=>i.external)){const name=item.path.startsWith('@')?item.path.split('/').slice(0,2).join('/'):item.path.split('/')[0];if(original.dependencies[name])deps[name]=JSON.parse(fs.readFileSync(root+'/node_modules/'+name+'/package.json')).version;}
for(const name of ['react-dom','tailwindcss','postcss','autoprefixer'])deps[name]=JSON.parse(fs.readFileSync(root+'/node_modules/'+name+'/package.json')).version;
const files=[];for(const relative of [...Object.keys(result.metafile.inputs),'tailwind.config.js','postcss.config.cjs','next.config.mjs'])files.push({file:relative,data:fs.readFileSync(path.join(dest,relative),'utf8'),encoding:'utf-8'});
for(const name of fs.readdirSync(dest+'/public/cover-arena')) {const file='public/cover-arena/'+name;const binary=/\.png$/.test(name);files.push({file,data:fs.readFileSync(path.join(dest,file),binary?'base64':'utf8'),encoding:binary?'base64':'utf-8'})}
files.push({file:'public/cover-arena-sw.js',data:fs.readFileSync(path.join(dest,'public/cover-arena-sw.js'),'utf8'),encoding:'utf-8'});
files.push({file:'pages/index.js' ,data:"export { default, getStaticProps } from './app'\n",encoding:'utf-8'});
files.push({file:'package.json',data:JSON.stringify({name:'cover-arena',private:true,type:'module',scripts:{build:'next build --webpack'},dependencies:deps}),encoding:'utf-8'});
files.push({file:'vercel.json',data:JSON.stringify({framework:'nextjs',buildCommand:'npm run build',installCommand:'npm install --legacy-peer-deps --no-audit --no-fund'}),encoding:'utf-8'});
const output=process.argv[3]||'/private/tmp/cover-arena-preview-files.json';
if(files.some(f=>/novel|rosKo|ros_ko|temsco|univexam|(^|\/)\.env|(^|\/)private\//i.test(f.file)))throw new Error('Unexpected source outside Cover Arena');
fs.writeFileSync(output,JSON.stringify(files));
fs.writeFileSync(root+'/projects/cover-arena/preview-manifest.json',JSON.stringify({purpose:'Cover Arena isolated deployment source',targetProject:process.env.COVER_ARENA_DEPLOY_PROJECT||'cover-arena',targetEnvironment:process.env.COVER_ARENA_DEPLOY_ENV||'preview',productionPromotion:false,containsCredentialValues:false,files:files.map(f=>({path:f.file,sha256:createHash('sha256').update(f.data).digest('hex')}))},null,2)+'\n');
console.log('Prepared preview source files:',files.length,'dependencies:',Object.keys(deps));
