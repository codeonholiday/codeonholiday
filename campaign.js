/**
 * Seasonal campaigns (Asia/Ho_Chi_Minh via +07:00 offsets).
 * - Back to School promo bar: ends 30 Sep 2026
 * - Mid-Autumn (Trung Thu) visual theme: 11 Sep 2026 – end of 25 Sep 2026
 * - Halloween visual theme: 1 Oct 2026 – end of 1 Nov 2026
 * - Black Friday: 2 Nov 2026 – end of 30 Nov 2026, 50% off with BLACKFRIDAY
 * - Christmas & New Year visual theme: 2 Dec 2026 – end of 3 Jan 2027
 * Preview anytime: ?trungthu=1, ?halloween=1, ?blackfriday=1, or ?christmas=1
 */
(function () {
  'use strict';

  var now = Date.now();
  var SCHOOL_END = new Date('2026-09-30T23:59:59+07:00');
  var TT_START = new Date('2026-09-11T00:00:00+07:00');
  var TT_END = new Date('2026-09-26T00:00:00+07:00');
  var HW_START = new Date('2026-10-01T00:00:00+07:00');
  var HW_END = new Date('2026-11-02T00:00:00+07:00');
  var BF_START = new Date('2026-11-02T00:00:00+07:00');
  var BF_END = new Date('2026-12-01T00:00:00+07:00');
  var BF_CODE = 'BLACKFRIDAY';
  var XM_START = new Date('2026-12-02T00:00:00+07:00');
  var XM_END = new Date('2027-01-04T00:00:00+07:00');

  var params = new URLSearchParams(location.search || '');
  var previewTheme = params.get('trungthu') === '1' || params.get('trungthu') === 'true';
  var previewHalloween = params.get('halloween') === '1' || params.get('halloween') === 'true';
  var previewBlackFriday = params.get('blackfriday') === '1' || params.get('blackfriday') === 'true';
  var previewChristmas = params.get('christmas') === '1' || params.get('christmas') === 'true';
  var schoolActive = now <= SCHOOL_END.getTime();
  var themeActive =
    previewTheme || (now >= TT_START.getTime() && now < TT_END.getTime());
  var halloweenActive =
    previewHalloween || (now >= HW_START.getTime() && now < HW_END.getTime());
  var blackFridayActive =
    previewBlackFriday || (now >= BF_START.getTime() && now < BF_END.getTime());
  var christmasActive =
    previewChristmas || (now >= XM_START.getTime() && now < XM_END.getTime());

  if (previewChristmas) {
    themeActive = halloweenActive = blackFridayActive = false;
  } else if (previewBlackFriday) {
    themeActive = halloweenActive = christmasActive = false;
  } else if (previewHalloween) {
    themeActive = blackFridayActive = christmasActive = false;
  } else if (previewTheme) {
    halloweenActive = blackFridayActive = christmasActive = false;
  } else if (christmasActive) {
    themeActive = halloweenActive = blackFridayActive = false;
  } else if (blackFridayActive) {
    themeActive = halloweenActive = false;
  } else if (halloweenActive) themeActive = false;

  /* ---------- Black Friday: shared theme, promotion, and checkout links ---------- */
  if (blackFridayActive) {
    document.documentElement.classList.add('coh-blackfriday');
    document.body.classList.add('coh-blackfriday-on', 'coh-promo-on');

    function couponButton() {
      return '<button type="button" class="coh-bf-coupon" data-coh-copy-code ' +
        'aria-label="Copy discount code ' + BF_CODE + '">' +
        '<span class="coh-bf-code">' + BF_CODE + '</span>' +
        '<span class="coh-bf-copy-label">Copy code</span></button>';
    }

    var bfPricing = document.getElementById('pricing');
    var bfProductPath = location.pathname.match(/^\/(meetly|hoverboard|localmelody)(?:\/|$)/);
    var bfHref = bfPricing ? '#pricing' : bfProductPath ? '/' + bfProductPath[1] + '/#pricing' : '/#apps';
    var bfBar = document.createElement('div');
    bfBar.className = 'coh-promo coh-bf-bar is-active';
    bfBar.setAttribute('role', 'region');
    bfBar.setAttribute('aria-label', 'Black Friday promotion');
    bfBar.innerHTML = '<span class="coh-promo-badge">Black Friday</span>' +
      '<span><strong>50% off</strong> every Pro app <span class="coh-bf-deadline">· Ends Nov 30</span></span>' +
      couponButton() + '<a href="' + bfHref + '">Shop the sale <span aria-hidden="true">↗</span></a>';
    document.body.insertBefore(bfBar, document.body.firstChild);

    function syncBlackFridayBar() {
      document.body.style.setProperty('--coh-promo-h', bfBar.offsetHeight + 'px');
    }
    syncBlackFridayBar();
    window.addEventListener('resize', syncBlackFridayBar);
    if (window.ResizeObserver) new ResizeObserver(syncBlackFridayBar).observe(bfBar);

    // Applies to every product in this store, preserving existing URL parameters.
    document.querySelectorAll('a[href]').forEach(function (link) {
      var checkout = new URL(link.href, location.href);
      var isCheckout = checkout.hostname === 'codeonholiday.lemonsqueezy.com' &&
        /^\/checkout\/(buy|custom)\//.test(checkout.pathname);
      if (isCheckout) {
        checkout.searchParams.set('checkout[discount_code]', BF_CODE);
        link.href = checkout.href;
      }
      if (!isCheckout && link.getAttribute('href') !== '#pricing') return;
      // Keep any icons inside the button; replace only its regular-price label.
      link.childNodes.forEach(function (node) {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/\s*[—–]\s*\$[\d,.]+(?:\s+once)?/, ' — 50% off');
        }
      });
    });

    var bfProducts = document.querySelector('.products');
    if (bfProducts) bfProducts.id = bfProducts.id || 'apps';
    var bfHomeHero = document.querySelector('.wrap > .hero');
    if (bfHomeHero) {
      var bfEyebrow = document.createElement('div');
      bfEyebrow.className = 'coh-bf-eyebrow';
      bfEyebrow.textContent = 'The Black Friday collection / 2026';
      bfHomeHero.insertBefore(bfEyebrow, bfHomeHero.firstChild);
      bfHomeHero.querySelector('h1').innerHTML = 'Small apps.<br><span class="grad">Big Black Friday.</span>';
      bfHomeHero.querySelector('p').textContent = 'Your everyday Mac tools, for half the price. Save 50% on every Pro app. Pay once, keep creating.';
    }

    var bfCollection = bfProducts || document.querySelector('main > .grid[aria-label="codeonholiday apps"]');
    if (bfCollection) {
      var bfOffer = document.createElement('section');
      bfOffer.className = 'coh-bf-offer';
      bfOffer.setAttribute('aria-label', 'Black Friday offer');
      bfOffer.innerHTML = '<div class="coh-bf-savings"><span>50<small>%</small></span><strong>OFF ALL PRO APPS</strong></div>' +
        '<div class="coh-bf-offer-copy"><span class="coh-bf-eyebrow">Better tools. Smaller price.</span>' +
        '<h2>A little upgrade.<br>A lot more possibility.</h2>' +
        '<p>Meetly · HoverBoard · LocalMelody<br>One-time purchases. All 50% off.</p></div>' +
        '<div class="coh-bf-offer-action"><span>YOUR CODE TO SAVE</span>' + couponButton() +
        '<small>Use at checkout · Ends Nov 30, 2026</small></div>';
      bfCollection.parentNode.insertBefore(bfOffer, bfCollection);
    }

    document.querySelectorAll('.product.meetly .p-meta, .product.hoverboard .p-meta, .product.localmelody .p-meta, [data-coh-pro-tag]').forEach(function (target) {
      var badge = document.createElement('span');
      badge.className = 'coh-bf-deal';
      badge.textContent = 'Black Friday · 50% off Pro';
      if (target.hasAttribute('data-coh-pro-tag')) target.replaceWith(badge);
      else target.insertBefore(badge, target.firstChild);
    });

    document.querySelectorAll('.price-card.pro .price-amt, .plan.pro .plan-price').forEach(function (price) {
      var priceLabel = document.createElement('div');
      priceLabel.className = 'coh-bf-price-label';
      priceLabel.textContent = 'Black Friday · 50% off the regular price below';
      price.parentNode.insertBefore(priceLabel, price);
      var priceNote = document.createElement('div');
      priceNote.className = 'coh-bf-price-note';
      priceNote.innerHTML = couponButton() + '<span>Save 50% at checkout · Ends Nov 30</span>';
      price.insertAdjacentElement('afterend', priceNote);
    });

    var bfAppsNote = document.querySelector('[data-coh-apps-note]');
    if (bfAppsNote) bfAppsNote.innerHTML = '<strong>Black Friday:</strong> Get 50% off every Pro app with <strong>' + BF_CODE + '</strong> through Nov 30, 2026. The code is automatically filled in when you click Buy Pro. All apps require macOS 14 or later.';

    var bfStatus = document.createElement('span');
    bfStatus.className = 'coh-bf-status';
    bfStatus.setAttribute('role', 'status');
    document.body.appendChild(bfStatus);

    function fallbackCopy() {
      var field = document.createElement('textarea');
      field.value = BF_CODE;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:0;left:-9999px';
      document.body.appendChild(field);
      field.select();
      var copied = false;
      try { copied = document.execCommand('copy'); } catch (error) { /* Manual copy remains available. */ }
      field.remove();
      return copied;
    }

    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-coh-copy-code]');
      if (!button) return;
      function showCopyResult(copied) {
        button.focus({ preventScroll: true });
        button.querySelector('.coh-bf-copy-label').textContent = copied ? 'Copied!' : 'Copy manually';
        bfStatus.textContent = copied ? BF_CODE + ' copied. Use it at checkout for 50% off.' : 'Your discount code is ' + BF_CODE + '. Select the code and copy it manually.';
        window.setTimeout(function () {
          button.querySelector('.coh-bf-copy-label').textContent = 'Copy code';
        }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(BF_CODE).then(function () {
          showCopyResult(true);
        }, function () { showCopyResult(fallbackCopy()); });
      } else showCopyResult(fallbackCopy());
    });
  }

  /* ---------- Back to School promo bar (unchanged behavior) ---------- */
  if (schoolActive && !blackFridayActive) {
    var path = location.pathname || '';
    var isProduct =
      path.indexOf('/meetly') === 0 ||
      path.indexOf('/hoverboard') === 0 ||
      path.indexOf('/localmelody') === 0;
    var isBlog = path.indexOf('/blog') === 0;

    var href = '/apps/';
    var linkLabel = 'Browse apps';
    if (isProduct) {
      href = '#pricing';
      linkLabel = 'See pricing';
    } else if (isBlog) {
      href = '/blog/back-to-school-mac-apps-2026/';
      linkLabel = 'Sale details';
    }

    var bar = document.createElement('div');
    bar.className = 'coh-promo is-active';
    bar.setAttribute('role', 'banner');
    bar.innerHTML =
      '<span class="coh-promo-badge">Sale</span>' +
      '<span><strong>Back to School</strong> — 30% off Pro on every app · ends 30 Sep</span>' +
      '<a href="' + href + '">' + linkLabel + ' →</a>';

    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('coh-promo-on');

    function syncPromoHeight() {
      document.body.style.setProperty('--coh-promo-h', bar.offsetHeight + 'px');
    }
    syncPromoHeight();
    window.addEventListener('resize', syncPromoHeight);
  }

  /* ---------- Mid-Autumn visual theme (does not touch promo bar) ---------- */
  if (themeActive) {

  document.documentElement.classList.add('coh-trungthu');
  document.body.classList.add('coh-trungthu-on');

  var svgUid = 0;

  function hangLantern(variant) {
    var fills = {
      gold: ['#FFE9B0', '#F6C445', '#E89B20'],
      coral: ['#FFB088', '#E4572E', '#B83220'],
      amber: ['#FFD08A', '#F08A24', '#C45E12'],
      rose: ['#FFC4B8', '#F07167', '#C23B3B']
    };
    var c = fills[variant] || fills.gold;
    var id = 'tt-h' + ++svgUid;
    return (
      '<svg class="coh-tt-lantern-svg" viewBox="0 0 72 140" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="' + id + 'a" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + c[0] + '"/>' +
      '<stop offset="55%" stop-color="' + c[1] + '"/>' +
      '<stop offset="100%" stop-color="' + c[2] + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + id + 'b" cx="50%" cy="40%" r="55%">' +
      '<stop offset="0%" stop-color="#fff" stop-opacity=".35"/>' +
      '<stop offset="100%" stop-color="' + c[1] + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<line x1="36" y1="2" x2="36" y2="16" stroke="rgba(255,233,176,.5)" stroke-width="1.6"/>' +
      '<ellipse cx="36" cy="20" rx="11" ry="4.5" fill="#1a120c"/>' +
      '<path d="M20 24c2-5 8-8 16-8s14 3 16 8v10c0 2-4 4-16 4s-16-2-16-4V24z" fill="url(#' + id + 'a)"/>' +
      '<path d="M17 34c2 3 10 6 19 6s17-3 19-6v48c0 10-8 18-19 18S17 92 17 82V34z" fill="url(#' + id + 'a)"/>' +
      '<ellipse cx="36" cy="55" rx="16" ry="26" fill="url(#' + id + 'b)"/>' +
      '<path d="M24 42h24M24 56h24M24 70h24" stroke="rgba(255,255,255,.22)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="100" rx="13" ry="4.5" fill="#1a120c"/>' +
      '<path d="M36 104v18" stroke="' + c[0] + '" stroke-width="1.5"/>' +
      '<circle cx="36" cy="126" r="4" fill="' + c[0] + '">' +
      '<animate attributeName="opacity" values=".4;1;.4" dur="1.6s" repeatCount="indefinite"/>' +
      '</circle>' +
      '</svg>'
    );
  }

  function skyLantern() {
    var id = 'tt-s' + ++svgUid;
    return (
      '<svg class="coh-tt-sky-svg" viewBox="0 0 80 96" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#FFF4D2"/>' +
      '<stop offset="45%" stop-color="#F6C445"/>' +
      '<stop offset="100%" stop-color="#E4572E"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M12 28c0-14 12-24 28-24s28 10 28 24v36c0 8-8 16-28 16S12 72 12 64V28z" fill="url(#' + id + ')" opacity=".92"/>' +
      '<ellipse cx="40" cy="28" rx="28" ry="10" fill="#FFE9B0" opacity=".55"/>' +
      '<path d="M24 40h32M24 52h32M24 64h32" stroke="rgba(255,255,255,.25)" stroke-width="1.2"/>' +
      '<ellipse cx="40" cy="78" rx="10" ry="3" fill="#FF8A3D" opacity=".7"/>' +
      '<path d="M36 78c1 6 3 10 4 14c1-4 3-8 4-14" fill="#FFB347" opacity=".85"/>' +
      '</svg>'
    );
  }

  var i;
  var stars = '';
  for (i = 0; i < 36; i++) {
    stars += '<span class="coh-tt-star coh-tt-star-' + i + '"></span>';
  }

  var fireflies = '';
  for (i = 0; i < 16; i++) {
    fireflies += '<span class="coh-tt-firefly coh-tt-firefly-' + i + '"></span>';
  }

  var rising = '';
  for (i = 0; i < 7; i++) {
    rising +=
      '<div class="coh-tt-sky coh-tt-sky-' + i + '">' + skyLantern() + '</div>';
  }

  var layer = document.createElement('div');
  layer.className = 'coh-trungthu-decor';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="coh-tt-vignette"></div>' +
    '<div class="coh-tt-aurora"></div>' +
    '<div class="coh-tt-rays"></div>' +
    '<div class="coh-tt-stars">' + stars + '</div>' +
    '<div class="coh-tt-moon-wrap">' +
    '<span class="coh-tt-moon-ring"></span>' +
    '<span class="coh-tt-moon-glow"></span>' +
    '<span class="coh-tt-moon">' +
    '<svg class="coh-tt-rabbit" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
    '<path fill="rgba(140,90,20,.28)" d="M28 18c-2-8 2-14 4-14s4 5 3 12c4-6 9-8 10-5s-2 9-7 12c6 2 10 8 9 14-1 9-10 14-18 13s-13-8-12-16c1-7 6-11 11-12z"/>' +
    '</svg>' +
    '</span>' +
    '</div>' +
    '<div class="coh-tt-lantern-wrap coh-tt-hang coh-tt-hang-a">' + hangLantern('gold') + '</div>' +
    '<div class="coh-tt-lantern-wrap coh-tt-hang coh-tt-hang-b">' + hangLantern('coral') + '</div>' +
    '<div class="coh-tt-lantern-wrap coh-tt-hang coh-tt-hang-c">' + hangLantern('amber') + '</div>' +
    '<div class="coh-tt-lantern-wrap coh-tt-hang coh-tt-hang-d">' + hangLantern('rose') + '</div>' +
    '<div class="coh-tt-lantern-wrap coh-tt-hang coh-tt-hang-e">' + hangLantern('gold') + '</div>' +
    '<div class="coh-tt-rising">' + rising + '</div>' +
    '<span class="coh-tt-mist coh-tt-mist-a"></span>' +
    '<span class="coh-tt-mist coh-tt-mist-b"></span>' +
    '<span class="coh-tt-mist coh-tt-mist-c"></span>' +
    '<div class="coh-tt-fireflies">' + fireflies + '</div>';

  document.body.appendChild(layer);

  requestAnimationFrame(function () {
    document.body.classList.add('coh-trungthu-ready');
  });
  }

  /* ---------- Christmas & New Year visual theme (does not touch promo bar) ---------- */
  if (christmasActive) {
    document.documentElement.classList.add('coh-christmas');
    document.body.classList.add('coh-christmas-on');

    var xmNs = 'http://www.w3.org/2000/svg';
    var xmColors = ['#FFD166', '#FFFFFF', '#2FBF78', '#8FD3FF'];
    var xmSeed = 7;
    var xmK;

    // Deterministic pseudo-random so the layout is stable across reloads.
    function xmRand() {
      xmSeed = (xmSeed * 9301 + 49297) % 233280;
      return xmSeed / 233280;
    }

    // Garland sags between nails: y in px within a 48px strip.
    function garlandY(t) {
      return 6 + 14 * Math.abs(Math.sin(t * Math.PI * 2.5));
    }

    var wire = '';
    for (xmK = 0; xmK <= 200; xmK++) {
      var wt = xmK / 200;
      wire += (xmK === 0 ? 'M' : 'L') + (wt * 100).toFixed(2) + ' ' + garlandY(wt).toFixed(2) + ' ';
    }

    var bulbs = '';
    for (xmK = 0; xmK < 30; xmK++) {
      var bt = (xmK + 0.5) / 30;
      bulbs +=
        '<span class="coh-xm-bulb" style="left:' + (bt * 100).toFixed(2) + '%;top:' +
        (garlandY(bt) + 3).toFixed(2) + 'px;--c:' + xmColors[xmK % 4] +
        ';animation-delay:-' + ((xmK * 0.37) % 2.4).toFixed(2) + 's"></span>';
    }

    var snow = '';
    for (xmK = 0; xmK < 44; xmK++) {
      var size = (2 + xmRand() * 4).toFixed(1);
      snow +=
        '<span class="coh-xm-snow" style="left:' + (xmRand() * 100).toFixed(1) + '%;width:' + size +
        'px;height:' + size + 'px;opacity:' + (0.5 + xmRand() * 0.5).toFixed(2) +
        ';animation-duration:' + (9 + xmRand() * 12).toFixed(1) + 's;animation-delay:-' +
        (xmRand() * 18).toFixed(1) + 's"></span>';
    }

    function xmTree() {
      return (
        '<svg class="coh-xm-tree-svg" viewBox="0 0 160 220" xmlns="' + xmNs + '">' +
        '<defs><linearGradient id="xm-tree-g" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#2FBF78"/><stop offset="100%" stop-color="#0E5A3A"/>' +
        '</linearGradient></defs>' +
        '<path d="M80 22 L120 70 H40 Z" fill="url(#xm-tree-g)"/>' +
        '<path d="M80 46 L132 104 H28 Z" fill="url(#xm-tree-g)"/>' +
        '<path d="M80 74 L146 140 H14 Z" fill="url(#xm-tree-g)"/>' +
        '<rect x="70" y="140" width="20" height="34" rx="2" fill="#6B3A1E"/>' +
        '<polygon fill="#FFD166" points="80,5 82.12,11.09 88.56,11.22 83.42,15.11 85.29,21.28 80,17.6 74.71,21.28 76.58,15.11 71.44,11.22 77.88,11.09"/>' +
        '<g>' +
        '<circle class="coh-xm-tree-light" cx="66" cy="58" r="3" fill="#FFD166"/>' +
        '<circle class="coh-xm-tree-light" cx="94" cy="60" r="3" fill="#E63B2E"/>' +
        '<circle class="coh-xm-tree-light" cx="60" cy="90" r="3" fill="#E63B2E"/>' +
        '<circle class="coh-xm-tree-light" cx="100" cy="92" r="3" fill="#FFD166"/>' +
        '<circle class="coh-xm-tree-light" cx="44" cy="124" r="3" fill="#E63B2E"/>' +
        '<circle class="coh-xm-tree-light" cx="116" cy="124" r="3" fill="#FFD166"/>' +
        '<circle class="coh-xm-tree-light" cx="80" cy="114" r="3" fill="#8FD3FF"/>' +
        '<circle class="coh-xm-tree-light" cx="60" cy="136" r="3" fill="#FFD166"/>' +
        '<circle class="coh-xm-tree-light" cx="100" cy="136" r="3" fill="#E63B2E"/>' +
        '</g>' +
        '</svg>'
      );
    }

    function xmGift(body, lid) {
      return (
        '<svg class="coh-xm-gift-svg" viewBox="0 0 80 70" xmlns="' + xmNs + '">' +
        '<rect x="6" y="28" width="68" height="40" rx="4" fill="' + body + '"/>' +
        '<rect x="3" y="18" width="74" height="15" rx="3" fill="' + lid + '"/>' +
        '<rect x="36" y="18" width="8" height="50" fill="#FFD166"/>' +
        '<path d="M40 18C30 4 18 6 22 14C25 19 34 18 40 18ZM40 18C50 4 62 6 58 14C55 19 46 18 40 18Z" fill="#FFD166"/>' +
        '</svg>'
      );
    }

    var xmCane =
      '<svg class="coh-xm-cane-svg" viewBox="0 0 40 120" xmlns="' + xmNs + '">' +
      '<path d="M6 110V24A12 12 0 0 1 30 24V34" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M6 110V24A12 12 0 0 1 30 24V34" fill="none" stroke="#E63B2E" stroke-width="9" stroke-dasharray="7 7"/>' +
      '</svg>';

    var bigStar =
      '<svg class="coh-xm-star-svg" viewBox="0 0 100 100" xmlns="' + xmNs + '">' +
      '<polygon fill="#FFE7A3" points="50,6 61.17,36.63 93.75,37.79 68.07,57.87 77.04,89.22 50,71 22.96,89.22 31.93,57.87 6.25,37.79 38.83,36.63"/>' +
      '</svg>';

    function xmFirework(offset) {
      var lines = '';
      for (var f = 0; f < 12; f++) {
        var a = (f * Math.PI) / 6;
        lines +=
          '<line x1="0" y1="0" x2="' + (Math.cos(a) * 44).toFixed(2) + '" y2="' + (Math.sin(a) * 44).toFixed(2) +
          '" stroke="' + xmColors[(f + offset) % 4] + '" stroke-width="2.4" stroke-linecap="round"/>';
      }
      return (
        '<svg class="coh-xm-fw-svg" viewBox="-50 -50 100 100" xmlns="' + xmNs + '">' + lines +
        '<circle r="3" fill="#FFF3C4"/></svg>'
      );
    }

    // Reindeer, facing right. Drawn in a 100x80 box, placed with translate + scale.
    function xmReindeer(x, y, s) {
      return (
        '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<g fill="none" stroke="#6b3d1c" stroke-width="4" stroke-linecap="round">' +
        '<path d="M30 50 L27 74"/><path d="M38 52 L40 76"/><path d="M54 52 L53 76"/><path d="M62 50 L65 74"/>' +
        '</g>' +
        '<ellipse cx="44" cy="40" rx="24" ry="12" fill="#8B5A2B"/>' +
        '<path d="M58 34 L66 22 L74 20 L78 26 L70 36 Z" fill="#8B5A2B"/>' +
        '<ellipse cx="74" cy="24" rx="8" ry="6" fill="#8B5A2B"/>' +
        '<path d="M18 36 Q12 40 15 46 Q19 42 21 40 Z" fill="#6b3d1c"/>' +
        '<path d="M68 20 L64 8 M64 8 L58 4 M64 8 L68 2 M74 18 L80 10 M80 10 L86 6 M80 10 L82 2" fill="none" stroke="#D9B68A" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="80" cy="26" r="2.6" fill="#E63B2E"/>' +
        '<circle cx="76" cy="22" r="1.2" fill="#1a0c06"/>' +
        '</g>'
      );
    }

    // Santa riding a red sleigh, drawn at horizontal offset x.
    function xmSantaSleigh(x) {
      return (
        '<g transform="translate(' + x + ' 0)">' +
        '<path d="M4 50 H100 Q106 50 102 64 Q98 76 84 76 H20 Q4 72 4 50 Z" fill="#D42424"/>' +
        '<rect x="0" y="48" width="108" height="5" rx="2" fill="#FFFFFF"/>' +
        '<path d="M2 84 Q52 92 106 80" fill="none" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="40" rx="15" ry="15" fill="#D42424"/>' +
        '<rect x="36" y="49" width="30" height="5" fill="#1a0c06"/>' +
        '<circle cx="50" cy="20" r="9" fill="#F5C9A0"/>' +
        '<path d="M41 18 Q44 36 50 34 Q56 36 59 18 Q50 24 41 18 Z" fill="#FFFFFF"/>' +
        '<path d="M40 14 Q48 -6 66 4 L62 14 Z" fill="#D42424"/>' +
        '<rect x="39" y="12" width="26" height="5" rx="2" fill="#FFFFFF"/>' +
        '<circle cx="66" cy="4" r="3.5" fill="#FFFFFF"/>' +
        '<circle cx="46" cy="20" r="1.2" fill="#1a0c06"/><circle cx="54" cy="20" r="1.2" fill="#1a0c06"/>' +
        '</g>'
      );
    }

    var xmFlyer =
      '<svg class="coh-xm-flyer-svg" viewBox="0 0 230 100" xmlns="' + xmNs + '">' +
      '<path d="M100 42 Q110 46 120 52" fill="none" stroke="rgba(60,30,10,.75)" stroke-width="1.6"/>' +
      xmReindeer(0, 22, 0.7) +
      xmReindeer(44, 28, 0.7) +
      xmSantaSleigh(118) +
      '</svg>';

    var xmLayer = document.createElement('div');
    xmLayer.className = 'coh-christmas-decor';
    xmLayer.setAttribute('aria-hidden', 'true');
    xmLayer.innerHTML =
      '<div class="coh-xm-vignette"></div>' +
      '<div class="coh-xm-aurora"></div>' +
      '<div class="coh-xm-garland">' +
      '<svg class="coh-xm-wire" viewBox="0 0 100 48" preserveAspectRatio="none" xmlns="' + xmNs + '">' +
      '<path d="' + wire + '" vector-effect="non-scaling-stroke"/></svg>' +
      bulbs +
      '</div>' +
      '<div class="coh-xm-star">' + bigStar + '</div>' +
      '<div class="coh-xm-fw coh-xm-fw-a">' + xmFirework(0) + '</div>' +
      '<div class="coh-xm-fw coh-xm-fw-b">' + xmFirework(2) + '</div>' +
      '<div class="coh-xm-tree">' + xmTree() + '</div>' +
      '<div class="coh-xm-gift coh-xm-gift-a">' + xmGift('#1F8A4C', '#FFFFFF') + '</div>' +
      '<div class="coh-xm-gift coh-xm-gift-b">' + xmGift('#FFFFFF', '#E63B2E') + '</div>' +
      '<div class="coh-xm-cane">' + xmCane + '</div>' +
      '<div class="coh-xm-flyer">' + xmFlyer + '</div>' +
      '<div class="coh-xm-snowfield">' + snow + '</div>';

    document.body.appendChild(xmLayer);

    requestAnimationFrame(function () {
      document.body.classList.add('coh-christmas-ready');
    });
  }

  /* ---------- Halloween visual theme (does not touch promo bar) ---------- */
  if (!halloweenActive) return;

  document.documentElement.classList.add('coh-halloween');
  document.body.classList.add('coh-halloween-on');

  var hwUid = 0;

  function pumpkin() {
    var id = 'hw-p' + ++hwUid;
    return (
      '<svg class="coh-hw-pumpkin-svg" viewBox="0 0 80 108" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<radialGradient id="' + id + '" cx="42%" cy="38%" r="68%">' +
      '<stop offset="0%" stop-color="#FFD089"/>' +
      '<stop offset="42%" stop-color="#F97316"/>' +
      '<stop offset="100%" stop-color="#9A3412"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<line x1="40" y1="2" x2="40" y2="16" stroke="rgba(255,196,120,.55)" stroke-width="1.5"/>' +
      '<path d="M40 16c-3 0-5 4-3 8 4-2 7-1 9 2 2-6-1-10-6-10z" fill="#3F6B32"/>' +
      '<ellipse cx="24" cy="58" rx="16" ry="26" fill="url(#' + id + ')"/>' +
      '<ellipse cx="40" cy="56" rx="18" ry="30" fill="url(#' + id + ')"/>' +
      '<ellipse cx="56" cy="58" rx="16" ry="26" fill="url(#' + id + ')"/>' +
      '<path d="M40 30c2 18 2 36 0 52" stroke="rgba(120,30,8,.35)" stroke-width="1.4" fill="none"/>' +
      '<path d="M28 48l6 9h-11zM52 48l5 9h-11z" fill="#1C0A06"/>' +
      '<path d="M30 70c3 6 6 8 10 8s7-2 10-8c-3 3-6 4-10 4s-7-1-10-4z" fill="#1C0A06"/>' +
      '<ellipse class="coh-hw-pumpkin-glow" cx="40" cy="60" rx="8" ry="12" fill="#FFE7B0" opacity=".45"/>' +
      '</svg>'
    );
  }

  function bat() {
    return (
      '<svg class="coh-hw-bat-svg" viewBox="0 0 120 48" xmlns="http://www.w3.org/2000/svg">' +
      '<path fill="#120814" d="M60 26c-1-6-4-10-7-12-10 2-24 3-38 0 8 5 14 9 16 16-7 2-16 8-24 9 11-2 19-2 27-7 2 6 6 10 11 12 2-4 3-10 3-15 0 5 1 11 3 15 5-2 9-6 11-12 8 5 16 5 27 7-8-1-17-7-24-9 2-7 8-11 16-16-14 3-28 2-38 0-3 2-6 6-7 12z"/>' +
      '</svg>'
    );
  }

  function ghost() {
    return (
      '<svg class="coh-hw-ghost-svg" viewBox="0 0 64 84" xmlns="http://www.w3.org/2000/svg">' +
      '<path fill="rgba(255,246,236,.88)" d="M32 4C16 4 6 18 6 34v40c4-7 7-7 10 0s6 7 10 0 6-7 10 0 6 7 10 0 6-7 10 0 6 7 8 0V34C64 18 52 4 32 4z"/>' +
      '<ellipse cx="24" cy="36" rx="4" ry="5.5" fill="#1A1024"/>' +
      '<ellipse cx="42" cy="36" rx="4" ry="5.5" fill="#1A1024"/>' +
      '<ellipse cx="25" cy="35" rx="1.3" ry="1.6" fill="#fff" opacity=".7"/>' +
      '<ellipse cx="43" cy="35" rx="1.3" ry="1.6" fill="#fff" opacity=".7"/>' +
      '<ellipse cx="32" cy="48" rx="3" ry="4" fill="#1A1024" opacity=".28"/>' +
      '</svg>'
    );
  }

  function web() {
    return (
      '<svg class="coh-hw-web-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
      '<g fill="none" stroke="rgba(236,220,255,.42)" stroke-width="1.15">' +
      '<path d="M4 4h188M4 4v188M4 4l188 188M4 4l188 96M4 4l96 188"/>' +
      '<path d="M36 10c28 20 32 46 16 72"/>' +
      '<path d="M70 16c34 32 34 74 8 112"/>' +
      '<path d="M112 24c32 46 22 98-10 140"/>' +
      '<path d="M156 40c16 52 4 96-28 132"/>' +
      '</g></svg>'
    );
  }

  var starSpots = [
    [5, 8], [8, 18], [4, 29], [12, 38], [6, 49], [14, 58], [5, 67], [10, 78], [7, 88],
    [18, 12], [24, 26], [20, 44], [28, 62], [22, 84], [34, 8], [36, 36], [30, 72],
    [42, 18], [46, 52], [40, 90], [54, 28], [58, 66], [66, 14], [70, 48]
  ];
  var stars = '';
  var i;
  for (i = 0; i < starSpots.length; i++) {
    var big = i % 5 === 0 ? ' coh-hw-star-lg' : '';
    stars +=
      '<span class="coh-hw-star' + big + '" style="top:' + starSpots[i][0] + '%;left:' + starSpots[i][1] + '%"></span>';
  }

  var batSpecs = [
    ['14%', '92px', '16s', '-1s'],
    ['32%', '58px', '21s', '-7s'],
    ['52%', '74px', '18s', '-12s'],
    ['22%', '44px', '25s', '-4s'],
    ['68%', '64px', '20s', '-15s']
  ];
  var bats = '';
  for (i = 0; i < batSpecs.length; i++) {
    var b = batSpecs[i];
    bats +=
      '<div class="coh-hw-bat" style="--y:' + b[0] + ';--s:' + b[1] + ';--d:' + b[2] + ';--delay:' + b[3] + '">' +
      bat() + '</div>';
  }

  var ghostSpecs = [
    ['8%', '46px', '26s', '0s'],
    ['28%', '62px', '32s', '-8s'],
    ['58%', '40px', '24s', '-14s'],
    ['78%', '54px', '30s', '-4s']
  ];
  var ghosts = '';
  for (i = 0; i < ghostSpecs.length; i++) {
    var g = ghostSpecs[i];
    ghosts +=
      '<div class="coh-hw-ghost" style="--x:' + g[0] + ';--s:' + g[1] + ';--d:' + g[2] + ';--delay:' + g[3] + '">' +
      ghost() + '</div>';
  }

  var layer = document.createElement('div');
  layer.className = 'coh-halloween-decor';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="coh-hw-vignette"></div>' +
    '<div class="coh-hw-aurora"></div>' +
    '<div class="coh-hw-stars">' + stars + '</div>' +
    '<div class="coh-hw-moon-wrap">' +
    '<span class="coh-hw-moon-glow"></span>' +
    '<span class="coh-hw-moon"></span>' +
    '</div>' +
    '<div class="coh-hw-web coh-hw-web-a">' + web() + '</div>' +
    '<div class="coh-hw-web coh-hw-web-b">' + web() + '</div>' +
    '<div class="coh-hw-spider" aria-hidden="true">' +
    '<span class="coh-hw-thread"></span>' +
    '<svg viewBox="0 0 36 28" xmlns="http://www.w3.org/2000/svg">' +
    '<g fill="none" stroke="#1A1020" stroke-width="1.3" stroke-linecap="round">' +
    '<path d="M14 10C6 4 2 2 0 1M14 12C4 12 1 16-1 22M15 16C8 22 6 26 4 30"/>' +
    '<path d="M22 10C30 4 34 2 36 1M22 12C32 12 35 16 37 22M21 16C28 22 30 26 32 30"/>' +
    '</g>' +
    '<ellipse cx="18" cy="16" rx="5" ry="6" fill="#1A1020"/>' +
    '<circle cx="18" cy="10" r="3.4" fill="#1A1020"/>' +
    '</svg></div>' +
    '<div class="coh-hw-pumpkin coh-hw-pumpkin-a">' + pumpkin() + '</div>' +
    '<div class="coh-hw-pumpkin coh-hw-pumpkin-b">' + pumpkin() + '</div>' +
    '<div class="coh-hw-pumpkin coh-hw-pumpkin-c">' + pumpkin() + '</div>' +
    '<div class="coh-hw-pumpkin coh-hw-pumpkin-d">' + pumpkin() + '</div>' +
    '<div class="coh-hw-bats">' + bats + '</div>' +
    '<div class="coh-hw-ghosts">' + ghosts + '</div>' +
    '<span class="coh-hw-fog coh-hw-fog-a"></span>' +
    '<span class="coh-hw-fog coh-hw-fog-b"></span>';

  document.body.appendChild(layer);

  requestAnimationFrame(function () {
    document.body.classList.add('coh-halloween-ready');
  });
})();
