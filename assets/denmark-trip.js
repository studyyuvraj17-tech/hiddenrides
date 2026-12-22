/* HiddenRides Denmark planner. Saved OSRM road geometry; ferry connector is illustrative only. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const duration = min => Math.floor(min/60)+'h '+String(min%60).padStart(2,'0')+'m';
  const money = n => new Intl.NumberFormat('en-DK',{style:'currency',currency:'DKK',maximumFractionDigits:0}).format(n);
  let data, current='coast', active=-1, map, roadGroup, markerGroup, fullBounds;
  const route = () => data.routes[current];
  const stages = () => route().days.map(k=>data.days[k]);
  const distance = () => Math.round(stages().reduce((sum, d)=>sum+d.km,0));
  const budgetFields=['bDays','bRiders','bKm','bBike','bStay','bFood','bFuel','bConsumption','bCrossing','bBuffer'];
  function calculate(){
    const value=id=>Math.max(0,Number($(id).value)||0);
    const days=Math.max(1,Math.min(60,value('bDays'))), riders=Math.max(1,Math.min(20,value('bRiders')));
    const litres=value('bKm')*value('bConsumption')/100;
    const rows=[['Motorcycle rental',days*riders*value('bBike')],['Accommodation',Math.max(0,days-1)*riders*value('bStay')],['Food',days*riders*value('bFood')],['Fuel ('+litres.toFixed(1)+' L/bike)',litres*riders*value('bFuel')],['Bridge and ferry allowance',riders*value('bCrossing')],['Parking, sights & contingency',riders*value('bBuffer')]];
    const total=rows.reduce((s,[,v])=>s+v,0);
    $('bTotal').textContent=money(total); $('bPer').textContent=money(total/riders)+' per rider / motorcycle';
    $('bTable').innerHTML=rows.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+money(v)+'</td></tr>').join('');
  }
  budgetFields.forEach(id=>$(id).addEventListener('input',calculate)); calculate();
  const pack={'Riding gear':['Approved helmet','Armoured jacket and trousers','Armoured gloves and riding boots','Waterproof over-layer'],'Weather & comfort':['Warm base layer','Waterproof gloves or covers','Earplugs and clear visor','Water bottle and sun protection'],'Bike & navigation':['Offline maps and phone mount','Power bank and charging cable','Puncture kit and tyre inflator','Chain care or appropriate toolkit'],'Documents & bookings':['Motorcycle licence and passport/ID','Registration, insurance and rental contract','Ferry booking and accommodation confirmations','Payment card, emergency contacts and first-aid kit']};
  let checked={}; try {checked=JSON.parse(localStorage.getItem('hiddenrides-denmark-pack')||'{}')||{};} catch {}
  function packProgress(){const items=[...$('pack').querySelectorAll('input')];const done=items.filter(i=>i.checked).length;$('packCount').textContent=done+' of '+items.length+' items packed';$('packBar').style.width=(100*done/items.length)+'%';}
  $('pack').innerHTML=Object.entries(pack).map(([g,items])=>'<div class="pack-group"><h3>'+esc(g)+'</h3>'+items.map(p=>'<label><input type="checkbox" data-name="'+esc(p)+'" '+(checked[p]?'checked':'')+'><span>'+esc(p)+'</span></label>').join('')+'</div>').join('');
  $('pack').addEventListener('change',e=>{if(e.target.matches('input')){checked[e.target.dataset.name]=e.target.checked;try{localStorage.setItem('hiddenrides-denmark-pack',JSON.stringify(checked))}catch{}packProgress();}});packProgress();
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function chooseMonth(i){
    $('months').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const info=i>=5&&i<=7?['Good touring window','Generally warmest months, with long daylight. Reserve accommodation and ferries early; be ready for rain and coastal gusts.']:i===4||i===8?['Good shoulder season','Quieter touring, but pack warmer waterproof layers and allow a weather buffer.']:i===3||i===9?['Weather-dependent','Cooler conditions and less daylight. Check the forecast, opening hours and road conditions before every ride.']:['Not recommended for casual touring','Cold, frost, possible snow and short daylight make motorcycle touring less predictable. Consider a warmer month; never ride on ice.'];
    $('monthDetail').innerHTML='<h3>'+months[i]+' · '+info[0]+'</h3><p>'+info[1]+'</p>';
  }
  $('months').innerHTML=months.map((m,i)=>'<button class="month" type="button" aria-pressed="false">'+m+'<span class="'+(i>=4&&i<=8?'good':i===3||i===9?'caution':'poor')+'"></span></button>').join('');
  $('months').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>chooseMonth(i));chooseMonth(5);
  function syncBudget(){ $('bDays').value=route().days.length;$('bKm').value=distance();$('bCrossing').value=route().bridge*125+(route().ferry?350:0);calculate();}
  function directions(names) {
    // Directions links are for replanning. The imported GPX is the saved road preview.
    const c=n=>data.places[n].c.join(',');
    const url=new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api','1');url.searchParams.set('origin',c(names[0]));url.searchParams.set('destination',c(names.at(-1)));
    if(names.length>2)url.searchParams.set('waypoints',names.slice(1,-1).map(c).join('|'));
    url.searchParams.set('travelmode','driving');return url.href;
  }
  function dayLinks(day){
    if(day.ferry)return '<a class="map-action" target="_blank" rel="noopener noreferrer" href="'+esc(directions(day.places.slice(0,2)))+'">Directions to ferry ↗</a> <a class="map-action" target="_blank" rel="noopener noreferrer" href="'+esc(directions(day.places.slice(2)))+'">Directions from Odden ↗</a>';
    return '<a class="map-action" target="_blank" rel="noopener noreferrer" href="'+esc(directions(day.places))+'">Open day in Google Maps ↗</a>';
  }
  function renderCards(){
    const ds=stages(),max=Math.max(...ds.map(d=>d.km));
    $('routeTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===current)));
    $('mapRouteName').textContent=route().name;$('mapRouteNote').textContent=route().note;
    $('stats').innerHTML='<div class="map-side-stat"><b>~'+distance()+' km</b><small>Road distance</small></div><div class="map-side-stat"><b>'+ds.length+' days</b><small>Riding itinerary</small></div><div class="map-side-stat"><b>'+route().bridge+' + '+(route().ferry?1:0)+'</b><small>Toll bridge + ferry</small></div>';
    $('itineraryIntro').textContent=ds.length+' days · '+(route().ferry?'~90 min ferry on the last day. ':'No ferry. ')+'Moving times exclude breaks and sightseeing.';
    $('days').innerHTML=ds.map((d,i)=>'<button class="daycard" type="button" data-day="'+i+'" aria-pressed="'+(active===i)+'"><b>Day '+(i+1)+' · '+esc(d.title)+'</b><strong>'+esc(d.places[0])+' → '+esc(d.stay)+'</strong><small>~'+Math.round(d.km)+' km · '+duration(d.minutes)+(d.ferry?' + ferry':'')+'</small></button>').join('');
    $('distanceBars').innerHTML=ds.map((d,i)=>'<button class="dist-row" data-day="'+i+'" aria-pressed="'+(active===i)+'" type="button"><span>Day '+(i+1)+'</span><span class="dist-track"><i style="width:'+Math.max(2,d.km/max*100)+'%"></i></span><strong>'+Math.round(d.km)+' km</strong></button>').join('');
    $('gpxDay').disabled=active<0;
    if(active<0){$('dayDetail').innerHTML='<h3>Choose a day</h3><p>Select a card or a map marker to see the road sequence, riding time, overnight stop and directions. The ferry is shown separately.</p>';$('routeDetail').innerHTML='<h4>Route overview</h4><p>All '+ds.length+' daily stages are visible. Choose a day to inspect the stops.</p>';return;}
    const d=ds[active];$('dayDetail').innerHTML='<h3>Day '+(active+1)+' · '+esc(d.title)+'</h3><p><b>'+Math.round(d.km)+' road km · '+duration(d.minutes)+' mapped moving time'+(d.ferry?' + ~90 min sailing':'')+'</b></p><p>'+esc(d.note)+'</p><p><b>Overnight/finish:</b> '+esc(d.stay)+'</p><ul class="stop-list">'+d.places.map(n=>'<li><button data-place="'+esc(n)+'">'+esc(n)+'</button></li>').join('')+'</ul><div class="download-actions">'+dayLinks(d)+'</div>';
    $('routeDetail').innerHTML='<h4>Day '+(active+1)+' · '+esc(d.stay)+'</h4><p>'+esc(d.note)+'</p>';
  }
  function stopPopup(name){return '<b>'+esc(name)+'</b><br><small>'+esc(data.places[name].note)+'</small>';}
  function focusPlace(name){$('routeDetail').innerHTML='<h4>'+esc(name)+'</h4><p>'+esc(data.places[name].note)+'</p>';if(map){map.setView(data.places[name].c,Math.max(map.getZoom(),10),{animate:false});L.popup().setLatLng(data.places[name].c).setContent(stopPopup(name)).openOn(map);}}
  function fit(bounds){if(map&&bounds&&bounds.isValid()){map.invalidateSize();map.fitBounds(bounds,{padding:[28,28],maxZoom:12,animate:false});}}
  function select(i,zoom=true){active=i;renderCards();drawMap(zoom);}
  function drawMap(zoom=true){
    if(!map)return;roadGroup.clearLayers();markerGroup.clearLayers();map.closePopup();
    const ds=stages();fullBounds=L.latLngBounds();const dayBounds=L.latLngBounds();
    function paint(d,i,selected){
      const color=selected?'#436500':'#94b800',opacity=active<0||selected?0.98:0.36,weight=selected?6:4;
      d.lines.forEach(line=>{fullBounds.extend(line);if(selected)dayBounds.extend(line);L.polyline(line,{color:'#fff',opacity:opacity*.9,weight:weight+3,interactive:false}).addTo(roadGroup);L.polyline(line,{color,weight,opacity,lineJoin:'round'}).addTo(roadGroup).on('click',()=>select(i));});
      if(d.ferry){fullBounds.extend(d.ferry);if(selected)dayBounds.extend(d.ferry);L.polyline(d.ferry,{color:'#247ba0',dashArray:'8 7',weight:4,opacity:active<0||selected?1:.35}).addTo(roadGroup).bindTooltip('Aarhus–Odden ferry · schematic crossing',{sticky:true}).on('click',()=>select(i));}
    }
    ds.forEach((d,i)=>{if(i!==active)paint(d,i,false);});if(active>=0)paint(ds[active],active,true);
    function marker(name,label,day,small=false,ferry=false){
      const icon=L.divIcon({className:'',html:'<span class="stop-number '+(small?'small ':day===active?'active ':'')+(ferry?'ferry':'')+'">'+esc(label)+'</span>',iconSize:small?[16,16]:[28,28],iconAnchor:small?[8,8]:[14,14]});
      const m=L.marker(data.places[name].c,{icon,title:name,alt:name,keyboard:true,zIndexOffset:day===active?100:small?-100:0}).addTo(markerGroup);
      m.bindTooltip(name,{direction:'top',offset:[0,-10],className:'stop-label',permanent:false});
      m.on('click',()=>{if(day>=0&&day!==active){select(day,false);}focusPlace(name);});return m;
    }
    if(active>=0){const d=ds[active];d.places.forEach((n,i)=>marker(n,i===0?'S':i===d.places.length-1?String(active+1):'',active,i>0&&i<d.places.length-1,n.includes('ferry terminal')));}
    else{
      const ends=new Map();ds.forEach((d,i)=>ends.set(d.stay,{day:i,label:String(i+1)}));const start=ds[0].places[0];
      if(ends.has(start))ends.set(start,{day:ends.get(start).day,label:'S/'+ds.length});else ends.set(start,{day:-1,label:'S'});
      ends.forEach((v,k)=>marker(k,v.label,v.day));
      // Ferry terminal pins are kept visible even in overview.
      if(route().ferry){marker('Aarhus ferry terminal','',ds.length-1,true,true);marker('Odden ferry terminal','',ds.length-1,true,true);}
    }
    if(zoom)fit(active<0?fullBounds:dayBounds);
  }
  function initMap(){
    if(!window.L||map||!data)return;$('interactiveMap').innerHTML='';
    map=L.map('interactiveMap',{scrollWheelZoom:false,zoomControl:true}).setView([56.2,10.25],7);
    const roads=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});
    const light=L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{subdomains:'abcd',maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'});
    light.addTo(map); L.control.layers({'Light map':light,'Road map':roads}).addTo(map); L.control.scale({imperial:false,position:'bottomright'}).addTo(map);
    roadGroup=L.layerGroup().addTo(map);markerGroup=L.layerGroup().addTo(map);drawMap(true);
    $('roadRouteStatus').textContent='Saved road geometry loaded · dates and ferry crossings are not live access information.';
    light.on('tileerror',()=>{$('roadRouteStatus').textContent='Base map tiles may be unavailable. Saved route lines and stops are still displayed; switch to Road map if needed.';});
    if('ResizeObserver' in window)new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('interactiveMap'));
  }
  function loadLeaflet(){
    if(window.L){initMap();return;}
    const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.integrity='sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';css.crossOrigin='';document.head.append(css);
    const js=document.createElement('script');js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';js.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';js.crossOrigin='';js.onload=initMap;js.onerror=()=>{$('interactiveMap').textContent='Map library could not load. The itinerary, directions and GPX downloads remain available.';$('roadRouteStatus').textContent='Map library unavailable; saved route data loaded.';};document.head.append(js);
  }
  function download(all){
    if(!data||(!all&&active<0))return;
    const ds=all?stages():[stages()[active]];
    const trks=ds.map(d=>'<trk><name>'+esc(d.title)+' (road only)</name>'+d.lines.map(line=>'<trkseg>'+line.map(([lat,lon])=>'<trkpt lat="'+lat+'" lon="'+lon+'"/>').join('')+'</trkseg>').join('')+'</trk>').join('');
    const gpx='<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="HiddenRides" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>'+esc(route().name)+'</name><desc>Road preview only; no ferry track. Verify access and navigation before riding. Data: OpenStreetMap contributors; OSRM.</desc></metadata>'+trks+'</gpx>';
    const url=URL.createObjectURL(new Blob([gpx],{type:'application/gpx+xml'}));const a=document.createElement('a');a.href=url;a.download='denmark-'+current+(all?'-full-road':'-day-'+(active+1))+'.gpx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('routeTabs').addEventListener('click',e=>{const b=e.target.closest('[data-route]');if(!data||!b||b.dataset.route===current)return;current=b.dataset.route;active=-1;syncBudget();renderCards();drawMap(true);});
  for(const id of ['days','distanceBars'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(data&&b)select(Number(b.dataset.day));});
  $('dayDetail').addEventListener('click',e=>{const b=e.target.closest('[data-place]');if(data&&b)focusPlace(b.dataset.place);});
  $('fitMap').onclick=()=>{if(data)select(-1);};
  const stage=$('mapStage');const exit=document.createElement('button');exit.className='map-action map-exit';exit.type='button';exit.textContent='Exit full screen';stage.append(exit);
  async function fullscreen(){if(document.fullscreenElement){await document.exitFullscreen();}else if(stage.classList.contains('is-fullscreen')){stage.classList.remove('is-fullscreen');document.body.style.overflow='';}else{try{await stage.requestFullscreen();}catch{stage.classList.add('is-fullscreen');document.body.style.overflow='hidden';}}if(map)setTimeout(()=>map.invalidateSize(),160);}
  $('fullMap').onclick=fullscreen;exit.onclick=fullscreen;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('is-fullscreen'))fullscreen();});document.addEventListener('fullscreenchange',()=>map&&map.invalidateSize());
  $('gpxAll').onclick=()=>download(true);$('gpxDay').onclick=()=>download(false);
  fetch('/assets/denmark-route-data.json').then(r=>{if(!r.ok)throw Error('Missing route data');return r.json();}).then(json=>{data=json;renderCards();loadLeaflet();}).catch(()=>{$('interactiveMap').textContent='Map data could not load. The static itinerary below is still available.';$('roadRouteStatus').textContent='Saved route data unavailable. Reload to retry.';for(const id of ['routeTabs','gpxAll','gpxDay','fitMap','fullMap']){const el=$(id);if(el.tagName==='BUTTON')el.disabled=true;else el.querySelectorAll('button').forEach(b=>b.disabled=true);}});
})();
