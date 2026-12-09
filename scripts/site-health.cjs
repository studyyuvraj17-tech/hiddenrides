const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const base=process.env.SITE_URL||'https://hiddenrides.com';
 const sitemap=await fetch(base+'/sitemap.xml');assert(sitemap.ok,'Sitemap unavailable');
 const xml=await sitemap.text();const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1].replaceAll('&amp;','&'));assert(urls.length,'Empty sitemap');
 const failures=[];const warnings=[];
 for(let i=0;i<urls.length;i+=5) await Promise.all(urls.slice(i,i+5).map(async url=>{try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)failures.push(url+' HTTP '+r.status);else if(!(r.headers.get('content-type')||'').includes('text/html'))warnings.push(url+' unexpected content type');await r.body?.cancel()}catch(e){failures.push(url+' '+e.message)}}));
 const browser=await chromium.launch({headless:true});
 const paths=['/','/discover','/explore-trips','/ride-map',...urls.filter(u=>u.includes('-bike-trip')).map(u=>new URL(u).pathname)];
 for(const width of [320,375,430,1440]){const page=await browser.newPage({viewport:{width,height:900}});for(const path of paths){try{await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000});await page.waitForTimeout(500);const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.currentSrc||i.src)}));if(result.overflow)failures.push(width+'px '+path+' horizontal overflow');for(const img of result.broken)warnings.push(path+' broken image '+img)}catch(e){failures.push(path+' '+e.message)}}await page.close()}await browser.close();console.log(JSON.stringify({urls:urls.length,failures,warnings},null,2));if(failures.length||warnings.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
