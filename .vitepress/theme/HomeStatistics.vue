<script setup>
import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import '@fiveplusone/service-portal/summary.css'
import { createSummaryFeed } from '../../site/public-statistics.mjs'

const container = ref()
const summary = shallowRef()
const failed = ref(false)
const format = new Intl.NumberFormat('zh-CN')
const clock = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hourCycle: 'h23', hour: '2-digit', minute: '2-digit' })
const status = computed(() => failed.value
  ? (summary.value ? 'stale' : 'unavailable')
  : (summary.value ? 'ready' : 'loading'))
const caption = computed(() => {
  if (status.value === 'stale') return '上次更新 ' + clock.format(new Date(summary.value.updatedAt))
  if (status.value === 'unavailable') return '暂时无法更新'
  return '根据后台数据测算'
})
const fields = [
  { key: 'graded', title: '累计批改', unit: '份' },
  { key: 'hours', title: '为教师节省', unit: '小时' },
  { key: 'online', title: '在线会话', unit: '场' },
]
const metrics = computed(() => fields.map(field => ({
  ...field, value: summary.value ? format.format(summary.value[field.key]) : '—',
})))

let dispose
onMounted(() => {
  let visible = !('IntersectionObserver' in window)
  const feed = createSummaryFeed(value => {
    summary.value = value
    failed.value = false
  }, () => { failed.value = true })
  const sync = () => visible && !document.hidden ? feed.resume() : feed.pause()
  const observer = visible ? undefined : new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer?.observe(container.value)
  document.addEventListener('visibilitychange', sync)
  sync()
  dispose = () => {
    observer?.disconnect()
    document.removeEventListener('visibilitychange', sync)
    feed.pause()
  }
})
onUnmounted(() => dispose?.())
</script>

<template>
  <section ref="container" class="home-statistics fp-portal-summary" :data-state="status" aria-label="全国批改统计">
    <dl class="fp-portal-metrics" :aria-busy="status === 'loading'">
      <div v-for="item in metrics" :key="item.key" class="fp-portal-metric">
        <dt><i v-if="item.key === 'online'" class="fp-live-dot" aria-hidden="true" />{{ item.title }}</dt>
        <dd class="fp-portal-value" :data-long="item.value.length > 9 || undefined">
          <span :key="item.value">{{ item.value }}</span>
          <small>{{ item.unit }}</small>
        </dd>
      </div>
    </dl>
    <div class="fp-summary-caption">
      <span>{{ caption }}</span>
      <a href="https://statics.aimarking.five-plus-one.com/" target="_blank" rel="noopener noreferrer"
        data-fp-tooltip="查看全国批改量和省份排行">
        查看实时统计
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 12 12 4M5 4h7v7" />
        </svg>
      </a>
    </div>
  </section>
</template>
