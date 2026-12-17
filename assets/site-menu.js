/* Shared disclosure navigation for HiddenRides, independent of maps and motion. */
(() => {
  if (window.__hiddenRidesSiteMenu) return;
  window.__hiddenRidesSiteMenu = true;

  function init() {
    const header = document.querySelector('header');
    if (!header) return;
    const original = header.querySelector('nav');
    const native = header.querySelector('.nav-dropdown-toggle');
    const oldMobile = header.querySelector('.mobile-menu-toggle');
    if (oldMobile) oldMobile.remove();

    const breakpoint = window.matchMedia('(max-width: 700px)');
    const toggle = native || document.createElement('button');
    toggle.type = 'button';
    toggle.classList.add('hr-menu-trigger');
    if (!native) {
      toggle.classList.add('hr-menu-mobile-only');
      toggle.innerHTML = '<span class="hr-menu-icon" aria-hidden="true"><i></i><i></i><i></i></span><span>Menu</span>';
      header.append(toggle);
    }
    header.classList.add('hr-menu-header');
    if (original) original.classList.add(native ? 'hr-menu-original-dropdown' : 'hr-menu-original-nav');
    for (const back of header.querySelectorAll('a.back, #backCity')) {
      back.classList.add('hr-menu-back');
    }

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
      header .hr-menu-original-dropdown { display:none!important; }
      header .hr-menu-mobile-only { display:none!important; }
      header .hr-menu-trigger { touch-action:manipulation; cursor:pointer; }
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
        background:#111719!important; color:#f7f8f7!important;
        border:1px solid #42502c!important; border-radius:16px!important;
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
      #hr-site-menu a:hover,#hr-site-menu a:focus-visible,#hr-site-menu a[aria-current="page"] {
        background:#28351a!important; color:#dfff32!important;
      }
      #hr-site-menu a:focus-visible { outline:2px solid #dfff32!important; outline-offset:-2px!important; }
      @media(max-width:700px) {
        header.hr-menu-header { display:flex!important; align-items:center!important; justify-content:space-between!important; flex-wrap:nowrap!important; gap:8px!important; }
        header .hr-menu-original-nav,header .hr-menu-back { display:none!important; }
        header .hr-menu-mobile-only { display:inline-flex!important; align-items:center; justify-content:center; gap:8px; margin-left:auto; padding:0 13px; background:#dfff32; color:#111315; border:1px solid #dfff32; border-radius:12px; font:800 13px/1 system-ui,sans-serif; }
        header .hr-menu-trigger { flex:0 0 auto!important; min-height:44px!important; min-width:44px!important; }
        header .hr-menu-icon { display:grid; gap:4px; width:17px; }
        header .hr-menu-icon i { display:block; height:2px; background:currentColor; border-radius:2px; }
        #hr-site-menu {
          max-width:420px!important;
        }
      }
      @media(max-width:360px) {
        header.hr-menu-header .header-actions .find-ride-button { display:none!important; }
      }
      @media(prefers-reduced-motion:reduce) { #hr-site-menu { scroll-behavior:auto!important; } }
    `;
    document.head.append(style);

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
        ['Ride map','/ride-map'], ['Events','/events']
      ];
      // Retain local links (itinerary, city rides, budgets, etc.) and back links.
      for (const a of header.querySelectorAll('nav a[href], a.back[href], #backCity[href], a.find-ride-button[href]')) {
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

    function place() {
      const rect = toggle.getBoundingClientRect();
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
      const top = Math.max(y + 8, Math.min(Math.ceil(rect.bottom + 8), y + vh - 148));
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
      if (!native && !breakpoint.matches) close();
      else place();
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
