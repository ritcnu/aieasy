// ===== Meta Pixel + Google Analytics 4 แบบขอความยินยอมก่อน (PDPA) =====
// - ยังไม่ตัดสินใจ: แสดงแบนเนอร์ เก็บ event ไว้ในคิว (ยังไม่ส่งออกไปไหน)
// - กด "ยอมรับ": โหลด Pixel + GA4 แล้วส่ง event ในคิว
// - กด "เฉพาะที่จำเป็น": ไม่โหลดเครื่องมือวัดผล ทิ้งคิว
// - เปลี่ยนใจได้ที่หน้า privacy.html (ปุ่ม "ตั้งค่าคุกกี้") หรือเรียก window.aieasyCookieSettings()
(function () {
  var C = window.AIEASY || {};
  var KEY = 'aieasy_cookie_consent';   // ค่า: 'granted' / 'denied'
  var GA_MAP = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
  var queue = [], loaded = false;

  function getConsent() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  // ส่ง event ไปทั้งสองที่ (เรียกเมื่อโหลดเครื่องมือแล้วเท่านั้น)
  function send(name, params) {
    params = params || {};
    try { if (window.fbq) fbq('track', name, params); } catch (e) {}
    try {
      if (window.gtag) gtag('event', GA_MAP[name] || name, {
        currency: params.currency || 'THB', value: params.value, transaction_id: params.order_id
      });
    } catch (e) {}
  }

  // โหลด Pixel / GA4 (เฉพาะที่ใส่ ID ไว้ใน config.js)
  function loadTrackers() {
    if (loaded) return; loaded = true;
    if (C.META_PIXEL_ID) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', C.META_PIXEL_ID);
      fbq('track', 'PageView');
    }
    if (C.GA4_ID) {
      var s = document.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.GA4_ID; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', C.GA4_ID);
    }
    while (queue.length) { var q = queue.shift(); send(q[0], q[1]); }
  }

  // ฟังก์ชันที่หน้าเว็บเรียกใช้: track('Purchase', {...})
  window.track = function (name, params) {
    var c = getConsent();
    if (c === 'granted') { loadTrackers(); send(name, params); }
    else if (c !== 'denied' && queue.length < 50) queue.push([name, params]);   // รอการตัดสินใจ
  };

  // ---------- แบนเนอร์ ----------
  function hideBanner() { var b = document.getElementById('aieasy-cookie'); if (b) b.parentNode.removeChild(b); }

  function showBanner() {
    if (document.getElementById('aieasy-cookie')) return;
    var css = document.createElement('style');
    css.textContent =
      '#aieasy-cookie{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:760px;margin:0 auto;' +
      'background:#0E1733;color:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25);' +
      'font:14px/1.6 "IBM Plex Sans Thai",sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap}' +
      '#aieasy-cookie p{margin:0;flex:1 1 320px}#aieasy-cookie a{color:#FFB38A}' +
      '#aieasy-cookie .ck-btns{display:flex;gap:8px;flex-wrap:wrap}' +
      '#aieasy-cookie button{font:inherit;font-weight:600;border-radius:10px;padding:9px 16px;cursor:pointer;border:1px solid #FF6B2C}' +
      '#aieasy-cookie .ck-yes{background:#FF6B2C;color:#fff}#aieasy-cookie .ck-no{background:transparent;color:#fff;border-color:#5B6383}';
    document.head.appendChild(css);
    var box = document.createElement('div');
    box.id = 'aieasy-cookie'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'การใช้คุกกี้');
    box.innerHTML = '<p>🍪 เว็บไซต์นี้ใช้คุกกี้ที่จำเป็นต่อการสั่งซื้อ และขออนุญาตใช้คุกกี้วัดผล (Meta Pixel, Google Analytics) ' +
      'เพื่อดูสถิติการเข้าชมและปรับปรุงโฆษณา คุณเลือกได้ และเปลี่ยนใจภายหลังได้ที่ <a href="privacy.html">นโยบายความเป็นส่วนตัว</a></p>' +
      '<div class="ck-btns"><button type="button" class="ck-no">เฉพาะที่จำเป็น</button>' +
      '<button type="button" class="ck-yes">ยอมรับทั้งหมด</button></div>';
    box.querySelector('.ck-yes').onclick = function () { setConsent('granted'); hideBanner(); loadTrackers(); };
    box.querySelector('.ck-no').onclick = function () { setConsent('denied'); queue = []; hideBanner(); };
    document.body.appendChild(box);
  }

  // เปิดแบนเนอร์อีกครั้ง (ใช้ในหน้า privacy.html)
  window.aieasyCookieSettings = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (loaded) { location.reload(); return; }   // เคยโหลดเครื่องมือแล้ว รีโหลดหน้าเพื่อเริ่มใหม่
    showBanner();
  };

  var c = getConsent();
  if (c === 'granted') loadTrackers();
  else if (c !== 'denied') {
    if (document.body) showBanner();
    else document.addEventListener('DOMContentLoaded', showBanner);
  }
})();
