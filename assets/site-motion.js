/* HiddenRides shared motion layer. No dependencies, no routing or calculator changes. */
(()=>{
"use strict";
if(window.__hrSiteMotion)return;
const path=location.pathname.replace(/\/+$/,"").replace(/\.html$/i,"");
if(path===""||path==="/index"||path==="/how-to-plan-a-road-trip")return;
window.__hrSiteMotion=true;
const init=()=>{
 const root=document.documentElement,body=document.body,main=document.querySelector("main")||document.querySelector("#app");
 if(!body||!main)return;
 const key="hiddenrides-planner-reduce-motion",pref=matchMedia("(prefers-reduced-motion: reduce)"),pointer=matchMedia("(hover:hover) and (pointer:fine)");
 const quiet=/^\/(?:privacy|terms|disclaimer|contact|about)$/.test(path);
 const mapPage=path==="/ride-map";
 let off=false;try{off=localStorage.getItem(key)==="1"}catch{}
 const enabled=()=>!off&&!pref.matches;
 const style=document.createElement("style");style.id="hr-shared-motion-style";
 style.textContent=
".hr-motion-site{--hr-sm-ease:cubic-bezier(.2,.75,.22,1);--hr-sm-lime:#b7df00}"+
".hr-sm-progress{position:fixed;top:0;left:0;width:100%;height:3px;background:#b7df00;transform:scaleX(0);transform-origin:left;pointer-events:none;z-index:11000}"+
".hr-sm-toggle-wrap{display:flex;justify-content:flex-end;align-items:center;padding:8px 0;flex:0 0 100%;width:100%;box-sizing:border-box}"+
".hr-sm-toggle{display:inline-flex;align-items:center;gap:7px;border:1px solid #9ba28f;border-radius:999px;min-height:44px;padding:7px 12px;background:#f7f7f5;color:#111315;font:650 12px/1.3 system-ui,sans-serif;cursor:pointer}"+
".hr-sm-toggle svg{width:15px;height:15px;flex-shrink:0}.hr-sm-toggle:disabled{opacity:.75;cursor:default}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-card{transition:border-color .28s,box-shadow .28s,transform .28s var(--hr-sm-ease)}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-photo{transition:transform .65s var(--hr-sm-ease)}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-button{transition:background-color .24s,border-color .24s,box-shadow .24s,transform .24s var(--hr-sm-ease)}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-button:active{transform:scale(.97)}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-field:focus-visible{outline:2px solid #91ad00;outline-offset:2px;box-shadow:0 0 0 4px #b7df0027}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-heading{transition:color .25s}"+
".hr-sm-accent{position:relative}.hr-motion-site:not(.hr-sm-off) .hr-sm-accent.hr-sm-accent-in:after{content:'';position:absolute;left:0;bottom:0;width:42px;height:2px;background:#b7df00;border-radius:5px;pointer-events:none;transform-origin:left;animation:hr-sm-line .5s .16s var(--hr-sm-ease) backwards}"+
"@keyframes hr-sm-line{from{transform:scaleX(0);opacity:.3}to{transform:scaleX(1);opacity:1}}"+
".hr-sm-cta{position:relative}.hr-motion-site:not(.hr-sm-off) .hr-sm-cta:hover:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(105deg,transparent 15%,#ffffff45 48%,transparent 75%);background-size:250% 100%;pointer-events:none;animation:hr-sm-shine .7s ease-out both}"+
"@keyframes hr-sm-shine{from{background-position:130% 0;opacity:0}25%{opacity:1}to{background-position:-100% 0;opacity:0}}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-photo-frame{isolation:isolate}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-photo-frame.hr-sm-exploring .hr-sm-photo{transform:translate3d(var(--hr-sm-x,0px),var(--hr-sm-y,0px),0) scale(1.06)}"+
".hr-motion-site:not(.hr-sm-off) .hr-sm-menu{animation:hr-sm-menu .25s var(--hr-sm-ease) backwards}"+
"@keyframes hr-sm-menu{from{opacity:.35;translate:0 -6px}to{opacity:1;translate:0 0}}"+
"@media(hover:hover) and (pointer:fine){.hr-motion-site:not(.hr-sm-off) .hr-sm-card:hover{transform:translateY(-4px);box-shadow:0 10px 25px #11131512;border-color:#aebc81}.hr-motion-site:not(.hr-sm-off) .hr-sm-button:hover{box-shadow:0 4px 12px #11131516}.hr-motion-site:not(.hr-sm-off) .hr-sm-photo-frame:hover .hr-sm-photo{transform:scale(1.045)}}"+
".hr-sm-off .hr-sm-progress{display:none}.hr-sm-off .hr-sm-card,.hr-sm-off .hr-sm-photo,.hr-sm-off .hr-sm-button,.hr-sm-off .hr-sm-menu{animation:none!important;transition:none!important}.hr-sm-off{scroll-behavior:auto!important}"+
"@media(prefers-reduced-motion:reduce){.hr-sm-progress{display:none}.hr-motion-site .hr-sm-card,.hr-motion-site .hr-sm-photo,.hr-motion-site .hr-sm-button,.hr-motion-site .hr-sm-menu{animation:none!important;transition:none!important}.hr-motion-site{scroll-behavior:auto!important}}"+
"@media print{.hr-sm-progress,.hr-sm-toggle-wrap{display:none!important}.hr-motion-site .hr-sm-card,.hr-motion-site .hr-sm-photo,.hr-motion-site .hr-sm-button{transform:none!important;animation:none!important;transition:none!important}}";
 document.head.append(style);root.classList.add("hr-motion-site");
 const bar=document.createElement("div");bar.className="hr-sm-progress";bar.setAttribute("aria-hidden","true");body.prepend(bar);
 const toggleWrap=document.createElement("div");toggleWrap.className="hr-sm-toggle-wrap";
 const toggle=document.createElement("button");toggle.type="button";toggle.className="hr-sm-toggle";toggle.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg><span>Reduce motion</span>';toggleWrap.append(toggle);
 const attachToggle=()=>{const footer=document.querySelector("footer");if(footer&&!footer.contains(toggleWrap)){const brand=footer.querySelector(".site-footer-brand"),bottom=footer.querySelector(".site-footer-bottom");if(brand)brand.append(toggleWrap);else if(bottom&&bottom.parentElement===footer)footer.insertBefore(toggleWrap,bottom);else footer.append(toggleWrap);}else if(!footer&&!toggleWrap.isConnected)main.after(toggleWrap);};attachToggle();
 const running=new Map(),seen=new WeakSet(),registered=new WeakSet(),photos=new WeakSet(),buttonSeen=new WeakSet(),summarySeen=new WeakSet();
 const excluded=el=>!!el.closest(".leaflet-container,.map-stage,.map-panel,.map-layout,#map,#interactiveMap,[role=map],.maplibregl-map,.mapboxgl-map,.leaflet-control,.leaflet-pane,[role=dialog],dialog,[aria-live],.hr-sm-toggle-wrap,footer");
 const isVisible=el=>el.isConnected&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=="hidden";
 function animate(el,frames,options,allowFocused=false){
  if(!enabled()||!el?.animate||!isVisible(el)||(!allowFocused&&el.contains(document.activeElement)))return;
  const prior=running.get(el);if(prior)prior.cancel();
  const a=el.animate(frames,{easing:"cubic-bezier(.2,.75,.22,1)",...options});
  running.set(el,a);a.onfinish=a.oncancel=()=>{if(running.get(el)===a)running.delete(el);};
 }
 const enter=(el,delay=0,large=false)=>{if(!enabled())return;if(el.classList.contains("hr-sm-accent")){el.classList.add("hr-sm-accent-in");setTimeout(()=>el.classList.remove("hr-sm-accent-in"),850);}if(el.classList.contains("hr-sm-photo"))animate(el,[{opacity:.75,clipPath:"inset(0 0 9% 0)"},{opacity:1,clipPath:"inset(0 0 0 0)"}],{duration:650,delay,fill:"backwards"});else animate(el,[{opacity:large?.6:.72,translate:"0 "+(large?16:9)+"px"},{opacity:1,translate:"0 0"}],{duration:large?620:460,delay,fill:"backwards"});};
 function resetPhotos(){document.querySelectorAll(".hr-sm-exploring").forEach(el=>{el.classList.remove("hr-sm-exploring");el.style.removeProperty("--hr-sm-x");el.style.removeProperty("--hr-sm-y");});}
 function apply(){
  root.classList.toggle("hr-sm-off",!enabled());toggle.setAttribute("aria-pressed",String(!enabled()));toggle.querySelector("span").textContent=pref.matches?"Device motion reduced":off?"Enable motion":"Reduce motion";toggle.disabled=pref.matches;
  if(!enabled()){running.forEach(a=>a.cancel());running.clear();resetPhotos();}
 }
 toggle.addEventListener("click",()=>{off=!off;try{localStorage.setItem(key,off?"1":"0")}catch{}apply();});
 if(pref.addEventListener)pref.addEventListener("change",apply);else if(pref.addListener)pref.addListener(apply);
 window.addEventListener("storage",e=>{if(e.key===key){off=e.newValue==="1";apply();}});apply();
 let scrollFrame=0;
 function onScroll(){scrollFrame=0;const max=Math.max(0,root.scrollHeight-innerHeight);bar.style.transform="scaleX("+(max?Math.max(0,Math.min(1,scrollY/max)):0)+")";}
 function queueScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(onScroll);}
 addEventListener("scroll",queueScroll,{passive:true});addEventListener("resize",queueScroll,{passive:true});queueScroll();
 if("ResizeObserver" in window)new ResizeObserver(queueScroll).observe(main);
 const observer="IntersectionObserver" in window?new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{if(!isIntersecting||seen.has(target))return;seen.add(target);observer.unobserve(target);enter(target,Number(target.dataset.hrSmDelay)||0,target.matches("h1,h2"));});
 },{threshold:.08}):null;
 const watch=(el,index=0)=>{if(registered.has(el)||excluded(el))return;registered.add(el);el.dataset.hrSmDelay=String(Math.min(index%4*40,120));if(observer)observer.observe(el);else if(isVisible(el))enter(el,Number(el.dataset.hrSmDelay),el.matches("h1,h2"));};
 const cards=".card,.ride,.destination-card,.experience-card,.route-card,.trip-card,.fact,.quickfact,.blr-stat,.stat,.day-card,.day-item,.event-card,.step,.point";
 function bindPhoto(img){
  if(photos.has(img)||excluded(img))return;photos.add(img);
  const frame=img.parentElement;if(!frame||!frame.matches(".visual,.photo,.hero-photo,.trip-photo-frame,.hr-trip-photo-frame,.ride-photo,.destination-photo,.blr-photo,.gallery-image,figure"))return;
  // Only zoom photos whose existing parent already clips them; never alter its layout.
  const computed=getComputedStyle(frame);if(!/hidden|clip/.test(computed.overflow+" "+computed.overflowX+" "+computed.overflowY))return;
  frame.classList.add("hr-sm-photo-frame");img.classList.add("hr-sm-photo");let frameId=0,point=null;
  frame.addEventListener("pointermove",e=>{if(!enabled()||!pointer.matches||e.pointerType!=="mouse")return;point=e;frame.classList.add("hr-sm-exploring");if(frameId)return;frameId=requestAnimationFrame(()=>{frameId=0;if(!point||!enabled())return;const r=frame.getBoundingClientRect();if(!r.width||!r.height)return;const x=Math.max(-1,Math.min(1,(point.clientX-r.left)/r.width*2-1)),y=Math.max(-1,Math.min(1,(point.clientY-r.top)/r.height*2-1));frame.style.setProperty("--hr-sm-x",(-x*5).toFixed(1)+"px");frame.style.setProperty("--hr-sm-y",(-y*4).toFixed(1)+"px");});},{passive:true});
  const reset=()=>{if(frameId)cancelAnimationFrame(frameId);frameId=0;point=null;frame.classList.remove("hr-sm-exploring");frame.style.removeProperty("--hr-sm-x");frame.style.removeProperty("--hr-sm-y");};frame.addEventListener("pointerleave",reset);frame.addEventListener("pointercancel",reset);
  watch(img);
 }
 function scan(){
  attachToggle();
  main.querySelectorAll("h1,h2").forEach((el,i)=>{if(excluded(el))return;el.classList.add("hr-sm-heading");if(!quiet&&el.tagName==="H2"&&getComputedStyle(el).position==="static"&&["none","normal"].includes(getComputedStyle(el,"::after").content))el.classList.add("hr-sm-accent");if(!quiet||el.tagName==="H1")watch(el,i);});
  if(!quiet){
   main.querySelectorAll(cards).forEach((el,i)=>{
    if(excluded(el)||el.querySelector("input,select,textarea,button,iframe,canvas,.leaflet-container,dialog,[role=dialog]"))return;
    // Avoid nested animated cards and layout-affecting map containers.
    if(el.parentElement?.closest(cards))return;
    if(!mapPage)el.classList.add("hr-sm-card");watch(el,i);
   });
   if(!mapPage)main.querySelectorAll("img").forEach(bindPhoto);
   main.querySelectorAll("details").forEach(el=>{if(summarySeen.has(el)||excluded(el))return;summarySeen.add(el);el.addEventListener("toggle",()=>{if(!el.open)return;const child=[...el.children].find(x=>x.tagName!=="SUMMARY"&&x.matches("p,ul,div")&&!x.querySelector("input,select,button,textarea,iframe,canvas,.leaflet-container"));if(child)enter(child);});});
  }
  document.querySelectorAll("main button,main .btn,main .cta,header button,header .find-ride-button").forEach(el=>{if(buttonSeen.has(el)||excluded(el))return;buttonSeen.add(el);el.classList.add("hr-sm-button");if(el.matches(".primary,.cta,.find-ride-button")&&getComputedStyle(el).position==="static"&&["none","normal"].includes(getComputedStyle(el,"::after").content))el.classList.add("hr-sm-cta");});
  main.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]),select,textarea").forEach(el=>{if(!excluded(el))el.classList.add("hr-sm-field");});
 }
 scan();
 // Dynamic filtered lists and guide widgets may insert new cards. Batch scans, do not alter their state.
 let scanTimer=0;
 if("MutationObserver" in window)new MutationObserver(records=>{if(!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!excluded(n))))return;clearTimeout(scanTimer);scanTimer=setTimeout(scan,120);}).observe(body,{childList:true,subtree:true});
 document.addEventListener("click",e=>{
  if(!enabled())return;
  const el=e.target.closest?.(".hr-sm-button,main .filter,main [data-filter],main [data-atlas-quick],main .route-tab,main .tab");
  if(!el||excluded(el)||el.disabled)return;
  // A short, non-blocking feedback pulse; never intercept a click.
  animate(el,[{scale:.97},{scale:1.025,offset:.6},{scale:1}],{duration:260},true);
 });
 document.addEventListener("change",e=>{
  const el=e.target;if(!enabled()||!el.matches?.("input[type=checkbox],input[type=radio]")||excluded(el)||!el.checked)return;
  animate(el,[{scale:.86},{scale:1.13,offset:.55},{scale:1}],{duration:290},true);
 });
 document.addEventListener("click",e=>{if(!enabled())return;const toggle=e.target.closest?.(".nav-dropdown-toggle,.mobile-menu-toggle");if(!toggle)return;requestAnimationFrame(()=>{if(toggle.getAttribute("aria-expanded")!=="true")return;const menu=document.getElementById(toggle.getAttribute("aria-controls"));if(!menu)return;menu.classList.add("hr-sm-menu");setTimeout(()=>menu.classList.remove("hr-sm-menu"),300);});});
 // Update feedback on existing live results without changing numerical text or ARIA.
 if(!quiet&&"MutationObserver" in window){
  const results=[...main.querySelectorAll("#count,#total,#fuel-cost,#group-cost,#per-person,#plan-total,#totalCost,#totalBudget,#estimatedCost,.budget-total,.total-cost")].filter(x=>!excluded(x)&&x.children.length===0);
  results.forEach(el=>{let old=el.textContent;new MutationObserver(()=>{if(el.textContent===old)return;old=el.textContent;animate(el,[{opacity:.7,translate:"0 3px"},{opacity:1,translate:"0 0"}],{duration:300});}).observe(el,{childList:true,characterData:true,subtree:true});});
 }
 addEventListener("beforeprint",()=>{running.forEach(a=>a.cancel());running.clear();});
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
/* Shared navigation is independent of page-specific footer, motion and layout code. */
(() => {
  if (window.__hiddenRidesSiteMenu || document.querySelector('script[data-hr-site-menu]')) return;
  const script = document.createElement('script');
  script.src = '/assets/site-menu.js?v=5';
  script.dataset.hrSiteMenu = 'true';
  document.head.append(script);
})();
