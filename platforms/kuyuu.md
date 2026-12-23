---
title: 酷鱼网阅卷指南 — AI 批改助手
description: 在酷鱼网评阅页选择键盘打分，核对题号、满分和答卷。先试改一份，再核对分数确认、提交和换卷。
---

# 酷鱼网

AI 批改助手支持酷鱼网网页评阅。登录[酷鱼网](https://www.kuyuu.cn/)，进入当前考试、题目和评阅页面。开始前确认答题卡已显示，评分面板中的题号和满分与本题方案一致。

<span id="平台简介" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="技术特点" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="使用方法" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="_1-安装脚本" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="_2-打开评阅页面" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="_3-使用-ai-批改" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="图片获取" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="满分提取" class="fp-anchor-alias" aria-hidden="true"></span>

<span id="适配器信息" class="fp-anchor-alias" aria-hidden="true"></span>

## 试改一份

1. 在原站评分面板选择「键」打分，核对满分与给分间隔。
2. 打开批改配置，填写参考答案和评卷标准，选择[试改模式](/modes/trial)。
3. 点击「AI 批改」，对照原卷检查识别结果、评分依据和得分。核对原站给分框后确认提交。
4. 平台出现「分数确认」弹窗时，查看是否已确认。提交后检查下一份答卷是否加载，确认换卷后再继续。

普通模式按倒计时等待提交，试改模式等教师确认。开始连续批改前，先完成一次提交与换卷核对。[批改模式](/modes/)

## 常见问题

- **图片读不到**：确认仍登录酷鱼网、当前答题卡已加载完整。图像可见但助手提示读取失败时，检查[站点权限和脚本的 XHR 设置](/guide/troubleshooting)。
- **给分框没有变化**：确认当前使用「键」打分，分数在本题范围内，并符合原站给分间隔。
- **弹窗未关闭或停在原卷**：先确认本卷是否已经收分、试卷是否已切换，再决定是否继续。反复出现时按[诊断包说明](/support#诊断包)反馈。
