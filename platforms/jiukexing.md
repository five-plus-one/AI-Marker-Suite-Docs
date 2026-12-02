---
title: 九科星考试阅卷与作业批改指南 — AI 批改助手
description: 在九科星使用考试阅卷和按题批阅作业，核对题号、小题满分、给分设置与保存结果。
keywords: 九科星,考试阅卷,按题批阅,作业批改,分小题评分,AI批改助手
---

# 九科星（考试阅卷 + 作业系统）

<span id="九科星" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="平台简介" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="_1-安装脚本" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="_2-打开阅卷页面" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="_3-使用-ai-批改" class="fp-anchor-alias" aria-hidden="true"></span>

先按[安装说明](/guide/installation)更新脚本，再按任务选择入口。

| 任务 | 入口 | 给分方式 |
| --- | --- | --- |
| 考试阅卷 | [九科星考试阅卷](https://marking.jkxjxw.com/)或[一体化平台](https://jxp.jkxjxw.com/)中的考试阅卷 | 按原站评分栏填写整题或各小题分数 |
| 作业批改 | [九科星一体化平台](https://jxp.jkxjxw.com/)中的作业中心 | 进入作业批阅后选择「按题批阅」，每次处理当前学生的一题 |

## 一、考试阅卷（marking.jkxjxw.com）

<span id="技术特点" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="图片获取" class="fp-anchor-alias" aria-hidden="true"></span>

### 使用方法

1. 用教师账号进入考试、科目和题目，打开一份待阅答卷。等各张作答图和给分栏都显示完整。
2. 填写当前题的[参考答案和评分标准](/config/rubric)，核对原站题号及评分栏。需要题号和小题满分校验时，使用 1.21.42.0 或更新版本。
3. 用[试改模式](/modes/trial)核对答卷、各项分数和总分，再确认提交。

### 评分方式

原站有多个小题给分栏时，按原站顺序配置[分小题评分](/config/sub-questions)，逐项核对满分和步长。切题后先换用对应的评分方案。

## 二、作业系统（jxp.jkxjxw.com）

<span id="两种批阅模式" class="fp-anchor-alias" aria-hidden="true"></span>
<span id="使用方法-1" class="fp-anchor-alias" aria-hidden="true"></span>

1. 从「作业中心 → 作业批阅」选择班级和题目，切到「按题批阅」，再点一位学生的「批阅」。
2. 核对当前学生、该题原图和满分，按同一题的评分标准试改。需要按学生查看一整份作业时，可在原站按学生批阅。
3. 若平台开启了「自动提交」，助手会先尝试关闭；如果无法关闭，请在原站关闭后再试。填分后核对分数，再确认提交。

### 注意事项

确认平台保存成功并显示下一份待阅答卷后再继续。如果助手提示核对保存结果，请先查看原站分数和当前学生，再决定是否重试。

<span id="平台适配器信息" class="fp-anchor-alias" aria-hidden="true"></span>
