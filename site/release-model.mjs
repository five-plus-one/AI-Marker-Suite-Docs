export function compareVersions(a,b){
 const parts=value=>String(value).split('-')[0].replace(/^v/,'').split('.').map(Number);
 const left=parts(a),right=parts(b);
 for(let index=0;index<Math.max(left.length,right.length);index++){
  const difference=(left[index]||0)-(right[index]||0);if(difference)return difference;
 }
 return 0;
}
const entries=channel=>Object.entries(channel?.changelog||{}).filter(([,items])=>Array.isArray(items)).sort(([a],[b])=>compareVersions(b,a));
const normalized=text=>text.normalize('NFKC').replace(/\s+/g,'');
const releaseId=(channel,version)=>`release-${channel}-${version.replaceAll('.','-')}`;
const categories=new Map([['新平台','新增平台'],['新功能','新增功能'],['优化','体验优化'],['修复','问题修复']]);
// Match preview descriptions that were rewritten or rolled up on the stable channel.
const stableReleaseNotes = {
 '1.21.77.2': {date:'2026-12-23', items:[
  '【修复】编辑评分资料时，粘贴图片后可以继续使用 AI 识别并插入文字和公式。',
  '【修复】批改请求在收到结果前遇到可恢复的网络中断时，按重试设置继续处理。',
 ]},
 '1.21.77.3': {date:'2026-12-23', items:[
  '【修复】正式更新渠道提供含图片识别和网络重试修复的浏览器脚本。',
 ]},
};
const promotedPreviewNotes={
 '1.21.28':[
  '【新功能】导出诊断包，默认收集最近 2 小时的日志和阅卷记录，可自选时间并随包导出配置摘要',
  '【修复】百师联盟和悦卷通核对本次答卷的保存请求与回执，确认成功后再继续批改',
  '【平台适配】支持湖北丽升阅卷，在正评打分板读取答卷、按题目分值给分并核对保存结果',
  '【新平台】支持百师联盟单题评阅，读取答卷图片，按平台步长给分并核对提交结果',
  '【新平台】支持悦卷通（www.yuejuantong.com），可按题识别答卷、核对小题分数并使用键盘方式给分',
  '【修复】韬普教育打分确认与保存换卷期间保持题目信息，支持题目及答卷校验',
  '【新平台】支持韬普教育云阅卷，按原生给分点读取完整题块、满分与步长，核对保存结果后继续批改',
 ],
 '1.21.32.1':[
  '【新平台】支持爱多分网页版普通单题阅卷，填写后核对原站保存结果与换卷',
  '【新平台】支持爱多分网页版普通单题阅卷，通过原站打分板填写分数并核对保存结果',
 ],
 '1.21.43.7':[
  '【实验性】按小问识别学生作答并核对得分依据，支持小问分别填分和汇总填分，按方案开启',
  '【实验性】无人模式可选择复查原卷后重评或直接重试，并设置最多重试次数',
  '【修复】七天网络按原生满分与配置评分单元核对完整分项，再汇总填写总分',
  '【修复】七天网络确认当前答卷与分数的原生保存结果后继续批改',
  '【修复】空白答题卡确认窗口显示当前作答状态',
  '【修复】兼容平台相对及编码图片地址，连续批改等待明确的新答卷',
  '【优化】平台初始化使用各自注册入口，保持页面与提交设置一致',
  '【新功能】可保存无法辨认答卷的原图与评分方案供教师复核，默认关闭',
  '【修复】Ling模型支持关闭长思考，流式回答按新增内容解析',
 ],
 '1.21.44.0':[
  '【新平台】支持辽宁名校联盟阅卷，可读取当前题答卷，按原站给分档位填分并提交。',
 ],
 '1.21.46':[
  '【修复】Fuulea 批改时自动关闭原站自动提交，换卷后继续识别当前题目，并提示原站拒绝保存。',
  '【新平台】支持从一教育单份阅卷，可读取当前答卷和给分项、试改并确认提交。',
  '【新功能】从一教育多人模式支持同屏读取多份答卷、试改、逐份确认提交和继续批阅。',
 ],
 '1.21.79.5':[
  '【新平台】享尚学阅卷新增支持 xmyjbatch.fjjxhl.com 批量阅卷页面，支持同屏多卷评分与整批提交。',
  '【新平台】小乐优阅新增支持 yy.2tt.net 域名入口，并支持单评初评与批量阅卷模式，进入阅卷页面即可识别答卷、按分值给分并确认保存后继续下一份或下一批。',
  '【修复】云教智学出现“当前任务已过期”弹窗时自动停止当前批改并点击“刷新任务”重新获取答卷。',
  '【新平台】希沃魔方智慧考阅（晨计阅卷系统，teacher.chenji100.com）支持在线阅卷，自动识别答卷切图、当前题满分与步长，点击分值并确认提交换卷。',
  '【新功能】支持云端公告（弹窗与顶部横幅，支持 Markdown 与定向推送）及旧版本更新提醒与停用保护。',
  '【修复】云教智学支持带括号等格式的小题题号并适配更多答题卡图片地址，修复无法识别给分框和等待下一份答题卡超时的问题。',
  '【优化】全新浅色模型选择器支持快捷档、国产模型分组、实时闲时倍率与左侧详情菜单，双评竖向直出并内联常用参数。',
  '【优化】各模型内置默认思考深度与全部可调档位，提高默认回答长度上限至 4096，改善 DeepSeek-V4.1-Flash 响应速度并减少输出截断。',
  '【优化】添加第三方供应商时改用独立配置弹窗并提示内置模型官方原价说明。',
  '【新平台】享尚学阅卷新增支持 lyyj.fjjxhl.com 域名入口，支持单小题与多小题在线阅卷。',
 ],
};
function groupItems(records){
 const groups=new Map([...categories.values(), '其他更新'].map(title=>[title,[]]));
 for(const text of records){const match=text.match(/^【([^】]+)】\s*(.*)$/s);groups.get(categories.get(match?.[1])||'其他更新').push({text:match?match[2]:text})}
 return [...groups].filter(([,items])=>items.length).map(([title,items])=>({title,items}));
}
/** Compare release-note entries while preserving each channel's version and usage guidance. */
export function createReleaseModels(notes,historicalAnchors=[]){
 const preview=notes.preview;
 const stable={...notes.stable,changelog:{...notes.stable.changelog},changelogDates:{...notes.stable.changelogDates}};
 for(const [version,note] of Object.entries(stableReleaseNotes)){
  if(compareVersions(version,stable.version)>0 || Object.keys(stable.changelog).some(key=>compareVersions(key,version)===0))continue;
  stable.changelog[version]=note.items;
  stable.changelogDates[version]=note.date;
 }
 const previewIsOlder=compareVersions(preview.version,stable.version)<0;
 const stableEntries=entries(stable).filter(([version])=>compareVersions(version,stable.version)<=0);
 const previewEntries=entries(preview);
 const [current,...past]=stableEntries;
 const seen=new Set(stableEntries.flatMap(([version,items])=>items.concat(promotedPreviewNotes[version]||[])).map(normalized));
 const additional=[];
 for(const [version,items] of previewEntries){
  if(compareVersions(version,preview.version)>0)continue;
  for(const item of items){const key=normalized(item);if(!seen.has(key)){seen.add(key);additional.push(item)}}
 }
 const legacyFor=version=>historicalAnchors.filter(id=>id.startsWith('v'+version.replaceAll('.','-')+'-'));
 return {
  stable:{version:stable.version,versionId:'stable-version',date:stable.releaseDate,badge:'推荐使用',description:'当前稳定版的新增功能、体验优化与问题修复。',groups:groupItems(current?.[1]||[]),anchors:current?[releaseId('stable',current[0]),...legacyFor(current[0])]:[],history:past.map(([version,items])=>({version,date:stable.changelogDates?.[version],items,id:releaseId('stable',version),aliases:legacyFor(version)}))},
  preview:{version:preview.version,versionId:'preview-version',date:preview.releaseDate,badge:previewIsOlder?'预览功能':'提前体验',description:previewIsOlder
   ? `当前稳定版 v${stable.version} 的版本较新。这里展示预览渠道独有的变化，日常使用建议选择稳定版。`
   : `这里展示预览渠道相对稳定版 v${stable.version} 独有的变化。日常使用建议选择稳定版。`,groups:groupItems(additional),emptyMessage:'预览功能与适用范围请查看对应使用指南。',anchors:previewEntries.map(([version])=>releaseId('preview',version))},
 };
}
