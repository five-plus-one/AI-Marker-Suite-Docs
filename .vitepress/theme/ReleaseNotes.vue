<script setup>
import {computed, nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import { renderChannelNotes } from '../../site/changelog.mjs'
import {refreshReleases, releaseNotes} from './liveReleases'

const props = defineProps({channel:{type:String,required:true}})
const panel = ref()
const html = computed(() => renderChannelNotes(releaseNotes.value, props.channel))

function revealAnchor() {
  let id
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  const target = document.getElementById(id)
  if (!target || !panel.value?.contains(target)) return

  for (let details = target.closest('details'); details; details = details.parentElement.closest('details')) {
    details.open = true
  }
  requestAnimationFrame(() => target.scrollIntoView({block:'start'}))
}

watch(html, async () => {
  const open = new Set(Array.from(panel.value.querySelectorAll('details[open]'), details => details.id || details.className))
  await nextTick()
  for (const details of panel.value?.querySelectorAll('details') ?? []) {
    details.open = open.has(details.id || details.className)
  }
  revealAnchor()
})

onMounted(() => {
  revealAnchor()
  window.addEventListener('hashchange', revealAnchor)
  refreshReleases()
})
onUnmounted(() => window.removeEventListener('hashchange', revealAnchor))
</script>
<template>
  <div ref="panel" :id="channel==='stable'?'dynamic-changelog':'dynamic-changelog-preview'" v-html="html"></div>
</template>
