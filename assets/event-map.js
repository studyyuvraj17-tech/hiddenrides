(async () => {
  const root = document.querySelector('.event-map');
  if (!root || !window.L) return;
  // A missing track must never become straight lines between stops.
  let routes = [];
  if (root.dataset.file) try {
    const response = await fetch(root.dataset.file);
    if (!response.ok) throw Error('Route file unavailable');
    const data = await response.json();
    if (Array.isArray(data)) routes = data;

  } catch { routes = []; }
  const find = selector => root.querySelector(selector);
  const fallback = find('.em-fallback');
  const panel = find('.em-panel');
  panel.hidden = !routes.length;
  const map = L.map(find('.em-canvas'), {scrollWheelZoom:false, zoomSnap:0.25});
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const overlay = L.layerGroup().addTo(map);
  const list = find('.em-list');
  const tabs = find('.em-tabs');
  let bounds;
  function fit() {
    if (!bounds || panel.hidden) return;
    map.invalidateSize();
    map.fitBounds(bounds, {padding:[32,32], animate:false,maxZoom:16});
  }
  function display(index) {
    const [,title,note,points,track] = routes[index];
    [...tabs.children].forEach((tab,i) => tab.setAttribute('aria-pressed',i===index));
    find('h3').textContent = title;
    find('.em-note').textContent = note;
    list.replaceChildren();
    overlay.clearLayers();
    const coords = points.map(([lat,lng]) => [lat,lng]);
    bounds = L.latLngBounds(coords).extend(L.latLngBounds(track.length ? track : coords));
    fit();
    if (track.length) {
      L.polyline(track,{color:'#fff',weight:7,interactive:false}).addTo(overlay);
      L.polyline(track,{color:'#587600',weight:4,smoothFactor:0.2,interactive:false}).addTo(overlay);
    }
    const markers = [];
    function select(n,zoom) {
      markers.forEach((marker,i) => {
        marker.getElement().classList.toggle('active',i===n);
        marker.setZIndexOffset(i===n ? 500 : 0);
        list.children[i].setAttribute('aria-pressed',i===n);
      });
      const link = find('.em-link');
      link.textContent = 'Open ' + points[n][2] + ' in Google Maps ↗';
      link.href = 'https://www.google.com/maps/search/?api=1&query=' + coords[n].join(',');
      if (zoom) {
        map.setView(coords[n], Math.max(14,map.getZoom()), {animate:false});
        markers[n].openTooltip();
      }
    }
    points.forEach(([lat,lng,name,detail],i) => {
      const icon = L.divIcon({className:'em-pin',html:String(i+1),iconSize:[28,28]});
      const marker = L.marker([lat,lng],{icon,title:name}).addTo(overlay);
      marker.getElement().setAttribute('aria-label',name);
      const tooltip=document.createElement('span'); tooltip.textContent=name;
      marker.bindTooltip(tooltip,{direction:'top',offset:[0,-12]});
      marker.on('click',()=>select(i,true));
      markers.push(marker);
      const button = document.createElement('button');
      button.type = 'button';
      const number=document.createElement('b'); number.textContent=String(i+1);
      const label=document.createElement('span'); label.textContent=name;
      const sub=document.createElement('small'); sub.textContent=detail; label.append(sub); button.append(number,label);
      button.onclick = () => {
        select(i,true);
        if (matchMedia('(max-width:800px)').matches) find('.em-canvas').scrollIntoView({block:'center'});
      };
      list.append(button);
    });
    select(0,false);
  }
  function refreshTabs() {
  tabs.replaceChildren();
  routes.forEach(([label],i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = label;
    tab.onclick = () => display(i);
    tabs.append(tab);
  });
  tabs.hidden = routes.length < 2;
  }
  refreshTabs();
  const importer = find('.em-import');
  const builtIn = routes.length;
  if (importer) {
    importer.hidden = false;
    const input = importer.querySelector('input');
    const status = importer.querySelector('p');
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      input.disabled = true;
      try {
        if (file.size > 10 * 1024 * 1024) throw Error('Choose a GPX smaller than 10 MB.');
        const xml = await file.text();
        if (/<!DOCTYPE/i.test(xml)) throw Error();
        const doc = new DOMParser().parseFromString(xml,'application/xml');
        if (doc.documentElement.localName !== 'gpx' || doc.querySelector('parsererror')) throw Error();
        const segments = [];
        let km = 0;
        for (const segment of doc.getElementsByTagNameNS('*','trkseg')) {
          const line = [];
          for (const point of segment.getElementsByTagNameNS('*','trkpt')) {
            const lat = parseFloat(point.getAttribute('lat'));
            const lon = parseFloat(point.getAttribute('lon'));
            if (!(Math.abs(lat)<=90 && Math.abs(lon)<=180)) throw Error();
            const xy = [lat,lon];
            if (line.length) km += map.distance(line[line.length-1],xy)/1000;
            line.push(xy);
          }
          if (line.length>1) segments.push(line);
        }
        if (!segments.length || !km) throw Error();
        const end = segments[segments.length-1];
        const pins = [[...segments[0][0],'Start','First track point'],[...end[end.length-1],'Finish','Last track point']];
        routes[builtIn] = ['My GPX','My GPX · '+km.toFixed(1)+' km','Your file · Verify the edition with the organiser.',pins,segments];
        panel.hidden = false;
        refreshTabs();
        display(builtIn);
        status.textContent = 'Loaded '+file.name;
      } catch (error) {
        status.textContent = (error.message || 'Choose a GPX with recorded track points, not just waypoints.')+' Map unchanged.';
      } finally {
        input.disabled = false;
        input.value = '';
      }
    };
  }
  find('.em-fit').onclick = () => { overlay.eachLayer(layer=>layer.closeTooltip?.()); fit(); };
  const expand = find('.em-expand');
  function toggle() {
    const full = root.classList.toggle('expanded');
    expand.textContent = full ? 'Exit full screen' : 'Full screen';
    expand.setAttribute('aria-pressed',full);
    root.scrollTop = 0;
    fit();
    if (!full) root.scrollIntoView({block:'start'});
  }
  expand.onclick = toggle;
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('expanded')) toggle();
  });
  tiles.on('tileerror',()=>{fallback.hidden=false;});
  if (routes.length) { display(0); fallback.hidden = true; }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(find('.em-canvas'));
})();
