const {chromium}=require("playwright");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs/promises"),path=require("node:path");
const root=process.cwd(),mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css",".json":"application/json",".svg":"image/svg+xml",".jpg":"image/jpeg",".webp":"image/webp",".png":"image/png"};
async function coverage(){const files=[...(await fs.readdir(root)).filter(x=>x.endsWith(".html")),...(await fs.readdir(path.join(root,"rides"))).filter(x=>x.endsWith(".html")).map(x=>"rides/"+x)];const missing=[];for(const f of files){const s=await fs.readFile(path.join(root,f),"utf8");if(!/src=["'](?:\/)?footer\.js(?:\?[^"']*)?["']/.test(s)&&!s.includes('/assets/site-motion.js')&&f!=="index.html"&&f!=="how-to-plan-a-road-trip.html"&&!(f==="sunday-ride.html"&&s.includes("/assets/sunday.js")&&s.includes('id="motion"')))missing.push(f);}console.log("Motion wiring:",files.length-missing.length+"/"+files.length,"pages");assert.deepEqual(missing,[],"Pages without animation entry point");}
const server=http.createServer(async(req,res)=>{try{let name=decodeURIComponent(new URL(req.url,"http://localhost").pathname).replace(/^\/+/,"")||"index.html";if(!path.extname(name))name+=".html";const file=path.resolve(root,name);if(!file.startsWith(root+path.sep))throw Error("path");const bytes=await fs.readFile(file);res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});res.end(bytes);}catch{res.writeHead(404);res.end("Not found");}});
(async()=>{await coverage();await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port,browser=await chromium.launch({headless:true});try{
for(const width of [375,1440]){
const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"no-preference"});
await ctx.route("https://unpkg.com/**",async route=>{const u=new URL(route.request().url()),m=u.pathname.match(/^\/(leaflet(?:\.markercluster)?)@[^/]+\/(dist\/.+)$/);if(!m)return route.abort();try{const f=path.join(root,"node_modules",m[1],m[2]);await route.fulfill({status:200,contentType:mime[path.extname(f)]||"application/octet-stream",body:await fs.readFile(f)});}catch{await route.abort();}});
await ctx.route(/^https?:\/\/(?!127\.0\.0\.1:|unpkg\.com\/)/,route=>route.abort());
const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>{if(String(e.stack||e.message).includes("site-motion.js"))errors.push(e.message);});
for(const url of ["/discover","/jodhpur","/jaipur","/experience-forest-roads","/rides/osian","/explore-trips","/leh-ladakh-bike-trip","/bike-trip-denmark","/events","/london-naked-bike-ride","/ride-map","/about","/privacy"]){
 await page.goto(base+url,{waitUntil:"domcontentloaded"});await page.locator("html.hr-motion-site").waitFor({state:"attached"});assert.equal(await page.locator(".hr-sm-progress").count(),1,url);assert.equal(await page.locator(".hr-sm-toggle").count(),1,url);assert.ok(await page.locator("main h1,#app h1").first().isVisible(),url+" heading");assert.equal(await page.locator("html.hr-sm-off").count(),0,url);
 await page.emulateMedia({reducedMotion:"reduce"});await page.locator("html.hr-sm-off").waitFor({state:"attached"});assert.equal(await page.locator(".hr-sm-progress").isVisible(),false);await page.emulateMedia({reducedMotion:"no-preference"});await page.waitForFunction(()=>!document.documentElement.classList.contains("hr-sm-off"));
 if(url==="/discover"){await page.locator("#q").fill("jodhpur");await page.waitForFunction(()=>document.querySelector("#results").textContent.toLowerCase().includes("jodhpur"));}
 if(url==="/ride-map"){assert.equal(await page.locator(".leaflet-container .hr-sm-card,.leaflet-container .hr-sm-photo,.leaflet-container .hr-sm-button").count(),0,"Map internals must not be animated");}
 {
  await page.locator("header .hr-brand-logo").waitFor({state:"visible"});
  assert.equal(await page.locator("header .hr-brand-logo img[src='/assets/favicon.svg']").count(),1,url+" incorrect brand icon");
  assert.equal(await page.locator("header .hr-brand-logo").innerText(),"HIDDENRIDES",url+" incorrect wordmark");
  const footer=page.locator("footer[data-hr-brand-footer]");
  await footer.waitFor({state:"attached"});
  assert.equal(await footer.count(),1,url+" duplicate footer");
  for(const href of ["/explore-trips","/ride-map","/events","/privacy","/disclaimer"])assert.equal(await footer.locator('a[href="'+href+'"]').count(),1,url+" missing footer "+href);
  assert.ok(await page.locator("header .find-ride-button").isVisible(),url+" missing CTA");
  const primary=page.locator("header .hr-primary-nav");
  assert.equal(await primary.isVisible(),width>1000,url+" desktop navigation visibility");
  for(const href of ["/explore-trips","/ride-map","/events","/how-to-plan-a-road-trip"])assert.equal(await primary.locator('a[href="'+href+'"]').count(),1,url+" missing direct link "+href);
  assert.equal(await page.locator("header .hr-brand-logo img").getAttribute("src"),"/assets/favicon.svg",url+" changed logo");


  const trigger=page.locator("header .hr-menu-trigger"),menu=page.locator("#hr-site-menu");
  await trigger.waitFor({state:"visible"});
  assert.equal(await menu.count(),1,url+" duplicate menu");
  await trigger.click();await menu.waitFor({state:"visible"});
  assert.equal(await trigger.getAttribute("aria-expanded"),"true");
  for(const href of ["/","/discover","/explore-trips","/ride-map","/events"])assert.equal(await menu.locator('a[href="'+href+'"]').count(),1,url+" missing "+href);
  const box=await menu.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1,url+" clipped mobile menu");
  await page.keyboard.press("Escape");assert.equal(await menu.isVisible(),false);
  await trigger.click();await menu.waitFor({state:"visible"});await trigger.click();assert.equal(await menu.isVisible(),false);
 }
 assert.deepEqual(errors,[],url+" motion errors");console.log(width+"px "+url+" passed");
}
await page.goto(base+"/jodhpur",{waitUntil:"domcontentloaded"});await page.locator(".hr-sm-toggle").click();assert.equal(await page.locator("html.hr-sm-off").count(),1);await page.goto(base+"/events",{waitUntil:"domcontentloaded"});await page.locator("html.hr-sm-off").waitFor({state:"attached"});await page.locator(".hr-sm-toggle").click();assert.equal(await page.locator("html.hr-sm-off").count(),0);
for(const url of ["/","/how-to-plan-a-road-trip"]){await page.goto(base+url,{waitUntil:"load"});assert.equal(await page.locator("html.hr-motion-site").count(),0,"Custom motion should not be duplicated: "+url);await page.locator("header .hr-brand-logo").waitFor({state:"visible"});assert.equal(await page.locator("footer[data-hr-brand-footer]").count(),1,url+" shared footer");}
await ctx.close();}
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});