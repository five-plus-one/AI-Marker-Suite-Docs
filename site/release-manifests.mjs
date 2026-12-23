import {compareVersions} from './release-model.mjs';

const ota = 'https://aimarking.five-plus-one.com/ota/';
const sources = {
  stable: ota + 'manifest.json',
  preview: ota + 'preview/manifest.json',
};
const versionPattern = /^\d+(?:\.\d+)*(?:-[\w.]+)?$/;

async function fetchReleaseManifest(channel, source) {
  const response = await fetch(source, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data = await response.json();
  if (typeof data?.version !== 'string' || !versionPattern.test(data.version) || (data.channel && data.channel !== channel)) {
    throw new Error('Invalid release version or channel');
  }
  const changelog = data.changelog;
  if (!changelog || typeof changelog !== 'object' || Array.isArray(changelog) || !Object.keys(changelog).length ||
    !Object.entries(changelog).every(([version, items]) =>
      versionPattern.test(version) && Array.isArray(items) && items.every(item => typeof item === 'string'))) {
    throw new Error('Invalid release notes');
  }

  return {
    source,
    version: data.version,
    releaseDate: data.releaseDate,
    changelog,
    changelogDates: data.changelogDates || {},
  };
}

export async function refreshReleaseSnapshot(snapshot, onFallback) {
  const channels = await Promise.all(Object.entries(sources).map(async ([channel, source]) => {
    try {
      const manifest = await fetchReleaseManifest(channel, source);
      const previous = snapshot[channel]?.version;
      const comparison = previous ? compareVersions(manifest.version, previous) : 1;
      const build = version => Number(version?.match(/-preview\.(\d+)$/)?.[1] || 0);
      if (comparison < 0 || (comparison === 0 && build(manifest.version) < build(previous))) {
        throw new Error('OTA version is older than the saved release');
      }
      return [channel, manifest];
    } catch (error) {
      if (!snapshot[channel]?.changelog) throw error;
      onFallback?.(channel, error);
      return [channel, snapshot[channel]];
    }
  }));
  return Object.fromEntries(channels);
}
