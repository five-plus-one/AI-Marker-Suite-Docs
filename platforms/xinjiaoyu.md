---
title: 新教育阅卷使用指南 — AI 批改助手
description: 在新教育进行考试阅卷和按题批改作业，核对作答、整题或小题分数，并确认保存及换卷。
keywords: 新教育,考试阅卷,按题批改,组合题,分小题评分,AI批改助手
---

# 新教育

AI 批改助手支持新教育的考试阅卷和作业按题批改。作业组合题请使用 1.21.42.3 或更新的稳定版脚本。[安装说明](/guide/installation)

<span id="平台简介" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="技术特点" class="fp-anchor-alias" aria-hidden="true"></span>

## 两种批改模式

### 考试系统

在新教育教师端进入考试阅卷，打开待阅学生，等待原站作答和给分栏加载完成。先核对助手读取的答卷和评分项，再用[试改模式](/modes/trial)核对得分后提交。

### 作业系统

在教师端进入作业批改，选择班级、作业和题目，进入「按题批改」。确认学生列表中当前选中的答卷，与作答区显示的图片属于同一位学生。

## 使用方法

<span id="_1-安装脚本" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="_2-打开阅卷页面" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="_3-使用-ai-批改" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="api-拦截" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="考试系统-api" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="作业系统-api" class="fp-anchor-alias" aria-hidden="true"></span>

1. 在待阅答卷上打开助手，填写[参考答案和评分标准](/config/rubric)。
2. 原站只有一个给分栏时，按整题配置。作业组合题有多个给分栏时，逐项核对[小题满分、步长和评分标准](/config/sub-questions)。
3. 试改一份答卷，核对图片、分数和给分位置后确认提交。确认本份已保存、下一份答卷已就绪后再继续。

## 注意事项

<span id="分数输入" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="作业系统翻页" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="平台适配器信息" class="fp-anchor-alias" aria-hidden="true"></span>

作答图尚未加载完整、给分栏与当前配置对应不上，或原站未确认保存时，请先在当前页核对。手动换学生或切换题目后，按新答卷重新试改。

<span id="更新日志" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="v1-21-4" class="fp-anchor-alias" aria-hidden="true"></span>

## 版本与更新

脚本版本与更新记录见[更新日志](/changelog)。
