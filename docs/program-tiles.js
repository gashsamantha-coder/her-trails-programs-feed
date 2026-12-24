/* Her Trails: published offer-artwork tiles, keyed to the existing checkout link.
 * The page's existing programme, price and purchase-link logic stays authoritative. */
(function () {
  'use strict';
  if (location.pathname.replace(/\/$/, '') !== '/programs') return;
  const source = 'https://gashsamantha-coder.github.io/her-trails-programs-feed/offer-tiles.json';
  const slug = href => {
    try {
      const url = new URL(href, location.origin);
      if (!['www.hertrails.com', 'hertrails.com'].includes(url.hostname)) return '';
      return url.pathname.match(/^\/offers\/([A-Za-z0-9]+)\/checkout\/?$/)?.[1] || '';
    } catch { return ''; }
  };
  const valid = data => {
    try {
      const url = new URL(data.imageUrl);
      return url.protocol === 'https:' && url.hostname === 'kajabi-storefronts-production.kajabi-cdn.com' && url.pathname.includes('/2147642946/');
    } catch { return false; }
  };
  // Known distance discrepancies under review. Do not present the incorrect cover.
  const mismatch = (name, data) =>
    (/noosa.*\b45\b/i.test(name) && /50\s*k?m?\b/i.test(data.title)) ||
    (/(?:gpt|grampians peaks trail).*\b30\s*k?m?\b/i.test(name) && /\b33(?:\s*k(?:m)?)?\b/i.test(data.title)) ||
    (/hounslow.*\b43(?:\s*k(?:m)?)?\b/i.test(name) && /\b42(?:\s*k(?:m)?)?\b/i.test(data.title));
  fetch(source, { cache: 'no-cache', credentials: 'omit' })
    .then(r => { if (!r.ok) throw new Error('Offer artwork unavailable'); return r.json(); })
    .then(({tiles}) => {
      if (!tiles || typeof tiles !== 'object') return;
      const render = () => {
        for (const card of document.querySelectorAll('article.htp-card')) {
          const link = card.querySelector('h3.htp-name a[href*="/offers/"]');
          if (!link || card.querySelector('[data-ht-offer-tile]')) continue;
          const data = tiles[slug(link.href)];
          if (!data || !valid(data) || mismatch(link.textContent, data)) continue;
          const img = document.createElement('img');
          img.src = data.imageUrl;
          img.alt = data.title || link.textContent.trim();
          img.loading = 'lazy';
          img.decoding = 'async';
          img.width = 1280;
          img.height = 720;
          img.setAttribute('data-ht-offer-tile', '');
          img.style.cssText = 'display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border-radius:4px;margin:0 0 12px;';
          img.addEventListener('error', () => { img.hidden = true; img.style.display = 'none'; }, {once:true});
          card.prepend(img);
        }
      };
      let queued = false;
      const schedule = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; render(); });
      };
      const start = () => {
        render();
        new MutationObserver(schedule).observe(document.body, { childList:true, subtree:true });
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
      else start();
    }).catch(() => { /* Catalogue and links work normally if artwork is unavailable. */ });
})();
