// Build the actual Cover Arena dependency closure without unrelated projects.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
const root = fileURLToPath(new URL('../../', import.meta.url))
const destination = process.argv[2] || '/private/tmp/cover-arena-isolated'
const entries = ['projects/cover-arena/app-shell.js', 'projects/cover-arena/styles.css', 'pages/app/index.js', 'pages/admin.js', 'pages/auth.js',
  ...['arena-clock', 'vote-video', 'vote-topic', 'close-active-competitions', 'announce-competition', 'execute-competition', 'blocked-channels', 'blocked-videos', 'update-main-title', 'trigger-update-videos', 'track-visitor', 'visitor-stats', 'rank-history', 'research-settings', 'research-now'].map(name => `pages/api/${name}.js`)]
const result = await build({ absWorkingDir: root, entryPoints: entries, bundle: true, write: false,
  packages: 'external', platform: 'node', format: 'esm', outdir: path.join(destination, 'unused'),
  loader: { '.js': 'jsx', '.css': 'empty' }, metafile: true })
for (const file of Object.keys(result.metafile.inputs)) {
  await fs.mkdir(path.dirname(path.join(destination, file)), { recursive: true })
  await fs.copyFile(path.join(root, file), path.join(destination, file))
}
await fs.writeFile(path.join(destination, 'pages/_app.js'), "import '../projects/cover-arena/styles.css'\nexport { default } from '../projects/cover-arena/app-shell'\n")
for (const file of ['postcss.config.cjs', 'tailwind.config.js']) await fs.copyFile(path.join(root, file), path.join(destination, file))
await fs.writeFile(path.join(destination, 'package.json'), JSON.stringify({ name: 'cover-arena-isolated-verification', private: true, type: 'module' }))
await fs.writeFile(path.join(destination, 'next.config.mjs'), 'export default {reactStrictMode:true,devIndicators:false,experimental:{cpus:2}}\n')
try { await fs.symlink(path.join(root, 'node_modules'), path.join(destination, 'node_modules'), 'dir') } catch (error) { if (error.code !== 'EEXIST') throw error }
await fs.writeFile(path.join(destination, '.env.local'), 'NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329\nNEXT_PUBLIC_SUPABASE_ANON_KEY=cover-arena-test-anon\nSUPABASE_SERVICE_ROLE_KEY=cover-arena-test-service\nCOVER_ARENA_GUEST_SECRET=isolated-test-only\n')
await fs.mkdir(path.join(destination, 'public'), { recursive: true })
await fs.writeFile(path.join(destination, 'public/test-thumbnail.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#334155"/><text x="200" y="200" fill="white">Cover Arena</text></svg>')
console.log(`Prepared ${Object.keys(result.metafile.inputs).length} source dependencies in ${destination}`)

await fs.cp(path.join(root, 'public/cover-arena'), path.join(destination, 'public/cover-arena'), { recursive: true })
await fs.copyFile(path.join(root, 'public/cover-arena-sw.js'), path.join(destination, 'public/cover-arena-sw.js'))
