import assert from 'node:assert/strict';
import {test} from 'node:test';
import {refreshReleaseSnapshot} from './release-manifests.mjs';
import {createReleaseModels} from './release-model.mjs';

const snapshot = {
  stable: {version:'1.21.45.0', changelog:{'1.21.45':['【修复】恢复历史记录']}},
  preview: {version:'1.21.45.0-preview.1', changelog:{'1.21.45':['【新功能】试用新版']}},
};
const stable = {
  version:'1.21.46.0',
  channel:'stable',
  releaseDate:'2026-12-11',
  changelog:{'1.21.46':['【新功能】更新预览'],'1.21.45':['【修复】恢复历史记录']},
  changelogDates:{'1.21.45':'2026-12-10'},
};
const preview = {
  version:'1.21.46.0-preview.1',
  channel:'preview',
  releaseDate:'2026-12-11',
  changelog:{'1.21.46':['【新功能】更新预览','【修复】优化预览加载']},
};

test('both OTA channels revalidate through the live endpoints and use the release model', async t => {
  const requests = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.cache, 'no-store');
    assert(options.signal instanceof AbortSignal);
    return Response.json(url.includes('/preview/') ? preview : stable);
  });

  const notes = await refreshReleaseSnapshot(snapshot);
  assert.deepEqual(requests.mock.calls.map(call => call.arguments[0]), [
    'https://aimarking.five-plus-one.com/ota/manifest.json',
    'https://aimarking.five-plus-one.com/ota/preview/manifest.json',
  ]);
  const models = createReleaseModels(notes);
  assert.equal(models.stable.version, stable.version);
  assert.equal(models.stable.date, stable.releaseDate);
  assert.equal(models.stable.history[0].date, stable.changelogDates['1.21.45']);
  assert.equal(models.preview.version, preview.version);
  assert.deepEqual(models.preview.groups.flatMap(group => group.items.map(item => item.text)), ['优化预览加载']);
});

test('a failed or malformed channel keeps its snapshot while the other channel updates', async t => {
  const request = t.mock.method(globalThis, 'fetch', async url =>
    url.includes('/preview/') ? new Response(null, {status:503}) : Response.json(stable));
  const fallback = t.mock.fn();

  let notes = await refreshReleaseSnapshot(snapshot, fallback);
  assert.equal(notes.stable.version, stable.version);
  assert.equal(notes.preview, snapshot.preview);
  assert.equal(fallback.mock.calls[0].arguments[0], 'preview');

  request.mock.mockImplementation(async url =>
    Response.json(url.includes('/preview/') ? preview : {...stable, changelog:{'1.21.46':[null]}}));
  notes = await refreshReleaseSnapshot(snapshot, fallback);
  assert.equal(notes.stable, snapshot.stable);
  assert.equal(notes.preview.version, preview.version);
  assert.equal(fallback.mock.calls[1].arguments[0], 'stable');
});

test('an older preview build cannot overwrite the saved release', async t => {
  const current={...preview,version:'1.21.46.0-preview.9'};
  t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('/preview/')?preview:stable));
  const fallback=t.mock.fn();
  const notes=await refreshReleaseSnapshot({...snapshot,preview:current},fallback);
  assert.equal(notes.preview,current);
  assert.match(fallback.mock.calls[0].arguments[1].message,/older/);
});
