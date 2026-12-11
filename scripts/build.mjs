import { build } from 'vite';
import { readdir, copyFile } from 'node:fs/promises';
await build();
for (const name of await readdir('frontend')) {
  if (/\.(json|png|ico|svg)$/.test(name)) await copyFile(`frontend/${name}`, `build/client/${name}`);
}
