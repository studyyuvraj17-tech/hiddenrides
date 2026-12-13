(function(root){
'use strict';
function calculate(v){
  const required=['km','mileage','price','tank','reserve','food','entry','parking','stay','other','speed','visit','breaks','days'];
  if(required.some(k=>v[k]===''||v[k]==null||!Number.isFinite(Number(v[k]))))return null;
  const n=Object.fromEntries(required.map(k=>[k,Number(v[k])]));
  if(n.km<=0||n.km>20000||n.mileage<1||n.mileage>150||n.price<=0||n.tank<1||n.reserve<0||n.reserve>=100||n.speed<1||n.speed>100||n.days<1||!Number.isInteger(n.days)||required.some(k=>n[k]<0))return null;
  const litres=n.km/n.mileage,range=n.tank*n.mileage*(1-n.reserve/100),fuel=litres*n.price;
  return {litres,range,fuel,total:fuel+n.food+n.entry+n.parking+n.stay+n.other,refills:Math.max(0,Math.ceil(n.km/range)-1),rideHours:n.km/n.speed,tripHours:n.km/n.speed+n.visit+n.breaks,perDay:n.km/n.days};
}
function distance(text){
  const s=String(text||'').replace(/,/g,'');
  const m=s.match(/(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*km\s*(one[\s-]way|round[\s-]trip|return)\b/i);
  if(!m)return '';
  const km=Math.max(Number(m[1]),Number(m[2]||m[1]));
  return km>0&&km<=10000?String(km*(/^one/i.test(m[3])?2:1)):'';
}
if(typeof module==='object'&&module.exports){module.exports={calculate,distance};return}
const doc=root.document;if(!doc)return;
const checks=['Helmet and protective gear','Tyres, brakes, lights and chain','Licence, registration and insurance','Water, first aid and tools','Offline navigation and charged phone','Confirm legal access, road and weather conditions','Confirm fuel stops and return daylight','Share itinerary with a trusted person'];
function el(tag,txt,cls){const e=doc.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
function link(label,url){const a=el('a',label,'hrp-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function search(q){const u=new URL('https://www.google.com/maps/search/');u.searchParams.set('api','1');u.searchParams.set('query',q);return u.href}
function money(x){return '₹'+Math.ceil(x).toLocaleString('en-IN')}
function hours(x){const m=Math.round(x*60);return Math.floor(m/60)+'h '+(m%60)+'m'}
function install(){
 const path=location.pathname,match=path.match(/^\/rides\/([a-z0-9-]+)(?:\.html)?\/?$/i),slug=match?match[1]:/^\/ride(?:\.html)?\/?$/.test(path)?new URLSearchParams(location.search).get('place'):null;
 if(!slug||['viewpoints','death-valley'].includes(slug)||doc.querySelector('meta[name="robots"][content*="noindex"]')||doc.getElementById('hr-ride-dashboard'))return;
 const main=doc.querySelector('main'),h=main?.querySelector('h1');if(!h)return;
 const title=h.textContent.trim();if(!title||/^(loading|ride not found|destination not found)/i.test(title))return;
 const map=Array.from(main.querySelectorAll('a[href]')).find(a=>{try{const u=new URL(a.href);return ['www.google.com','maps.google.com','maps.app.goo.gl','google.com'].includes(u.hostname)&&(/\/maps/.test(u.pathname)||u.hostname==='maps.app.goo.gl')}catch{return false}});
 let city='',destination='';
 for(const node of doc.querySelectorAll('script[type="application/ld+json"]')){try{const j=JSON.parse(node.textContent);if(j['@type']==='TouristAttraction'){destination=j.name||destination;city=j.containedInPlace?.name||city}}catch{}}
 if(map){try{const u=new URL(map.href);destination=u.searchParams.get('destination')||u.searchParams.get('query')||u.searchParams.get('q')||destination}catch{}}
 const originalGuide=main.innerText||main.textContent||'';
 const guideReferences=Array.from(main.querySelectorAll('a[href]')).filter(a=>/^https?:\/\//i.test(a.href)).map(a=>a.textContent.trim()+': '+a.href).slice(0,30);
 const fact=Array.from(main.querySelectorAll('.fact')).find(e=>/distance/i.test(e.querySelector('small,b')?.textContent||''));
 const startFact=Array.from(main.querySelectorAll('.fact')).find(e=>/starting point/i.test(e.querySelector('small,b')?.textContent||''));
 const origin=startFact?.querySelector('strong')?.textContent.trim()||'';
 const dest=destination||[title,city].filter(Boolean).join(', ');
 const section=el('section',null,'hrp');section.id='hr-ride-dashboard';section.setAttribute('aria-label','Personal ride planner');
 const style=el('style');style.textContent='.hrp{display:block!important;box-sizing:border-box;margin:28px 0;padding:clamp(14px,3vw,26px);border:1px solid #c8cdc5;border-radius:20px;background:#f7f8f4;color:#172018;line-height:1.55;min-width:0;overflow-wrap:anywhere}.hrp *{box-sizing:border-box}.hrp h2{font-size:24px;line-height:1.2;margin:0 0 10px;color:inherit}.hrp h3{font-size:18px;margin:18px 0 8px;color:inherit}.hrp p,.hrp li{font-size:14px;color:#48534a;line-height:1.6;margin:8px 0}.hrp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hrp label{font-size:13px;font-weight:650;display:block;min-width:0}.hrp input:not([type=checkbox]),.hrp select{display:block;width:100%;min-width:0;min-height:44px;padding:9px;border:1px solid #aeb7ac;border-radius:8px;background:white;color:#172018;font:inherit;font-size:16px}.hrp button,.hrp-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #899485;border-radius:9px;padding:9px 12px;color:#172018;background:white;font:650 14px system-ui;text-decoration:none;cursor:pointer;text-align:center;max-width:100%;white-space:normal}.hrp button:hover,.hrp-link:hover{background:#e7eddf}.hrp-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.hrp-output{background:white;border:1px solid #d6ddd3;border-radius:12px;padding:14px;margin:14px 0;font-size:15px;white-space:pre-line}.hrp details{border-top:1px solid #d5dbd2;padding:12px 0}.hrp summary{font-weight:750;cursor:pointer;padding:5px 0}.hrp .hrp-check{display:flex;align-items:flex-start;gap:9px;margin:8px 0;font-size:14px}.hrp .hrp-check input{width:18px;height:18px;flex:none;margin-top:3px}.hrp input:focus-visible,.hrp button:focus-visible,.hrp a:focus-visible{outline:3px solid #536f29;outline-offset:2px}@media(max-width:420px){.hrp-grid{grid-template-columns:1fr}}@media print{.hrp button,.hrp-actions{display:none}.hrp{break-inside:auto}}';
 doc.head.append(style);
 section.append(el('h2','Plan your motorcycle trip'),el('p','Build a personal plan for '+title+'. Estimates are based on your inputs, not GPS measurements, confirmed fees or live road conditions.'));
 const f=el('div',null,'hrp-grid'),fields={};
 function field(key,label,def,min,max,step='any',type='number'){const l=el('label',label),i=el('input');i.type=type;i.value=def;if(type==='number'){i.min=min;i.max=max;i.step=step;i.inputMode='decimal'}else i.maxLength=180;i.id='hrp-'+key;l.htmlFor=i.id;l.append(i);fields[key]=i;f.append(l);return i}
 field('origin','Starting point',origin,0,0,'any','text');field('stop','Optional intermediate stop','',0,0,'any','text');
 const suggested=distance(fact?.textContent);
 field('km','Total planned distance, including return (km)',suggested,1,20000);
 field('mileage','Loaded mileage (km/l)',35,1,150);
 field('price','Fuel price (₹/litre; example)',105,1,500);
 field('tank','Tank capacity (litres)',12,1,100);
 field('reserve','Fuel reserve (%)',20,0,90);
 field('days','Riding days',1,1,30,1);
 field('food','Food and water (total ₹)',0,0,1000000);
 field('entry','Entry tickets (total ₹)',0,0,1000000);
 field('parking','Parking (total ₹)',0,0,1000000);
 field('stay','Accommodation (total ₹)',0,0,1000000);
 field('other','Other expenses (total ₹)',0,0,1000000);
 field('speed','Assumed moving average (km/h)',35,1,100);
 field('visit','Visit / walking time (hours total)',1,0,720);
 field('breaks','Breaks / delays (hours total)',0.5,0,720);
 const inputsPanel=el('details');inputsPanel.open=false;inputsPanel.append(el('summary','Edit route, fuel, time and expenses'),f);section.append(inputsPanel,el('p',suggested?'Distance prefilled only from the guide’s explicit one-way/return label (upper end if a range). Confirm the actual full route before relying on it.':'Distance not prefilled because the guide does not explicitly establish a one-way or round-trip figure. Enter your mapped distance. Zero extra expenses are placeholders, not free admission.'));
 const output=el('div',null,'hrp-output');output.setAttribute('aria-live','polite');section.append(output);
 const actions=el('div',null,'hrp-actions');section.append(actions);
 function button(label,fn,parent=actions){const b=el('button',label);b.type='button';b.addEventListener('click',fn);parent.append(b);return b}
 const vals=()=>Object.fromEntries(Object.entries(fields).map(([k,i])=>[k,i.value]));
 let result=null;
 function refresh(){result=Object.values(fields).every(i=>i.checkValidity())?calculate(vals()):null;output.textContent=result?'Estimated total: '+money(result.total)+' (fuel '+money(result.fuel)+')\nFuel needed: '+result.litres.toFixed(2)+' L · usable range '+Math.floor(result.range)+' km\nMinimum refills from full tank: '+result.refills+' (not confirmed stations)\nMoving time: '+hours(result.rideHours)+' · total planned time '+hours(result.tripHours)+'\nAverage distance per day: '+result.perDay.toFixed(1)+' km':'Enter a valid total distance and planning inputs to calculate your trip.';}
 for(const i of Object.values(fields))i.addEventListener('input',refresh);
 const status=el('p');status.setAttribute('role','status');
 function details(label){const d=el('details');d.append(el('summary',label));section.append(d);return d}
 const route=details('Route and nearby facilities');
 route.append(el('p','Use the existing guide map or open an editable directions search. Confirm motorcycle legality; driving routes may include restricted roads. These facility searches are around your selected destination, not verified stops along the entire route.'));
 const routeActions=el('div',null,'hrp-actions');route.append(routeActions);
 if(map)routeActions.append(link('Guide map',map.href));
 button('Open my route in Maps',()=>{const u=new URL('https://www.google.com/maps/dir/');u.searchParams.set('api','1');u.searchParams.set('destination',dest);if(fields.origin.value.trim())u.searchParams.set('origin',fields.origin.value.trim());if(fields.stop.value.trim())u.searchParams.set('waypoints',fields.stop.value.trim());u.searchParams.set('travelmode','driving');root.open(u.href,'_blank','noopener,noreferrer')},routeActions);
 const facilities=el('div',null,'hrp-actions');for(const [label,q] of [['Fuel stations','petrol pump'],['Motorcycle repair','motorcycle repair'],['Parking','parking'],['Food','restaurants'],['Medical help','hospital'],['EV charging','electric vehicle charging station'],['Restrooms','public toilets']])facilities.append(link(label,search(q+' near '+dest)));route.append(facilities);
 const weather=details('Weather and motorcycle suitability');weather.append(el('p','Check the forecast for your route and destination, not only your starting city. Rain, fog, extreme heat, snow and high winds can change the decision to ride. Do not infer road quality from the destination name.'));
 const wx=el('div',null,'hrp-actions');wx.append(link('IMD official weather and warnings','https://mausam.imd.gov.in/'),link('Destination weather search','https://www.google.com/search?q='+encodeURIComponent('weather '+dest)));weather.append(wx);
 const suitability=el('p','Scooters and low-clearance bikes: confirm surface and steep approaches. Loaded touring or pillion rides: check load limits, braking and turning space. Adventure bikes: confirm legal access before any unpaved section. No motorcycle class is automatically rated safe for this route.');weather.append(suitability);
 const checklist=details('Pre-ride checklist');const boxes=checks.map((t,i)=>{const l=el('label',null,'hrp-check'),b=el('input');b.type='checkbox';b.id='hrp-check-'+i;l.append(b,doc.createTextNode(t));checklist.append(l);return b});
 const report=details('Rider observations and alternatives');report.append(el('p','No live road-condition or facility verification is implied. Submit a dated observation for editorial review, including the road segment and evidence if you have permission to share it.'));
 const ra=el('div',null,'hrp-actions');const contact=el('a','Submit a rider report','hrp-link');contact.href='/contact#report-heading';const discover=el('a','Compare alternative rides','hrp-link');discover.href='/discover';ra.append(contact,discover);report.append(ra);
 const related=Array.from(main.querySelectorAll('a[href]')).filter(a=>{try{const u=new URL(a.href);return u.origin===location.origin&&/^\/rides\/[a-z0-9-]+(?:\.html)?\/?$/i.test(u.pathname)&&u.pathname!==location.pathname}catch{return false}});const seen=new Set();for(const a of related){if(seen.has(a.href))continue;seen.add(a.href);const l=el('a',a.textContent.trim()||'Related guide','hrp-link');l.href=a.href;ra.append(l);if(seen.size>=6)break}if(seen.size)report.append(el('p','Related guides linked by this destination page. Map each connecting leg separately; proximity and current access are not verified.'));
 const key='hiddenrides:ride-plan:v1:'+slug;
 function snapshot(){return {values:vals(),checks:boxes.map(b=>b.checked)}}
 button('Save plan on this device',()=>{try{localStorage.setItem(key,JSON.stringify(snapshot()));status.textContent='Saved in this browser only.'}catch{status.textContent='This browser could not save the plan. Use the download instead.'}});
 button('Restore saved plan',()=>{try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(!saved){status.textContent='No saved plan on this device.';return}for(const [k,i] of Object.entries(fields))if(typeof saved.values?.[k]==='string')i.value=saved.values[k];boxes.forEach((b,i)=>b.checked=!!saved.checks?.[i]);refresh();status.textContent='Saved plan restored.'}catch{status.textContent='Could not restore the saved plan.'}});
 button('Clear saved plan',()=>{try{localStorage.removeItem(key);status.textContent='Saved copy removed from this browser.'}catch{status.textContent='Unable to clear storage.'}});
 button('Download offline trip plan',()=>{refresh();if(!result){status.textContent='Enter a valid distance and budget before downloading.';return}const s=vals(),lines=[title,location.origin+location.pathname+location.search,'Starting point: '+s.origin,'Destination: '+dest,'Optional stop: '+s.stop,'Total distance: '+s.km+' km','Mileage: '+s.mileage+' km/l','Fuel price: ₹'+s.price+'/L','Riding days: '+s.days,output.textContent,'','Checklist:',...checks.map((t,i)=>(boxes[i].checked?'[x] ':'[ ] ')+t),'','Guide map: '+(map?.href||search(dest)),'Forecast: https://mausam.imd.gov.in/','Estimates only. Confirm actual access, route, fuel stops and weather. This is not offline navigation or a GPX track.'];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='hiddenrides-'+slug.replace(/[^a-z0-9-]/gi,'')+'-plan.txt';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Trip plan prepared for download.'});
 button('Download destination guide (text)',()=>{const lines=[title,location.origin+location.pathname+location.search,'',originalGuide.trim(),'','Source and map links:',...guideReferences,'','Saved from HiddenRides. Check current access and conditions before travelling.'];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='hiddenrides-'+slug.replace(/[^a-z0-9-]/gi,'')+'-guide.txt';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Destination guide prepared for download.'});
 section.append(status);
 const facts=main.querySelector('.facts');if(facts)facts.after(section);else main.append(section);refresh();
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',install,{once:true});else install();
})(typeof window==='undefined'?globalThis:window);
