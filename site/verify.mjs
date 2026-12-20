import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import {load} from 'cheerio';
const root=path.resolve('.vitepress/dist'),release=JSON.parse(await fs.readFile(root+'/release.json','utf8')),base=release.base,records=JSON.parse(await fs.readFile('site/seo-report.json','utf8')),legacy=JSON.parse(await fs.readFile('site/legacy-routes.json','utf8'));
const problems=[],compatibility=[];
const origin='https://aimarking.five-plus-one.com';
const desktopRoute='/guide/desktop';
const desktopHref=base+'guide/desktop';
for(const page of records){
  const relative=page.route==='/'?'index.html':page.route.endsWith('/')?page.route.slice(1)+'index.html':page.route.slice(1)+'.html';
  const $=load(await fs.readFile(path.join(root,relative),'utf8'));
  assert($('script[type="module"]').length,'Page runtime: '+page.route);
  if(page.route!=='/404'){
    assert.equal($('.VPNav').length,1,'Original navigation: '+page.route);
    assert($('.VPNavBarSearch').length,'Search entry: '+page.route);
    assert.equal($('.VPNavBarMenu a[href="'+desktopHref+'"]').length,1,'Desktop entry in desktop navigation: '+page.route);
  }
  for(const a of $('a[href]').toArray()){
    const href=$(a).attr('href');
    const url=new URL(href,origin+base+page.route.slice(1));
    const route=url.pathname.replace(/(?:\.html|\/)$/,'');
    if(url.origin===origin&&(route===desktopHref||route===desktopRoute)&&!href.startsWith('#')){
      const group=$(a).closest('.VPNavBarMenuGroup, .VPNavScreenMenuGroup');
      assert.equal(group.find('button').first().text().trim(),'更多','Desktop link belongs to 更多: '+page.route);
      assert.equal($(a).text().trim(),'Windows 桌面版（敬请期待）');
    }
    if(!href.startsWith(base)||href.startsWith('//'))continue;
    const pathname=decodeURI(url.pathname.slice(base.length));
    const target=path.join(root,!pathname?'index.html':pathname.endsWith('/')?pathname+'index.html':path.extname(pathname)?pathname:pathname+'.html');
    try{await fs.access(target)}catch{problems.push({from:page.route,href})}
  }
}
for(const page of legacy.pages){const $=load(await fs.readFile(path.join(root,page.file),'utf8'));const ids=new Set($('[id]').map((_,e)=>$(e).attr('id')).get());const missing=page.anchors.filter(id=>!ids.has(id));assert.deepEqual(missing,[],'Legacy anchors: '+page.file);compatibility.push({file:page.file,anchors:page.anchors.length,status:'preserved'})}
assert.deepEqual(problems,[],'Internal links');
const home=load(await fs.readFile(root+'/index.html','utf8'));
const navigationGroups=home('.VPNavBarMenu .VPNavBarMenuGroup').toArray();
const moreGroup=navigationGroups.find(group=>home(group).find('button').first().text().trim()==='更多');
assert(moreGroup,'Navigation group: 更多');
const statisticsLink=home(moreGroup).find('a[href="https://statics.aimarking.five-plus-one.com/"]');
assert.equal(statisticsLink.text().trim(),'实时统计');
assert.equal(statisticsLink.attr('target'),'_blank');
assert(statisticsLink.attr('rel')?.split(/\s+/).includes('noopener'));
const totals=home('.home-hero .home-statistics');
assert.equal(totals.length,1);
assert.deepEqual(totals.find('dt').toArray().map(item=>home(item).text().trim()),['累计批改','为教师节省','在线会话']);
assert.equal(totals.find('.fp-portal-value').length,3);
assert.equal(totals.find('a').attr('href'),statisticsLink.attr('href'));
assert.equal(totals.find('a').attr('target'),'_blank');
assert(totals.find('a').attr('rel')?.split(/\s+/).includes('noopener'));
assert(navigationGroups.some(group=>home(group).find('button').first().text().trim()==='下载'),'Navigation group: 下载');
assert(home('a[href*="ota/ai_marker.user.js"]').length);
assert(home('a[href*="ota/preview/ai_marker.user.js"]').length);
assert.equal(home('.home-donate-grid img').length,2);
for(const [section,label] of Object.entries({guide:'快速上手',config:'配置',modes:'批改模式',platforms:'平台',advanced:'进阶'})){
  for(const page of records.filter(page=>page.route.startsWith('/'+section+'/')&&page.route!==desktopRoute)){
    const relative=page.route.endsWith('/')?page.route.slice(1)+'index.html':page.route.slice(1)+'.html';
    const $=load(await fs.readFile(path.join(root,relative),'utf8'));
    assert.equal($('.VPNavBarMenuLink.active').text().trim(),label,'Active section: '+page.route);
  }
}
const desktop=load(await fs.readFile(root+'/guide/desktop.html','utf8'));
assert.equal(desktop('.VPSidebar, .VPDocAside, .VPDocFooter .pager-link, .VPNavBarMenuLink.active').length,0,'Standalone desktop page layout');
assert.equal(desktop('.fp-docs-context a[href="'+base+'guide/"]').length,0,'Standalone desktop page breadcrumb');
assert.equal(desktop('.desktop-landing').length,1,'Desktop landing page');
assert(desktop('.desktop-landing__status').text().includes('敬请期待'),'Desktop coming soon status');
const alphaDownload=desktop('.desktop-landing__actions a.desktop-landing__button--primary');
assert.equal(alphaDownload.length,1,'Desktop Alpha download link');
assert.equal(alphaDownload.attr('href'),'https://assets.kezhan.five-plus-one.com/desktop/ai-marker/windows-x64/stable/AI-Marker-Setup.zip','Windows installer ZIP');
assert.match(alphaDownload.text(),/Alpha.*ZIP/,'Desktop Alpha download label');
assert.match(desktop('.desktop-landing__alpha-note').text(),/下载内容为 ZIP 压缩包/,'Desktop ZIP guidance');
assert.equal(alphaDownload.attr('target'),'_blank','Desktop Alpha download target');
assert(alphaDownload.attr('rel')?.split(/\s+/).includes('noopener'),'Desktop Alpha download rel');
assert.equal(records.find(page=>page.route===desktopRoute)?.indexable,false,'Desktop page indexing');
for(const filename of ['sitemap.xml','llms.txt','llms-full.txt']){
  assert(!(await fs.readFile(root+'/'+filename,'utf8')).includes(origin+desktopRoute),'Desktop page listing: '+filename);
}
const changelog=await fs.readFile(root+'/changelog.html','utf8');for(const id of ['dynamic-changelog','dynamic-changelog-preview','stable-version','preview-version'])assert(changelog.includes('id="'+id+'"'));assert(changelog.includes('id="稳定版"'));assert(changelog.includes('id="预览版"'));
assert((await fs.readFile(root+'/config/formula.html','utf8')).includes('mjx-container'));
const search=JSON.parse(await fs.readFile(root+'/search.json','utf8'));
assert(search.length>500,'Search covers document sections');
assert(!search.some(entry=>entry.url.split('#')[0]===desktopHref),'Desktop page excluded from search');
for(const entry of search){const url=new URL(entry.url,'https://local.test'),relative=decodeURI(url.pathname.slice(base.length)),target=path.join(root,relative.endsWith('/')?relative+'index.html':relative+'.html'),$=load(await fs.readFile(target,'utf8'));if(url.hash)assert($('[id]').toArray().some(el=>$(el).attr('id')===decodeURIComponent(url.hash.slice(1))),'Search section: '+entry.url)}
assert(home('.fp-docs-search-host').length,'Shared search host');
await fs.writeFile('site/route-compatibility-report.json',JSON.stringify({base,baseline:legacy.baseline,pages:compatibility.length,anchors:legacy.pages.reduce((n,p)=>n+p.anchors.length,0),results:compatibility},null,2));console.log(`Verified ${records.length} pages, original navigation and runtime; ${compatibility.length} legacy paths and ${legacy.pages.reduce((n,p)=>n+p.anchors.length,0)} anchors preserved (${base}).`);
