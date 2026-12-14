import { readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

if (process.env.RELEASE_MODE === 'production' && process.env.APPROVED_SITE_ID !== 'd04515bf-0eb2-45ae-b71b-2a08dc92391a') {
  throw new Error('Production requires the exact approved Legacy site ID');
}
// Source art remains archived. The flat edition uses inline vectors; do not
// distribute its retired multi-frame render sheets with the static build.
for (const name of ['open-large','open-phone','poses-large','poses-phone','seated-large','seated-phone'])
  await rm(path.join('dist/materials/patch-lead',name+'.webp'),{force:true});
// Preserve the source photos privately, but retire the former roster from public builds.
for (const name of await readdir('dist/images')) {
  if (/^(?:team-(?:matthew|ray|wayne|terry)|owner-rooftop)(?:[-.])/.test(name))
    await rm(path.join('dist/images',name),{force:true});
}
const files = [];
async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const name = path.join(dir, item.name);
    if (item.isDirectory()) await walk(name);
    else if (item.name !== 'release.json') files.push(name);
  }
}
await walk('dist');
const hash = createHash('sha256');
for (const name of files.sort()) {
  hash.update(name.replace(/^dist\//, '') + '\0');
  hash.update(await readFile(name));
}
const release = {
  project: 'Legacy Music Group',
  designBaseline: '6ac795afb6dbbe1ac131f88c',
  siteId: 'd04515bf-0eb2-45ae-b71b-2a08dc92391a',
  branch: execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim() || 'detached',
  sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  contentSha256: hash.digest('hex'),
  previewOnly: process.env.RELEASE_MODE !== 'production',
};
await writeFile('dist/release.json', JSON.stringify(release, null, 2) + '\n');
console.log(`Static release: ${files.length} files; ${release.contentSha256}`);
