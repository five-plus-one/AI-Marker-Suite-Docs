import {browserScriptDescription,productDescription,productFeatures,stableRelease} from './product.mjs';
import {socialPreview} from './images.mjs';
const origin='https://aimarking.five-plus-one.com';
export function applyPageSeo($,{route,title,article,groups,base}){
 const canonical=origin+route,home=route==='/',excluded=['/404','/feedback/thankyou','/README','/guide/desktop'].includes(route);
 const clean=text=>text.replace(/[\u200b-\u200d]/g,'').replace(/\s+/g,' ').trim();
 const original=$('head > title').text();
 const pageTitle=home?'AI 批改助手 — 让 AI 替你改卷':route==='/404'?'页面未找到 | AI 批改助手':original.replace(/\s*(?:—|\||-)\s*AI 批改助手/g,'').trim()+' | AI 批改助手';
 const descriptions={
  '/README':'AI 批改助手文档站的本地开发、目录结构、部署流程与项目链接，提供面向维护者的文档站仓库说明。',
  '/':productDescription,
  '/guide/introduction':'了解 AI 批改助手的工作方式与核心功能，查看手写识别、双评仲裁、参考图片、精简输出和评阅历史管理的使用方法。',
  '/platforms/':'按名称查找 AI 批改助手支持的阅卷平台，查看平台入口、适用任务、安装渠道与操作指南。',
  '/platforms/zsytec':'知心慧学数字校本平台班级阅卷指南，介绍学生与班级关联、单题评分、回评确认和继续下一份答卷的操作步骤。',
  '/feedback/thankyou':'感谢你为 AI 批改助手提供反馈。查看后续交流方式，或返回文档首页继续阅读。',
  '/404':'此页面暂时无法找到。请返回 AI 批改助手文档首页，或搜索安装、配置与阅卷平台指南。',
  '/tools':'AI 批改助手的实用工具入口。安装并启用脚本后，查看评阅历史、检查脚本更新与管理设置。'
 };
 const description=descriptions[route]||clean($('meta[name="description"]').first().attr('content')||article.find('p').first().text()||title);
 $('head > title').text(pageTitle);
 const meta=(attribute,name,content)=>{$(`meta[${attribute}="${name}"]`).remove();$('head').append($('<meta>').attr(attribute,name).attr('content',content))};
 meta('name','description',description);meta('name','robots',excluded?'noindex, follow':'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
 for(const [name,value] of Object.entries({'og:title':pageTitle,'og:description':description,'og:url':canonical,'og:type':home?'website':'article','og:site_name':'AI 批改助手','og:locale':'zh_CN','og:image':socialPreview.url,'og:image:alt':'AI 批改助手在线阅卷界面','og:image:width':String(socialPreview.width),'og:image:height':String(socialPreview.height)}))meta('property',name,value);
 for(const [name,value] of Object.entries({'twitter:card':'summary_large_image','twitter:title':pageTitle,'twitter:description':description,'twitter:image':socialPreview.url,'twitter:image:alt':'AI 批改助手在线阅卷界面'}))meta('name',name,value);
 $('link[rel="canonical"]').remove();$('head').append($('<link>').attr('rel','canonical').attr('href',canonical));
 $('html').attr('lang','zh-CN');
 $('meta[name="ai-purpose"]').remove();$('link[rel="alternate"][type="text/plain"]').attr('href',origin+'/llms.txt');
 $('script[type="application/ld+json"]').remove();
 if(excluded)return {route,title:pageTitle,description,canonical,indexable:false,schemas:[],schemaData:[]};
 const context='https://schema.org',schemas=[];
 const webpage={'@context':context,'@type':route==='/guide/faq'?'FAQPage':'WebPage','@id':canonical+'#page',url:canonical,name:pageTitle,description,inLanguage:'zh-CN',isPartOf:{'@id':origin+'/#website'}};
 if(route==='/guide/faq')webpage.mainEntity=article.find('h3[id]').toArray().map(el=>({'@type':'Question',name:clean($(el).text()),acceptedAnswer:{'@type':'Answer',text:clean($(el).nextUntil('h2,h3').text())}})).filter(q=>q.acceptedAnswer.text);
 schemas.push(webpage);
 if(home){schemas.push({'@context':context,'@type':'WebSite','@id':origin+'/#website',name:'AI 批改助手',url:origin+'/',inLanguage:'zh-CN',potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:origin+'/?q={search_term_string}'},'query-input':'required name=search_term_string'}});schemas.push({'@context':context,'@type':'SoftwareApplication',name:'AI 批改助手',alternateName:'AI-Marker-Suite',url:origin+'/',description:browserScriptDescription,softwareVersion:stableRelease.version,datePublished:stableRelease.releaseDate,downloadUrl:'https://auto-update.aimarking.five-plus-one.com/ota/ai_marker.user.js',featureList:productFeatures,applicationCategory:'EducationalApplication',operatingSystem:'浏览器（Tampermonkey）',isAccessibleForFree:true,license:'https://github.com/five-plus-one/AI-Marker-Suite/blob/stable/LICENSE',author:{'@type':'Organization',name:'5plus1',url:'https://five-plus-one.com'},screenshot:socialPreview.url})}
 else {const group=groups.find(g=>(base+route.slice(1)).startsWith(g.prefix));const crumbs=[{name:'首页',item:origin+'/'}];if(group&&route!==group.prefix.slice(base.length-1))crumbs.push({name:group.label,item:origin+group.prefix.slice(base.length-1)});crumbs.push({name:clean(title),item:canonical});schemas.push({'@context':context,'@type':'BreadcrumbList',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,...c}))})}
 if(route==='/guide/installation'){schemas.push({'@context':context,'@type':'HowTo',name:clean(title),url:canonical,description,step:article.find('h2[id]').toArray().filter(el=>/第[一二三]步/.test($(el).text())).map(el=>({'@type':'HowToStep',name:clean($(el).text()),url:canonical+'#'+$(el).attr('id'),text:clean($(el).nextUntil('h2').text())}))})}
 for(const schema of schemas)$('head').append($('<script>').attr('type','application/ld+json').text(JSON.stringify(schema).replaceAll('<','\\u003c')));
 return {route,title:pageTitle,description,canonical,indexable:true,schemas:schemas.map(s=>s['@type']),schemaData:schemas};
}
