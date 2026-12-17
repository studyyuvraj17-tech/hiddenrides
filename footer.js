(() => {
  const installFooter = () => {
    if (!document.querySelector('link[data-universal-footer-css]')) {
      const stylesheet = document.createElement("link");
      stylesheet.rel = "stylesheet";
      stylesheet.href = "/footer.css";
      stylesheet.dataset.universalFooterCss = "true";
      document.head.appendChild(stylesheet);
    }
    const current = document.querySelector("body > footer, main + footer, footer");
    if (!current || current.dataset.universalFooter === "true") return;
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.dataset.universalFooter = "true";
    footer.setAttribute("aria-label", "HiddenRides footer");
    footer.innerHTML = `
      <div class="site-footer-brand">
        <a class="site-footer-logo" href="/" aria-label="HiddenRides home">
          <img src="/assets/favicon.svg" alt="" width="52" height="52">
          <span>HIDDEN<strong>RIDES</strong></span>
        </a>
        <p>Discover roads worth getting lost on. Find the places, people and journeys that make every ride memorable.</p>
      </div>
      <div class="site-footer-links">
        <nav class="site-footer-column" aria-label="Explore">
          <h2>Explore</h2>
          <a href="/">Home</a>
          <a href="/discover">Find a ride</a>
          <a href="/events">Events</a>
          <a href="/motorcycle-rides-near-me">Rides near me</a>
        </nav>
        <nav class="site-footer-column" aria-label="HiddenRides">
          <h2>HiddenRides</h2>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms</a>
        </nav>
      </div>
      <div class="site-footer-bottom">
        <p>© 2026 HiddenRides. All rights reserved.</p>
        <p>Event details can change. Confirm with organisers before travelling.</p>
      </div>`;
    current.replaceWith(footer);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installFooter, { once: true });
  else installFooter();
})();
/* Destination-specific planning enhancement; no field verification implied. */
(()=>{const groups={"delhi-ncr":{"damdama-lake":"Confirm boating and lakeside access before choosing the lake as your main stop.","sultanpur":"Check sanctuary opening and birding season before departure.","sohna":"Confirm access to the intended hot spring or hill viewpoint.","neemrana":"Confirm fort visitor admission separately from hotel reservations.","asola-bhatti":"Check sanctuary entry rules and use only authorised trails.","damdama-sohna-loop":"Map both stops and the connecting public road before committing to a loop.","deva":"Identify the exact destination pin before leaving; the name alone is ambiguous.","morni-hills":"Allow extra time for hill roads and avoid unverified shortcuts.","surajkund":"Check event-related closures and parking before visiting.","murthal":"Choose a food stop with legal parking rather than stopping on the highway shoulder.","garhmukteshwar":"Check riverfront access and festival traffic.","kuchesar":"Confirm day-visitor access to the intended heritage property.","okhla-bird-sanctuary":"Check sanctuary gate and opening arrangements.","manesar":"Select a public-road turnaround rather than entering industrial or private property."},"mumbai":{"lonavala":"Choose a specific viewpoint and check monsoon closures.","matheran":"Plan the vehicle-free portion separately from motorcycle parking.","karnala":"Check sanctuary entry and allow walking time for the fort.","alibaug":"Verify ferry motorcycle carriage or plan an all-road alternative.","murud-janjira":"Allow separate time for fort boat access and check sea conditions.","malsej-ghat":"Avoid exposed viewpoints during heavy rain or poor visibility.","bhimashankar":"Check temple traffic and forest access before choosing the approach.","rajmachi":"Separate the fort trek from the ride; do not assume tracks are motorcycle routes."},"pune":{"mulshi":"Choose a permitted reservoir viewpoint rather than a private lakeside track.","tamhini":"Check monsoon road closures and avoid stopping near unstable slopes.","lavasa":"Confirm current public access before riding toward managed property.","sinhagad":"Allow time for fort parking and the walking portion.","panshet":"Check reservoir access and water activity arrangements separately.","rajgad":"Treat the fort climb as a separate trek with its own daylight budget.","bhor-ghat":"Check motorcycle restrictions on the chosen highway and use legal alternatives.","lonavala-pune":"Choose a legal motorcycle route rather than assuming expressway access."},"bengaluru":{"nandi-hills":"Check hill entry and parking arrangements before an early start.","skandagiri":"Confirm trekking permission and timing before planning the ride.","savandurga":"Budget separate walking time and check trekking access.","manchanabele":"Check reservoir restrictions and avoid entering the water.","yg-gudda-dam":"Confirm public road access to the intended dam viewpoint.","ramanagara":"Choose a permitted rock or heritage stop; check climbing access separately.","hesaraghatta":"Keep to public roads and avoid riding on grassland.","devanahalli":"Plan fort walking time separately from parking.","mekedatu-sangama":"Check river crossing and local transport arrangements; avoid unsafe water access.","chikballapur":"Select a specific attraction before estimating the journey.","shivagange":"Allow separate time for the hill climb and temple visit.","channapatna":"Arrange a craft workshop visit rather than assuming production areas admit visitors.","chunchi-falls":"Check seasonal flow and avoid slippery rock near the falls.","anthargange":"Confirm cave or trekking access and carry suitable walking footwear.","makalidurga":"Check trekking permits before departure.","avani":"Allow time for the hill and temple walking portions.","kotilingeshwara":"Confirm temple timings and visitor parking.","thottikallu":"Check rainfall and safe access before visiting the seasonal waterfall.","kokkare-bellur":"Observe nesting birds without disturbing village residents.","shivanasamudra":"Choose a specific permitted waterfall viewpoint and map it separately.","talakadu":"Check temple access and river conditions.","mysuru":"Select a limited set of attractions to avoid an overlong return.","lepakshi":"Allow time for temple architecture and verify opening hours.","wayanad":"Plan an overnight option and check forest-road restrictions.","coorg":"Choose a specific town or estate with confirmed visitor access.","ooty":"Check hill-road restrictions and plan an overnight option."},"hyderabad":{"ananthagiri-hills":"Check forest access and choose a permitted viewpoint.","bhongir-fort":"Budget separate time for the fort climb.","osman-sagar":"Confirm public reservoir access before leaving.","rachakonda-fort":"Verify legal parking and the walking approach.","singur-dam":"Check dam access and do not enter operational areas.","medak-fort":"Choose fort or town heritage stops according to available daylight.","ramoji-film-city":"Confirm admission and allow a full visit rather than a roadside stop.","nalgonda":"Choose a specific heritage destination before calculating distance.","chityal-hills":"Confirm the exact public viewpoint and avoid private tracks.","narsapur-forests":"Use public roads and check forest entry restrictions."},"kolkata":{"prinsep-ghat":"Choose legal parking and explore the riverfront on foot.","victoria-memorial":"Check museum and garden admission separately.","howrah-bridge":"Treat the bridge as a crossing, not a photography stopping point.","eco-park":"Check gate location and opening hours.","raichak":"Confirm public riverfront access rather than assuming resort access.","diamond-harbour":"Check riverfront conditions and safe parking.","taki":"Confirm riverfront access and respect border-area restrictions.","deulti":"Choose a specific heritage stop and confirm visitor access.","chandannagar":"Allow walking time along the heritage riverfront.","bakkhali":"Check coastal weather and consider an overnight return plan.","kolaghat":"Select a legal roadside rest stop away from bridge traffic."},"ahmedabad":{"adalaj-stepwell":"Allow time for the monument visit and confirm entry arrangements.","thol-lake":"Check sanctuary status and seasonal bird activity.","nal-sarovar":"Confirm sanctuary opening and authorised boat arrangements.","zanzari-waterfall":"Check seasonal flow and avoid slippery rocks and unsafe water.","lothal":"Confirm archaeological site and museum access separately.","modhera-sun-temple":"Allow time for the temple complex rather than treating it as a quick stop.","polo-forest":"Check forest access and budget daylight for the return.","gandhinagar-loop":"Choose actual waypoints and map the loop before departure."},"chandigarh":{"sukhna-lake":"Park legally and explore the promenade on foot.","morni-hills-chandigarh":"Allow for hill-road travel time and confirm viewpoint access.","pinjore-gardens":"Check garden opening and plan walking time.","nada-sahib":"Confirm religious-site visitor arrangements and parking.","siswan-dam":"Check forest and reservoir access before departure.","timber-trail":"Confirm cable-car or property access separately from the ride.","kasauli":"Check parking and pedestrian-only areas.","barog":"Choose a public viewpoint and avoid railway tracks."},"chennai":{"marina-beach":"Use designated parking and explore the beach on foot.","east-coast-road":"Select a turnaround and legal stops before leaving.","mahabalipuram":"Budget time for separate monument visits and confirm ticketing.","muttukadu":"Check boating operations and avoid stopping on bridge approaches.","dakshina-chitra":"Check museum opening and craft demonstration schedules.","pulicat-lake":"Check sanctuary access and seasonal bird activity.","kanchipuram":"Choose a limited temple itinerary and confirm individual timings.","vedanthangal":"Confirm sanctuary opening before making the longer journey."}};function install(){const match=location.pathname.match(/^\/rides\/([^/]+?)(?:\.html)?\/?$/);const slug=match?match[1]:new URLSearchParams(location.search).get('place');if(!slug)return;const city=Object.keys(groups).find(c=>Object.prototype.hasOwnProperty.call(groups[c],slug));if(!city)return;const main=document.querySelector('main#app');if(!main||!main.querySelector('h1')||document.getElementById('hr-destination-plan'))return;const section=document.createElement('section');section.id='hr-destination-plan';section.className='content';section.style.display='block';const box=document.createElement('div');box.className='box';const h=document.createElement('h2');h.textContent='Plan this outing';const p=document.createElement('p');p.textContent=groups[city][slug];const link=document.createElement('a');link.href='/'+city+'#ride-planner';link.textContent='Calculate fuel cost and total outing duration';box.append(h,p,link);section.append(box);main.append(section)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install()})();

/* Load the optional planner on ride guides only; leave all other pages unchanged. */
(function(){
  if(!/^\/rides\/[a-z0-9-]+(?:\.html)?\/?$/i.test(location.pathname)&&!/^\/ride(?:\.html)?\/?$/.test(location.pathname))return;
  if(document.querySelector('script[data-hr-ride-dashboard]'))return;
  const s=document.createElement('script');
  s.src='/assets/ride-dashboard.js?v=20261213';
  s.dataset.hrRideDashboard='true';
  s.defer=true;
  document.head.appendChild(s);
})();

/* Shared motion is optional and does not block footer or destination tools. */
(()=>{if(document.querySelector('script[src*="/assets/site-motion.js"]'))return;const s=document.createElement("script");s.src="/assets/site-motion.js?v=1";s.defer=true;document.head.append(s)})();

/* Shared navigation is independent of page-specific footer, motion and layout code. */
(() => {
  if (window.__hiddenRidesSiteMenu || document.querySelector('script[data-hr-site-menu]')) return;
  const script = document.createElement('script');
  script.src = '/assets/site-menu.js?v=1';
  script.dataset.hrSiteMenu = 'true';
  document.head.append(script);
})();
