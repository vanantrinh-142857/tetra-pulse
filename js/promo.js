// ===== MODULE: PROMO — thẻ quảng cáo EASYPDF (song ngữ, có mã QR). Phụ thuộc: I18N =====
// API: Promo.html(variant) -> chuỗi HTML của thẻ; Promo.URL
// variant: 'promo-in' (trong sân khấu 1080×2400, cỡ chữ 30px) | 'promo-side' (cột bên desktop, 14px)
(function (root) {
  const URL = 'https://play.google.com/store/apps/details?id=com.PDF.easypdf';
  const QR = 'assets/promo/easypdf_qr.jpg';
  const t = k => root.I18N.t(k);

  function html(variant) {
    return `<a class="promo ${variant || ''}" href="${URL}" target="_blank" rel="noopener noreferrer">
      <div class="promo-tag">${t('ad_tag')}</div>
      <div class="promo-body">
        <img src="${QR}" alt="QR EasyPDF">
        <div><h4>${t('ad_name')}</h4><p>${t('ad_tagline')}</p></div>
      </div>
      <ul><li>${t('ad_f1')}</li><li>${t('ad_f2')}</li><li>${t('ad_f3')}</li><li>${t('ad_f4')}</li></ul>
      <div class="promo-cta">${t('ad_cta')}</div>
      <div class="promo-scan">${t('ad_scan')}</div>
    </a>`;
  }
  root.Promo = { URL, html };
})(window);
