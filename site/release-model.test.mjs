import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareVersions,createReleaseModels} from './release-model.mjs';
const items=model=>model.groups.flatMap(group=>group.items.map(item=>item.text));
const stable={version:'1.2.0.0',changelog:{'1.2.0':['【新功能】导出记录'],'1.1.0':['【优化】阅读体验']}};
test('preview contains published changes that stable does not already include',()=>{
 const preview={version:'1.2.0.10-preview.5',changelog:{'1.2.0.11':['【新功能】准备发布'],'1.2.0.2':['【修复】修复保存','【新功能】导出记录'],'1.2.0.10':['【新功能】批量筛选','【修复】修复保存'],'1.2.0':['【新功能】导出记录'],'1.1.0':['【修复】历史记录']}};
 const model=createReleaseModels({stable,preview});
 assert.deepEqual(items(model.stable),['导出记录']);
 assert.deepEqual(items(model.preview),['批量筛选','修复保存','历史记录']);
 assert.equal(model.stable.history.length,1);
 assert.equal(compareVersions('1.2.0','1.2.0.0'),0);
 assert(compareVersions('1.2.0.10','1.2.0.2')>0);
});
test('promotion into stable removes the corresponding preview changes',()=>{
 const promoted={version:'1.2.0.2',changelog:{'1.2.0.2':['【修复】修复保存'],...stable.changelog}};
 const preview={version:'1.2.0.2-preview.3',changelog:{'1.2.0.2':['【修复】修复保存'],...stable.changelog}};
 assert.deepEqual(items(createReleaseModels({stable:promoted,preview}).preview),[]);
 assert.deepEqual(items(createReleaseModels({stable:promoted,preview:{...preview,version:'1.1.0-preview.2'}}).preview),[]);
});
test('same-base additions remain visible and repeated formatting is normalized',()=>{
 const preview={version:'1.2.0.0-preview.1',changelog:{'1.2.0':['【新功能】导出 记录','【新功能】新的功能']}};
 assert.deepEqual(items(createReleaseModels({stable,preview}).preview),['新的功能']);
});

test('a newer stable release preserves older preview-only notes and their links',()=>{
 const stable={version:'1.21.26.0',changelog:{'1.21.26':['【新平台】普通阅卷']}};
 const preview={version:'1.21.25.1-preview.5',changelog:{'1.21.25.1':['【新功能】可选题号核对']}};
 const model=createReleaseModels({stable,preview}).preview;
 assert.equal(model.version,preview.version);
 assert.deepEqual(items(model),['可选题号核对']);
 assert(model.anchors.includes('release-preview-1-21-25-1'));
 assert.equal(model.badge,'预览功能');
 assert(model.description.includes(stable.version));
 assert(model.description.includes('版本较新'));
 assert(model.emptyMessage.includes('对应使用指南'));
});

test('rewritten notes are removed after the represented stable release',()=>{
 const preview={version:'1.21.43.6-preview.1',changelog:{
  '1.21.42.9':['【修复】首次设置可重新连接账号，授权完成后自动检测批改线路。'],
  '1.21.29.1':['【新平台】支持爱多分网页版普通单题阅卷，通过原站打分板填写分数并核对保存结果'],
 }};
 const stable={version:'1.21.43.7',changelog:{'1.21.43.7':['【优化】更新阅卷提示'],'1.21.32.1':['【新平台】支持爱多分网页版普通单题阅卷，读取当前答卷，按原站打分板给分并核对保存结果']}};
 const model=createReleaseModels({stable,preview}).preview;
 assert.deepEqual(items(model),['首次设置可重新连接账号，授权完成后自动检测批改线路。']);
 const earlier={version:'1.21.29',changelog:{'1.21.29':['【新平台】支持学科网云阅卷']}};
 assert.equal(items(createReleaseModels({stable:earlier,preview}).preview).length,2);
});

test('OnlyETS launch appears in stable while preview keeps its distinct updates',()=>{
 const preview={version:'1.21.43.30-preview.1',changelog:{
  '1.21.43.30':['【新平台】支持辽宁名校联盟阅卷，可读取当前题答卷，按原站给分档位填分并提交。'],
  '1.21.43.29':['【修复】保留独立的预览更新'],
 }};
 const launchNote='支持辽宁名校联盟阅卷服务平台，可按原站评分档位填分，确认保存后继续批阅同题答卷。';
 const stable={version:'1.21.44.0',changelog:{'1.21.44.0':['【新平台】'+launchNote]}};
 const models=createReleaseModels({stable,preview});
 assert.deepEqual(items(models.stable),[launchNote]);
 assert.deepEqual(items(models.preview),['保留独立的预览更新']);
});

test('Fuulea and Congyi notes follow their stable release',()=>{
 const fuulea='【新平台】支持 Fuulea 阅卷，可读取当前题答卷、试改并确认评分。';
 const preview={version:'1.21.43.47-preview.1',changelog:{
  '1.21.43.47':['【优化】保留独立的预览更新。'],
  '1.21.43.46':['【新功能】从一教育多人模式支持同屏读取多份答卷、试改、逐份确认提交和继续批阅。'],
  '1.21.43.44':['【新平台】支持从一教育单份阅卷，可读取当前答卷和给分项、试改并确认提交。'],
  '1.21.43.39':['【修复】Fuulea 批改时自动关闭原站自动提交，换卷后继续识别当前题目，并提示原站拒绝保存。'],
  '1.21.43.37':[fuulea],
 }};
 const stable={version:'1.21.46.0',changelog:{'1.21.46':[
  '【新平台】支持从一教育单份与多人阅卷，可读取答卷和给分项，试改后逐份确认提交并继续批阅。',
  fuulea,
  '【修复】Fuulea 批改时关闭原站自动提交，换卷后继续识别当前题目，并提示保存失败。',
 ]}};
 const before={version:'1.21.45.2',changelog:{'1.21.45.2':['【修复】阅卷极速版提高回答额度。']}};
 assert.equal(items(createReleaseModels({stable:before,preview}).preview).length,5);
 const models=createReleaseModels({stable,preview});
 assert.equal(items(models.stable).length,3);
 assert.deepEqual(items(models.preview),['保留独立的预览更新。']);
});

test('published patch releases have separate current and historical entries',()=>{
 const stable={version:'1.21.77.3',changelog:{'1.21.77.1':['【修复】云端方案']}};
 const preview={version:'1.21.77.1-preview.10',changelog:stable.changelog};
 const models=createReleaseModels({stable,preview});
 assert(models.stable.anchors.includes('release-stable-1-21-77-3'));
 assert.equal(models.stable.history[0].version,'1.21.77.2');
 assert.match(models.stable.history[0].items[0],/AI 识别/);
 assert.deepEqual(items(models.preview),[]);
 assert.deepEqual(Object.keys(stable.changelog),['1.21.77.1']);
});
