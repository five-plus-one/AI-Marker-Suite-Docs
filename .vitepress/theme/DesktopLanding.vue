<script setup lang="ts">
import { withBase } from 'vitepress'

const alphaDownload = 'https://assets.kezhan.five-plus-one.com/desktop/ai-marker/windows-x64/stable/AI-Marker-Setup.zip'
</script>

<template>
  <div class="desktop-landing" aria-labelledby="desktop-landing-title">
    <div class="desktop-landing__pattern" aria-hidden="true">
      <div v-for="row in 4" :key="row" class="desktop-landing__pattern-row">
        <span v-for="item in 4" :key="item">AI MARKER</span>
      </div>
    </div>

    <div class="desktop-landing__content">
      <div class="desktop-landing__copy">
        <p class="desktop-landing__eyebrow">Windows desktop</p>
        <div class="desktop-landing__status" aria-label="桌面版状态">
          <span class="desktop-landing__status-pill">Alpha 版可体验</span>
          <span class="desktop-landing__status-text">正式版敬请期待</span>
        </div>
        <h1 id="desktop-landing-title">AI 批改助手<span>桌面版</span></h1>
        <p class="desktop-landing__subtitle">把阅卷工作，放到桌面上。</p>
        <p class="desktop-landing__description">
          桌面版正在准备中。先下载 Alpha 版，体验更完整的阅卷工作流。正式版发布信息会在这里更新。
        </p>

        <div class="desktop-landing__actions">
          <a class="desktop-landing__button desktop-landing__button--primary" :href="alphaDownload" target="_blank" rel="noopener noreferrer">下载 Windows Alpha 版（ZIP）</a>
          <a class="desktop-landing__button" :href="withBase('/guide/installation')">使用浏览器脚本</a>
        </div>
        <p class="desktop-landing__alpha-note">下载内容为 ZIP 压缩包。解压后运行安装程序，联网完成安装。建议先用测试答卷体验。</p>
      </div>

      <div class="desktop-landing__stage" aria-label="桌面版阅卷工作台预览">
        <div class="desktop-landing__stage-caption">桌面端工作台</div>
        <div class="desktop-landing__window">
          <div class="desktop-landing__window-head">
            <span class="desktop-landing__window-brand">AI</span>
            <strong>AI 批改助手</strong>
            <span class="desktop-landing__window-status">Alpha</span>
          </div>
          <div class="desktop-landing__window-content">
            <div class="desktop-landing__rail" aria-hidden="true">
              <span class="is-active">批改</span>
              <span>题目</span>
              <span>历史</span>
            </div>
            <div class="desktop-landing__paper">
              <div class="desktop-landing__paper-head">
                <strong>学生答卷</strong>
                <span>第 4 题</span>
              </div>
              <div class="desktop-landing__paper-lines" aria-hidden="true">
                <i></i><i></i><i></i><i class="is-highlight"></i><i></i><i></i>
              </div>
              <div class="desktop-landing__paper-footer">
                <span>按评分标准批改</span>
                <b>3 / 4</b>
              </div>
            </div>
            <div class="desktop-landing__score">
              <span>本题得分</span>
              <strong>3<small>/4</small></strong>
              <em>已保存</em>
            </div>
          </div>
        </div>
        <p class="desktop-landing__stage-note">打开平台，读取答卷，逐题完成批改。</p>
      </div>
    </div>

    <div class="desktop-landing__meta" aria-label="桌面版信息">
      <span>Windows x64</span>
      <span>Alpha 版</span>
      <span>正式版准备中</span>
    </div>
  </div>

  <div class="desktop-landing__afterword">
    <p>浏览器脚本仍是当前推荐的正式使用方式。</p>
    <a :href="withBase('/guide/quickstart')">查看快速上手 →</a>
  </div>
</template>
