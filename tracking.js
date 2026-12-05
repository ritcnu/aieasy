// โหลด Meta Pixel และ Google Analytics 4 เฉพาะเมื่อใส่ ID ใน config.js แล้ว
(function () {
  var C = window.AIEASY || {};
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
  // ส่ง event ไปทั้งสองที่ในคำสั่งเดียว
  // ชื่อ event ฝั่ง Meta: ViewContent, AddToCart, InitiateCheckout, Purchase
  var GA_MAP = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
  window.track = function (name, params) {
    params = params || {};
    try { if (window.fbq) fbq('track', name, params); } catch (e) {}
    try {
      if (window.gtag) gtag('event', GA_MAP[name] || name, {
        currency: params.currency || 'THB', value: params.value, transaction_id: params.order_id
      });
    } catch (e) {}
  };
})();
