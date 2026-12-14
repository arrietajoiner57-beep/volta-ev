import { cp, mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { nodeFileTrace } from '@vercel/nft';

const output = '.vercel/output';
const service = join(output, 'functions/volta-api.func');
const entry = 'dist/server/vercel.js';

await rm(output, { recursive: true, force: true });
await mkdir(service, { recursive: true });
await cp('dist/web', join(output, 'static'), { recursive: true });

const trace = await nodeFileTrace([entry], { base: process.cwd() });
const files = [...trace.fileList].sort();
for (const file of files) {
  if (file.startsWith('dist/web/') || file === 'dist/web') continue;
  if (!(await stat(file)).isFile()) continue;
  const destination = join(service, file);
  await mkdir(dirname(destination), { recursive: true });
  await cp(file, destination, { dereference: true });
}

await cp('node_modules/swagger-ui-dist', join(service, 'node_modules/swagger-ui-dist'), { recursive: true });

await writeFile(join(service, '.vc-config.json'), JSON.stringify({
  runtime: 'nodejs22.x',
  handler: entry,
  launcherType: 'Nodejs',
  memory: 1024,
  maxDuration: 60,
}, null, 2) + '\n');

await writeFile(join(output, 'config.json'), JSON.stringify({
  version: 3,
  routes: [
    { src: '^(/api(?:/.*)?)$', dest: '/volta-api?__volta_path=$1' },
    { handle: 'filesystem' },
    { src: '^/(?!volta-api$)[^.]*(?:/)?$', methods: ['GET', 'HEAD'], dest: '/index.html' },
  ],
}, null, 2) + '\n');

console.log('Salida de Vercel creada en .vercel/output: sitio estático y función Node.js.');
