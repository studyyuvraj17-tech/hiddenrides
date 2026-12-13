const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const root=process.cwd();
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');let name=decodeURIComponent(url.pathname).replace(/^\/+/,'')||'index.html';if(!path.extname(name))name+='.html';const file=path.resolve(root,name);if(!file.startsWith(root+path.sep))throw Error('path');const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end('Not found')}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});try{
 for(const width of [375,1440]){
 const ctx=await browser.newContext({viewport:{width,height:900},geolocation:{latitude:26.94,longitude:75.81},permissions:['geolocation'],acceptDownloads:true});
 // Serve pinned Leaflet packages locally; never bulk-fetch public basemap tiles in a test.
 await ctx.route('https://unpkg.com/**',async route=>{const u=new URL(route.request().url()),m=u.pathname.match(/^\/(leaflet(?:\.markercluster)?)@[^/]+\/(dist\/.+)$/);if(!m)return route.abort();try{const f=path.join(root,'node_modules',m[1],m[2]);await route.fulfill({status:200,contentType:mime[path.extname(f)]||'application/octet-stream',body:await fs.readFile(f)})}catch{await route.abort()}});
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1:|unpkg\.com\/)/,route=>route.abort());
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/ride-map',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#count')?.textContent.includes('127 matching rides'));
 assert.ok(await page.locator('#map.leaflet-container').count(),'Leaflet not initialized');
 assert.equal(await page.locator('#simple-advanced').evaluate(e=>e.open),false);
 assert.equal(await page.locator('#simple-trip').evaluate(e=>e.open),false);
 await page.locator('#simple-filter-toggle').click();assert.equal(await page.locator('#simple-advanced').evaluate(e=>e.open),true);
 await page.locator('#simple-filter-toggle').click();assert.equal(await page.locator('#simple-advanced').evaluate(e=>e.open),false);
 await page.locator('#q').fill('nahargarh');await page.waitForFunction(()=>document.querySelectorAll('#list .item').length===1);
 await page.locator('#list').getByRole('button',{name:'Preview',exact:true}).click();
 assert.match(await page.locator('#atlas-preview h2').innerText(),/nahargarh/i);
 await page.locator('#atlas-preview').getByRole('button',{name:'Save place',exact:true}).click();
 await page.locator('#atlas-preview').getByText('More ride options',{exact:true}).click();
 await page.locator('#atlas-preview').getByRole('button',{name:'Mark visited',exact:true}).click();
 await page.locator('#simple-journal > summary').click();
 assert.match(await page.locator('#atlas-stats').innerText(),/1 saved · 1 visited/);
 await page.locator('#atlas-preview').getByRole('button',{name:'Add itinerary stop',exact:true}).click();
 assert.match(await page.locator('#atlas-stops').innerText(),/nahargarh/i);
 await page.locator('#atlas-origin').fill('Jaipur');
 await page.locator('#atlas-trip-km').fill('100');
 await page.locator('#atlas-food').fill('200');
 assert.match(await page.locator('#atlas-trip-total').innerText(),/₹500/);
 const down=page.waitForEvent('download');await page.locator('#atlas-export-waypoints').click();assert.match((await down).suggestedFilename(),/waypoints\.gpx$/);
 await page.locator('#atlas-journal').fill('Test note');await page.locator('#atlas-save-note').click();assert.match(await page.locator('#atlas-journal-status').innerText(),/saved/i);
 await page.locator('#simple-filter-toggle').click();
 await page.locator('#atlas-fullscreen').click();assert.ok(await page.locator('html.atlas-expanded').count());
 await page.locator('#atlas-exit').click();assert.equal(await page.locator('html.atlas-expanded').count(),0);
 await page.locator('#atlas-preview').getByText('More ride options',{exact:true}).click();
 await page.locator('#atlas-preview').getByRole('button',{name:'Explore around this pin'}).click();assert.equal(await page.locator('#atlas-radius').inputValue(),'100');
 await page.locator('#reset').click();await page.waitForFunction(()=>document.querySelector('#count')?.textContent.includes('127 matching rides'));
 await page.locator('#atlas-collection').selectOption('saved');assert.equal(await page.locator('#list .item').count(),1);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#atlas-stats')?.textContent.includes('1 saved · 1 visited · 1 journal notes'));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Horizontal overflow at '+width);
 assert.deepEqual(errors,[],'Browser script error at '+width);
 await ctx.close();console.log('PASS atlas browser smoke: '+width+'px');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
