(() => {
  const root = document.querySelector('.event-map');
  if (!root || !window.L) return;
  const routes = JSON.parse(root.querySelector('script').textContent);
  const find = selector => root.querySelector(selector);
  const fallback = find('.em-fallback');
  const panel = find('.em-panel');
  panel.hidden = false;
  const map = L.map(find('.em-canvas'), {scrollWheelZoom:false, zoomSnap:0.25});
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const overlay = L.layerGroup().addTo(map);
  const list = find('.em-list');
  const tabs = find('.em-tabs');
  let bounds;
  function fit() {
    map.invalidateSize();
    map.fitBounds(bounds, {padding:[32,32], animate:false});
  }
  function display(index) {
    const [,title,note,points,independent] = routes[index];
    [...tabs.children].forEach((tab,i) => tab.setAttribute('aria-pressed',i===index));
    find('h3').textContent = title;
    find('.em-note').textContent = note;
    list.replaceChildren();
    overlay.clearLayers();
    const coords = points.map(([lat,lng]) => [lat,lng]);
    bounds = L.latLngBounds(coords);
    fit();
    if (!independent) {
      L.polyline(coords,{color:'#fff',weight:7,interactive:false}).addTo(overlay);
      L.polyline(coords,{color:'#637d00',weight:4,dashArray:'7 7',interactive:false}).addTo(overlay);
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
        map.setView(coords[n], Math.max(11,map.getZoom()), {animate:false});
        markers[n].openTooltip();
      }
    }
    points.forEach(([lat,lng,name,detail],i) => {
      const icon = L.divIcon({className:'em-pin',html:String(i+1),iconSize:[28,28]});
      const marker = L.marker([lat,lng],{icon,title:name}).addTo(overlay);
      marker.getElement().setAttribute('aria-label',name);
      marker.bindTooltip(name,{direction:'top',offset:[0,-12]});
      marker.on('click',()=>select(i,true));
      markers.push(marker);
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = '<b>'+(i+1)+'</b><span>'+name+'<small>'+detail+'</small></span>';
      button.onclick = () => select(i,true);
      list.append(button);
    });
    select(0,false);
  }
  routes.forEach(([label],i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = label;
    tab.onclick = () => display(i);
    tabs.append(tab);
  });
  tabs.hidden = routes.length === 1;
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
  display(0);
  fallback.hidden = true;
  if (window.ResizeObserver) new ResizeObserver(fit).observe(find('.em-canvas'));
})();