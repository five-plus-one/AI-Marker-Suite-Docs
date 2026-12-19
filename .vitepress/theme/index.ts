import DefaultTheme from 'vitepress/theme'
import './custom.css'
import '@fiveplusone/ui/vitepress.css'
import {mountDocumentationEnhancements,synchronizeDocumentationSeo} from '../../site/enhancements.jsx'
import { releaseNotes, updateReleaseSeo } from './liveReleases'
import type { Theme } from 'vitepress'
import { useRouter, withBase } from 'vitepress'
import { h, nextTick, onMounted, watch } from 'vue'
import {createDocumentationMotion} from '@fiveplusone/ui/app-surfaces'
import HomeHero from './HomeHero.vue'
import HomeSections from './HomeSections.vue'
import SharedLayout from './SharedLayout.vue'
import DesktopLanding from './DesktopLanding.vue'

let clientInitDone = false
let navScrollStateBound = false

const CardGrid = {
  name: 'CardGrid',
  setup(_, { slots }) {
    return () => h('div', { class: 'ams-card-grid' }, slots.default?.())
  },
}

const Card = {
  name: 'Card',
  props: {
    title: String,
    href: String,
    description: String,
  },
  setup(props) {
    return () =>
      h(
        'a',
        {
          class: 'ams-card',
          href: props.href ? withBase(props.href) : undefined,
        },
        [
          h('span', { class: 'ams-card__title' }, props.title),
          h('span', { class: 'ams-card__description' }, props.description),
        ],
      )
  },
}

export default {
  extends: DefaultTheme,
  Layout: SharedLayout,
  enhanceApp({ app }) {
    app.component('CardGrid', CardGrid)
    app.component('Card', Card)
    app.component('HomeHero', HomeHero)
    app.component('HomeSections', HomeSections)
    app.component('DesktopLanding', DesktopLanding)
  },
  setup() {
    if (typeof window === 'undefined') return
    const router = useRouter()
    watch(() => releaseNotes.value.stable, updateReleaseSeo)

    // 页面加载完成后执行
    const init = () => {
      if (clientInitDone) return
      clientInitDone = true

      mountDocumentationEnhancements()
      synchronizeDocumentationSeo().then(updateReleaseSeo)
      initNavScrollState()
      const motion=createDocumentationMotion()
      motion.reveal()
      router.onBeforePageLoad=()=>{motion.begin()}

      // 监听路由变化
      router.onAfterRouteChanged = async () => {
        await nextTick()
        motion.complete()
        setTimeout(() => {
          synchronizeDocumentationSeo().then(updateReleaseSeo)
        }, 300)
      }
    }

    const initNavScrollState = () => {
      if (navScrollStateBound) return
      navScrollStateBound = true

      const update = () => {
        document.documentElement.classList.toggle('nav-scrolled', window.scrollY > 8)
      }

      update()
      window.addEventListener('scroll', update, { passive: true })
    }

    onMounted(init)
  }
} satisfies Theme
