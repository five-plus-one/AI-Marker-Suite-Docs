import {stableRelease,platformNames} from './product.mjs';
import {imageOrigin,markerLogo,socialPreview} from './images.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
const root=path.resolve('.vitepress/dist'),report=JSON.parse(await fs.readFile('site/seo-report.json','utf8')),seen=new Set();
const sitemap=load(await fs.readFile(root+'/sitemap.xml','utf8'),{xmlMode:true});const sitemapUrls=new Set(sitemap('loc').map((_,el)=>sitemap(el).text()).get());
assert(report.length>=61,'Every generated page has an SEO record');
assert.equal(sitemap('loc').length,sitemapUrls.size,'Canonical sitemap URLs are unique');
assert.deepEqual([...sitemapUrls].sort(),report.filter(page=>page.indexable).map(page=>page.canonical).sort(),'Sitemap lists exactly the indexable canonical pages');
for(const page of report){const file=path.join(root,page.route==='/'?'index.html':page.route.endsWith('/')?page.route.slice(1)+'index.html':page.route.slice(1)+'.html');const $=load(await fs.readFile(file,'utf8'));
 assert.equal($('head > title').length,1);assert(!seen.has(page.title),'Unique title: '+page.route);seen.add(page.title);
 if(page.indexable)assert.equal($('h1').length,1,'Single primary heading: '+page.route);assert.equal($('html').attr('lang'),'zh-CN');
 assert(page.description.length>=20&&page.description.length<=180,'Concise page description: '+page.route);
 for(const [selector,value] of [['meta[name="description"]',page.description],['meta[property="og:title"]',page.title],['meta[name="twitter:title"]',page.title],['meta[property="og:description"]',page.description],['meta[name="twitter:description"]',page.description],['meta[property="og:url"]',page.canonical]]){assert.equal($(selector).length,1,selector+' '+page.route);assert.equal($(selector).attr('content'),value)}
 assert.equal($('link[rel="canonical"]').length,1);assert.equal($('link[rel="canonical"]').attr('href'),page.canonical);
 const noindex=$('meta[name="robots"]').attr('content').includes('noindex');assert.equal(noindex,!page.indexable);
 assert.equal(sitemapUrls.has(page.canonical),page.indexable,'Sitemap matches indexing intent: '+page.route);
 const schemas=$('script[type="application/ld+json"]').toArray().map(el=>JSON.parse($(el).text()));
 assert.deepEqual(schemas.map(s=>s['@type']),page.schemas);
 for(const schema of schemas){assert.equal(schema['@context'],'https://schema.org');if(schema['@type']==='FAQPage'){assert.equal(page.route,'/guide/faq');assert(schema.mainEntity.length>0);for(const q of schema.mainEntity){assert(q.name&&q.acceptedAnswer.text);assert($('.vp-doc').text().replace(/[\u200b-\u200d]/g,'').replace(/\s+/g,' ').includes(q.name))}}if(schema['@type']==='HowTo'){assert.equal(page.route,'/guide/installation');assert.equal(schema.step.length,3)}if(schema['@type']==='SoftwareApplication'){assert.equal(page.route,'/');assert.equal(schema.softwareVersion,stableRelease.version);assert.equal(schema.datePublished,stableRelease.releaseDate);assert(schema.featureList.length>=5);assert.equal(schema.screenshot,socialPreview.url);}}
 assert.equal($('meta[property="og:image"]').attr('content'),socialPreview.url,page.route);
 assert.equal($('meta[name="twitter:image"]').attr('content'),socialPreview.url,page.route);
 assert.equal($('link[rel="icon"]').attr('href'),markerLogo,page.route);
 for(const element of $('img[src]').toArray()){
   const src=$(element).attr('src');
   assert(src.startsWith(imageOrigin+'/'), 'Hosted image: '+page.route+' '+src);
 }
 assert(!$('main').text().includes('鏇存柊'),'Readable rendered content: '+page.route);
}
console.log(`SEO verified: ${report.length} pages; ${report.filter(p=>p.indexable).length} indexable; titles, descriptions, canonical, social previews, schema and sitemap.`);

const platforms=load(await fs.readFile(root+'/platforms/index.html','utf8'));
const {base}=JSON.parse(await fs.readFile(root+'/release.json','utf8'));
const guideRoutes=report.filter(page=>page.route.startsWith('/platforms/')&&page.route!=='/platforms/').map(page=>page.route).sort();
const catalogueRoutes=platforms('.vp-doc table tbody tr a[href]').map((_,el)=>'/'+platforms(el).attr('href').slice(base.length)).get().sort();
const sidebarRoutes=platforms('.VPSidebar a[href]').map((_,el)=>platforms(el).attr('href')).get()
 .filter(link=>link.startsWith(base+'platforms/')&&link!==base+'platforms/').map(link=>'/'+link.slice(base.length)).sort();
assert.deepEqual(catalogueRoutes,guideRoutes,'Every platform guide has exactly one catalogue entry');
assert.deepEqual(sidebarRoutes,guideRoutes,'Every platform guide has exactly one sidebar entry');
assert.equal(platforms('.vp-doc table tbody tr').length,guideRoutes.length,'Every catalogue row links to a platform guide');
assert.equal(new Set(platformNames).size,guideRoutes.length,'Platform summary covers the full catalogue');
for(const name of platformNames)assert(platforms('.vp-doc').text().includes(name),'Platform documented: '+name);
const llms=await fs.readFile(root+'/llms.txt','utf8');
assert(llms.includes(stableRelease.version),'AI discovery uses stable release version');
for(const route of guideRoutes)assert(llms.includes(route+')'),'AI discovery includes '+route);
