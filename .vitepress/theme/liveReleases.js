import {shallowRef} from 'vue';
import {refreshReleaseSnapshot} from '../../site/release-manifests.mjs';
import snapshot from '../../site/release-notes.json';

export const releaseNotes = shallowRef(snapshot);
let pending;

export function refreshReleases() {
  pending ??= refreshReleaseSnapshot(releaseNotes.value).then(notes => {
    releaseNotes.value = notes;
  }).finally(() => {
    pending = undefined;
  });
  return pending;
}

export function updateReleaseSeo() {
  const {version, releaseDate} = releaseNotes.value.stable;
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] !== 'SoftwareApplication') continue;
      data.softwareVersion = version;
      if (releaseDate) data.datePublished = releaseDate;
      script.textContent = JSON.stringify(data);
    } catch {
      // Other scripts may contain malformed structured data.
    }
  }
}
