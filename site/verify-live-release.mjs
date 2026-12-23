import assert from 'node:assert/strict';
import {appendFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {compareVersions} from './release-model.mjs';

const docs = 'https://aimarking.five-plus-one.com';
const ota = 'https://auto-update.aimarking.five-plus-one.com/ota';

async function read(url, format) {
  const target = new URL(url);
  target.searchParams.set('_check', String(Date.now()));
  const response = await fetch(target, {cache:'no-store', signal:AbortSignal.timeout(12000)});
  assert(response.ok, target.pathname + ': HTTP ' + response.status);
  return response[format]();
}

async function channel(prefix) {
  const base = ota + prefix;
  const [manifest, script] = await Promise.all([
    read(base + '/manifest.json','json'),
    read(base + '/ai_marker.user.js','text'),
  ]);
  const version = script.match(/^\/\/\s+@version\s+(\S+)/m)?.[1];
  assert(version && version === manifest.version, base + ': script and manifest versions differ');
  return version;
}

async function versions() {
  const [site, stable, preview] = await Promise.all([
    read(docs + '/release.json','json'), channel(''), channel('/preview'),
  ]);
  assert(site.version && site.previewVersion, 'Published documentation is missing release metadata');
  const published = [site.version, site.previewVersion];
  const current = [stable, preview];
  console.log('Documentation: ' + published.join(' / ') + '. OTA: ' + current.join(' / '));
  return {published, current};
}

if (process.argv.includes('--detect')) {
  const {published, current} = await versions();
  const previewBuild = value => Number(value.match(/-preview\.(\d+)$/)?.[1] ?? 0);
  const comparisons = current.map((version,index) =>
    compareVersions(version,published[index]) || previewBuild(version) - previewBuild(published[index]));
  assert(comparisons.every(value=>value >= 0), 'One of the OTA versions is behind the published documentation');
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT,'changed=' + comparisons.some(value=>value>0) + '\n');
} else {
  for (let attempt=0; ; attempt++) {
    try {
      const [{published,current},home,changelog] = await Promise.all([
        versions(), read(docs + '/','text'), read(docs + '/changelog','text'),
      ]);
      assert.deepEqual(published,current);
      assert(home.includes('稳定版 ' + current[0]),'Homepage stable version is stale');
      assert(changelog.includes('id="stable-version">v' + current[0]),'Stable changelog version is stale');
      assert(changelog.includes('id="preview-version">v' + current[1]),'Preview changelog version is stale');
      break;
    } catch (error) {
      if (attempt >= 11) throw error;
      console.log(error.message);
      await delay(10000);
    }
  }
}
