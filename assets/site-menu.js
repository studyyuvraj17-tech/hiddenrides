/* Shared disclosure navigation for HiddenRides, independent of maps and motion. */
(() => {
  if (window.__hiddenRidesSiteMenu) return;
  window.__hiddenRidesSiteMenu = true;

  function renderFooter() {
    const current = document.querySelector('body > footer, main + footer, footer');
    if (!current || current.dataset.hrBrandFooter === 'true') return;
    // Canonical shared footer, including all primary and legal destinations.
    if (!document.querySelector('link[data-hr-brand-footer]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/assets/ride-footer.css';
      css.dataset.hrBrandFooter = 'true';
      document.head.append(css);
    }
    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.dataset.hrBrandFooter = 'true';
    footer.dataset.universalFooter = 'true';
    footer.setAttribute('aria-label', 'HiddenRides footer');
    footer.innerHTML = `
      <div class="site-footer-brand">
        <a class="site-footer-logo" href="/" aria-label="HiddenRides home"><img src="/assets/favicon.svg" alt="" width="30" height="30"><span>HIDDEN<strong>RIDES</strong></span></a>
        <p>Discover roads worth getting lost on.</p>
      </div>
      <div class="site-footer-links">
        <nav class="site-footer-column" aria-label="Explore"><h2>Explore</h2>
          <a href="/discover">Find a ride</a><a href="/explore-trips">Explore trips</a><a href="/ride-map">Ride map</a><a href="/events">Events</a>
        </nav>
        <nav class="site-footer-column" aria-label="Plan"><h2>Plan a ride</h2>
          <a href="/motorcycle-rides-near-me">Rides near me</a><a href="/best-bike-rides-in-india">Best rides in India</a><a href="/how-to-plan-a-road-trip">Road trip planner</a>
        </nav>
        <nav class="site-footer-column" aria-label="HiddenRides"><h2>HiddenRides</h2>
          <a href="/about">About</a><a href="/contact">Contact</a>
        </nav>
      </div>
      <div class="site-footer-bottom">
        <small>© ${new Date().getFullYear()} HiddenRides</small>
        <a href="/privacy">Privacy policy</a><a href="/terms">Terms</a><a href="/disclaimer">Disclaimer</a>
      </div>`;
    if (document.querySelector('script[src*="event-map.js"]') || /^\/events(?:\.html)?\/?$/.test(location.pathname)) {
      const note = document.createElement('p');
      note.textContent = 'Confirm event details with the organiser before travelling.';
      footer.querySelector('.site-footer-brand').append(note);
    }
    const motion = current.querySelector(".hr-sm-toggle-wrap");
    if (motion) footer.querySelector(".site-footer-brand").append(motion);
    current.replaceWith(footer);
    if (footer.parentElement !== document.body) document.body.append(footer);
  }

  function init() {
    const header = document.querySelector('header');
    if (!header) return;
    const original = header.querySelector('nav');
    const native = header.querySelector('.nav-dropdown-toggle');
    const oldMobile = header.querySelector('.mobile-menu-toggle');
    if (oldMobile) oldMobile.remove();

    // Keep the existing anchors in the DOM for page scripts (e.g. #backCity)
    // and fallback navigation. The flyout also includes those contextual links.
    const logo = header.querySelector('a.logo') || header.querySelector('a');
    if (!logo) return;
    logo.classList.add('hr-brand-logo');
    logo.setAttribute('href', '/');
    logo.setAttribute('aria-label', 'HiddenRides home');
    logo.innerHTML = '<img class="brand-bike" src="/assets/favicon.svg" alt="" width="25" height="25"><span>HIDDEN<b>RIDES</b></span>';
    const breakpoint = window.matchMedia('(max-width: 700px)');
    const toggle = native || document.createElement('button');
    toggle.type = 'button';
    toggle.classList.add('hr-menu-trigger', 'nav-dropdown-toggle');
    toggle.innerHTML = '<span class="hr-menu-glyph" aria-hidden="true"><i></i><i></i><i></i></span>';
    let actions = header.querySelector('.header-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'header-actions hr-brand-actions';
      header.append(actions);
      actions.append(toggle);
    }
    actions.classList.add('hr-brand-actions');
    let cta = actions.querySelector('.find-ride-button');
    if (!cta) {
      cta = document.createElement('a');
      cta.className = 'find-ride-button';
      cta.href = '/discover';
      cta.textContent = 'Find a ride';
      actions.append(cta);
    }
    // The desktop navigation exposes the main destinations directly; the
    // same destinations and contextual guide links remain in the full menu.
    const primary = document.createElement('nav');
    primary.className = 'hr-primary-nav';
    primary.setAttribute('aria-label', 'Main navigation');
    for (const [label, href] of [['Explore trips','/explore-trips'], ['Ride map','/ride-map'], ['Events','/events'], ['Plan a trip','/how-to-plan-a-road-trip']]) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      if (routeKey(href) === routeKey(location.pathname)) link.setAttribute('aria-current', 'page');
      primary.append(link);
    }
    header.insertBefore(primary, actions);
    actions.prepend(cta);
    cta.innerHTML = '<span>Find a ride</span><span class="hr-cta-arrow" aria-hidden="true"></span>';
    header.classList.add('hr-menu-header', 'hr-brand-header');
    if (/^\/(?:index(?:\.html)?)?\/?$/.test(location.pathname)) header.classList.add('hr-brand-home');
    if (original) original.classList.add('hr-menu-original-nav');
    for (const anchor of header.querySelectorAll('a')) {
      if (anchor === logo || actions.contains(anchor) || primary.contains(anchor) || (original && original.contains(anchor))) continue;
      anchor.classList.add('hr-menu-back');
    }
    renderFooter();

    // The flyout is mounted directly in the body. Fixed/sticky headers,
    // animated containers and map stacking contexts cannot clip it.
    const panel = document.createElement('nav');
    panel.id = 'hr-site-menu';
    panel.setAttribute('aria-label', 'Site navigation');
    panel.hidden = true;
    document.body.append(panel);
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open site menu');
    if (native) toggle.dataset.menuReady = '1';

    const style = document.createElement('style');
    style.textContent = `
      :root { --hr-brand-dark:#080a0c; --hr-brand-lime:#dfff32; --hr-brand-white:#f4f6f7; --hr-brand-font:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif; }
      body { font-family:var(--hr-brand-font); }
      header.hr-brand-header {
        box-sizing:border-box!important; height:78px!important; min-height:78px!important;
        display:flex!important; align-items:center!important; justify-content:space-between!important; flex-wrap:nowrap!important;
        gap:24px!important; padding:0 max(4vw,calc((100vw - 1280px)/2))!important;
        border:0!important; border-bottom:1px solid #ffffff25!important;
        color:var(--hr-brand-white)!important; background:rgba(8,10,12,.86)!important;
        -webkit-backdrop-filter: blur(12px) saturate(125%); backdrop-filter: blur(12px) saturate(125%);
        box-shadow:none!important; clip-path:none!important;
        font-family:var(--hr-brand-font)!important;
      }
      header.hr-brand-header:not(.hr-brand-home) {
        width:var(--hr-brand-viewport,100vw)!important; max-width:none!important;
        margin-inline:calc(50% - var(--hr-brand-viewport,100vw) / 2)!important;
      }
      header.hr-brand-header.hr-brand-home {
        top:0!important; left:0!important; right:0!important;
        width:100%!important; max-width:none!important; margin:0!important;
        border-radius:0!important; background:rgba(8,13,17,.64)!important;
        -webkit-backdrop-filter: blur(10px) saturate(125%); backdrop-filter: blur(10px) saturate(125%);
        box-shadow:none!important; clip-path:none!important;
      }
      @media(prefers-reduced-transparency:reduce) {
        header.hr-brand-header, header.hr-brand-header.hr-brand-home {
          background:#080a0c!important; -webkit-backdrop-filter:none; backdrop-filter:none;
        }
      }
      header.hr-brand-header .hr-menu-original-nav,header.hr-brand-header .hr-menu-back { display:none!important; }
      header.hr-brand-header .hr-brand-logo {
        display:inline-flex!important; align-items:center!important; flex:0 0 auto!important;
        gap:5px!important; min-height:44px!important; margin:0!important; padding:0!important;
        color:var(--hr-brand-white)!important; background:none!important; border:0!important;
        font:950 23px/1 var(--hr-brand-font)!important; letter-spacing:-1.5px!important; white-space:nowrap!important; text-decoration:none!important;
      }
      header.hr-brand-header .hr-brand-logo img {
        display:block!important; flex:0 0 25px!important; width:25px!important; height:25px!important; margin:0!important;
        object-fit:contain!important; filter:brightness(0) invert(1)!important;
      }
      header.hr-brand-header .hr-brand-logo b { color:var(--hr-brand-lime)!important; font-weight:inherit!important; }
      header.hr-brand-header .hr-primary-nav {
        display:flex!important; align-items:center!important; justify-content:center!important;
        flex:1 1 auto!important; gap:clamp(24px,3vw,44px)!important; min-width:0!important;
        padding:0!important; margin:0!important; height:100%!important; background:transparent!important; border:0!important;
      }
      header.hr-brand-header .hr-primary-nav a {
        position:relative!important; display:inline-flex!important; align-items:center!important; height:100%!important;
        padding:0!important; margin:0!important; border:0!important; border-radius:0!important; background:none!important;
        color:#edf0f1!important; font:650 14px/1 var(--hr-brand-font)!important; white-space:nowrap!important;
        text-decoration:none!important; opacity:1!important; transform:none!important;
      }
      header.hr-brand-header .hr-primary-nav a:hover,header.hr-brand-header .hr-primary-nav a[aria-current="page"] { color:var(--hr-brand-lime)!important; }
      header.hr-brand-header .hr-primary-nav a[aria-current="page"]::after {
        content:""; position:absolute; height:2px; border-radius:2px 2px 0 0; bottom:0; left:0; right:0; background:var(--hr-brand-lime);
      }
      header.hr-brand-header .hr-brand-actions { display:flex!important; flex:0 0 auto!important; align-items:center!important; gap:10px!important; margin:0!important; padding:0!important; }
      header.hr-brand-header .hr-menu-trigger,header.hr-brand-header .find-ride-button {
        box-sizing:border-box!important; display:inline-flex!important; align-items:center!important; justify-content:center!important; gap:9px!important;
        flex:0 0 auto!important; height:44px!important; min-height:44px!important; min-width:0!important;
        padding:0 20px!important; margin:0!important; border-radius:999px!important;
        font:750 14px/1 var(--hr-brand-font)!important; text-decoration:none!important; white-space:nowrap!important;
        cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; transform:none!important; box-shadow:none!important;
      }
      header.hr-brand-header .hr-menu-trigger { width:44px!important; padding:0!important; border:1px solid #ffffff40!important; color:#f4f6f7!important; background:#ffffff09!important; }
      header.hr-brand-header .hr-menu-trigger:hover,header.hr-brand-header .hr-menu-trigger[aria-expanded="true"] { background:#ffffff17!important; border-color:#ffffff55!important; }
      header.hr-brand-header .find-ride-button { border:1px solid var(--hr-brand-lime)!important; background:var(--hr-brand-lime)!important; color:#080a0c!important; }
      header.hr-brand-header .find-ride-button:hover { background:#edff86!important; border-color:#edff86!important; }
      header.hr-brand-header .hr-menu-trigger:focus-visible,header.hr-brand-header .find-ride-button:focus-visible,header.hr-brand-header .hr-brand-logo:focus-visible,header.hr-brand-header .hr-primary-nav a:focus-visible { outline:2px solid var(--hr-brand-lime)!important; outline-offset:3px!important; }
       .hr-cta-arrow { width:13px; height:13px; flex:0 0 13px; position:relative; }
      .hr-cta-arrow::before { content:""; position:absolute; width:11px; height:1.7px; background:currentColor; top:6px; left:0; border-radius:2px; }
      .hr-cta-arrow::after { content:""; position:absolute; width:6px; height:6px; border-top:1.7px solid currentColor; border-right:1.7px solid currentColor; top:3px; right:1px; transform:rotate(45deg); }
      .hr-menu-glyph { display:grid; gap:4px; width:16px; flex:0 0 16px; }
      .hr-menu-glyph i { height:2px; width:16px; border-radius:2px; background:currentColor; display:block; }
      [aria-expanded="true"] .hr-menu-glyph i:nth-child(1) { transform:translateY(6px) rotate(45deg); }
      [aria-expanded="true"] .hr-menu-glyph i:nth-child(2) { opacity:0; }
      [aria-expanded="true"] .hr-menu-glyph i:nth-child(3) { transform:translateY(-6px) rotate(-45deg); }
      main h1, main h2, main h3, #app h1, #app h2 { font-family:var(--hr-brand-font); }
      main .card,main .ride,main .ride-card,main .destination-card,main .experience-card,main .route-card,main .trip-card { border-radius:16px; }
      main .btn.primary:not([disabled]),main a.button:not(.secondary),main a.primary:not([aria-disabled="true"]),main button.primary:not([disabled]) {
        background:var(--hr-brand-lime)!important; color:var(--hr-brand-dark)!important;
        border-color:var(--hr-brand-lime)!important; border-radius:12px!important;
        font-weight:750!important;
      }
      ::selection { background:#dfff3255; color:inherit; }
      #hr-site-menu[hidden] { display:none!important; }
      #hr-site-menu {
        box-sizing:border-box; position:fixed!important; z-index:2147483000!important;
        top:var(--hr-menu-top,76px)!important; right:auto!important;
        left:var(--hr-menu-left,12px)!important; bottom:auto!important;
        width:var(--hr-menu-width,calc(100% - 24px))!important;
        max-height:var(--hr-menu-height,calc(100dvh - 100px))!important;
        display:flex!important; flex-direction:column!important; align-items:stretch!important;
        gap:2px!important; padding:8px!important; margin:0!important;
        overflow-y:auto!important; overscroll-behavior:contain; -webkit-overflow-scrolling:touch;
        background:#0c1216fa!important; color:#f7f8f7!important;
        border:1px solid #ffffff25!important; border-radius:20px!important;
        box-shadow:0 14px 44px #08101555!important;
        font:500 15px/1.35 system-ui,sans-serif!important;
        text-shadow:none!important; text-align:left!important;
      }
      #hr-site-menu a {
        box-sizing:border-box; display:flex!important; align-items:center!important;
        flex:0 0 auto!important; min-width:0!important; min-height:48px!important;
        padding:12px 14px!important; margin:0!important; border:0!important;
        border-radius:9px!important; white-space:normal!important; overflow-wrap:anywhere;
        background:transparent!important; color:#f7f8f7!important;
        font:600 15px/1.35 system-ui,sans-serif!important;
        text-decoration:none!important; text-shadow:none!important;
      }
      #hr-site-menu a:nth-child(6),#hr-site-menu a:nth-child(10) { margin-top:10px!important; box-shadow:0 -6px 0 -5px #ffffff38; }
      #hr-site-menu a:hover,#hr-site-menu a:focus-visible,#hr-site-menu a[aria-current="page"] {
        background:#dfff3219!important; color:#dfff32!important;
      }
      #hr-site-menu a:focus-visible { outline:2px solid #dfff32!important; outline-offset:-2px!important; }
      @media(max-width:1000px) {
        header.hr-brand-header .hr-primary-nav { display:none!important; }
        header.hr-brand-header .hr-brand-actions { margin-left:auto!important; }
      }
      @media(max-width:700px) {
        header.hr-brand-header { height:68px!important; min-height:68px!important; gap:8px!important; padding:0 12px!important; }
        header.hr-brand-header .hr-brand-logo { font-size:19px!important; letter-spacing:-1px!important; }
        header.hr-brand-header .hr-brand-logo img { width:21px!important; height:21px!important; flex-basis:21px!important; }
        header.hr-brand-header .hr-brand-actions { gap:7px!important; }
        header.hr-brand-header .hr-menu-trigger,header.hr-brand-header .find-ride-button { height:44px!important; padding:0 11px!important; font-size:12px!important; gap:7px!important; }
        #hr-site-menu { max-width:420px!important; }
      }
      @media(max-width:375px) {
        header.hr-brand-header { padding:0 9px!important; }
        header.hr-brand-header .hr-menu-trigger { width:44px!important; padding:0!important; }
        header.hr-brand-header .hr-cta-arrow { display:none!important; }
      }
      @media(prefers-reduced-motion:no-preference) {
        .hr-menu-glyph i,.hr-cta-arrow { transition:transform .18s ease,opacity .18s ease; }
        .hr-brand-header .find-ride-button:hover .hr-cta-arrow { transform:translateX(2px); }
      }
      @media(prefers-reduced-motion:reduce) { #hr-site-menu { scroll-behavior:auto!important; } }
    `;
    document.head.append(style);
    function syncHeaderWidth() {
      // clientWidth excludes the desktop scrollbar; the visual viewport
      // avoids stretching the header on mobile pages with wide content.
      const width = window.visualViewport?.width || document.documentElement.clientWidth;
      header.style.setProperty('--hr-brand-viewport', Math.floor(width) + 'px');
    }
    syncHeaderWidth();
    window.addEventListener('resize', syncHeaderWidth);
    window.visualViewport?.addEventListener('resize', syncHeaderWidth);

    function routeKey(href) {
      try {
        const url = new URL(href, location.href);
        // /index, /index.html and / are equivalent routes.
        let path = url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/$/, '') || '/';
        return url.origin + path + url.search + url.hash;
      } catch { return href; }
    }

    function buildLinks() {
      const links = [
        ['Home','/'], ['Find a ride','/discover'], ['Explore trips','/explore-trips'],
        ['Ride map','/ride-map'], ['Events','/events'], ['Rides near me','/motorcycle-rides-near-me'],
        ['Best rides in India','/best-bike-rides-in-india'], ['Road trip planner','/how-to-plan-a-road-trip'], ['About','/about']
      ];
      // Retain local links (itinerary, city rides, budgets, etc.) and back links.
      for (const a of header.querySelectorAll('nav a[href], a.hr-menu-back[href], a.find-ride-button[href]')) {
        const name = a.textContent.trim();
        if (name) links.push([name, a.getAttribute('href')]);
      }
      const seen = new Set();
      panel.replaceChildren();
      for (const [label, href] of links) {
        const dest = routeKey(href);
        if (seen.has(dest)) continue;
        seen.add(dest);
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        if (!link.hash && dest === routeKey(location.pathname + location.search)) link.setAttribute('aria-current','page');
        panel.append(link);
      }
    }

    buildLinks();

    function place() {
      const rect = toggle.getBoundingClientRect();
      const edge = header.getBoundingClientRect();
      // Use the visible viewport, not innerWidth (which some mobile
      // browsers enlarge when an unrelated page element overflows).
      const viewport = window.visualViewport;
      const vw = viewport?.width || document.documentElement.clientWidth;
      const vh = viewport?.height || window.innerHeight;
      const x = viewport?.offsetLeft || 0;
      const y = viewport?.offsetTop || 0;
      const width = Math.max(120, Math.min(breakpoint.matches ? 420 : 320, vw - 24));
      const right = x + vw - 12;
      const left = breakpoint.matches ? right - width : Math.min(right - width, Math.max(x + 12, rect.right - width));
      const top = Math.max(y + 8, Math.min(Math.ceil(edge.bottom + 8), y + vh - 148));
      panel.style.setProperty('--hr-menu-top', top + 'px');
      panel.style.setProperty('--hr-menu-left', Math.round(left) + 'px');
      panel.style.setProperty('--hr-menu-width', Math.floor(width) + 'px');
      panel.style.setProperty('--hr-menu-height', Math.max(100, Math.floor(y + vh - top - 12)) + 'px');
    }

    function close(restoreFocus = false) {
      const wasOpen = !panel.hidden;
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open site menu');
      if (wasOpen && restoreFocus) toggle.focus({preventScroll:true});
    }
    function open() {
      buildLinks();
      place();
      panel.hidden = false;
      panel.scrollTop = 0;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close site menu');
      panel.querySelector('a')?.focus({preventScroll:true});
    }
    // Capture on the original button so any older inline menu listener cannot
    // also toggle it. Other header buttons keep their own handlers.
    toggle.addEventListener('click', event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      panel.hidden ? open() : close(true);
    }, true);
    panel.addEventListener('click', event => {
      if (event.target.closest('a[href]')) close();
      event.stopPropagation();
    });
    document.addEventListener('pointerdown', event => {
      if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) close();
    }, true);
    document.addEventListener('keydown', event => {
      if (panel.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close(true);
      } else if (event.key === 'Tab') {
        const links = [...panel.querySelectorAll('a[href]')];
        const first = links[0], last = links[links.length - 1];
        if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault();
          close(true);
        }
      }
    }, true);
    window.addEventListener('resize', () => {
      if (panel.hidden) return;
      place();
    });
    window.addEventListener('scroll', () => {
      if (panel.hidden) return;
      const rect = toggle.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) close();
      else place();
    }, {passive:true});
    window.visualViewport?.addEventListener('resize', () => { if (!panel.hidden) place(); });
    window.visualViewport?.addEventListener('scroll', () => { if (!panel.hidden) place(); });
    window.addEventListener('pageshow', () => close());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
