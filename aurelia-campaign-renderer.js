(function (global) {
  'use strict';

  const THEMES = Object.freeze({
    'black-friday': { label: 'Noir atelier', layout: 'noir', eyebrow: 'Aurelia private edit' },
    tet: { label: 'Tết floral edit', layout: 'festival', eyebrow: 'Xuân nở trong sắc lụa' },
    valentine: { label: 'Valentine floral edit', layout: 'romance', eyebrow: 'Aurelia · with love' },
    'march-8': { label: 'Gift atelier · 8/3', layout: 'portrait', eyebrow: 'A gift in bloom' },
    'october-20': { label: 'Botanical edit · 20/10', layout: 'botanical', eyebrow: 'Dành tặng nét dịu dàng' },
    christmas: { label: 'Noël floral edit', layout: 'noel', eyebrow: 'Season of giving' },
    summer: { label: 'Summer floral edit', layout: 'summer', eyebrow: 'Aurelia summer garden' },
    signature: { label: 'Aurelia signature', layout: 'signature', eyebrow: 'Aurelia Floral · curated in bloom' }
  });

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImageSource(value) {
    const source = String(value == null ? '' : value).trim();
    if (!source || source.length > 2048 || /[\u0000-\u0020]/.test(source)) return '';
    if (/^https:\/\//i.test(source)) return source;
    if (/^(?:\.\/)?images\/[A-Za-z0-9._/%-]+(?:\?[A-Za-z0-9._~!$&'()*+,;=:@%/?#-]*)?$/i.test(source)) return source;
    if (/^\/images\/[A-Za-z0-9._/%-]+(?:\?[A-Za-z0-9._~!$&'()*+,;=:@%/?#-]*)?$/i.test(source)) return source;
    return '';
  }

  function safeId(value) {
    return String(value || 'campaign').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64) || 'campaign';
  }

  function renderProduct(product) {
    const image = safeImageSource(product.image);
    const sku = escapeHtml(product.sku || 'Aurelia Floral');
    const name = escapeHtml(product.name || 'Mẫu hoa Aurelia');
    const alt = escapeHtml(product.imageAlt || product.name || 'Mẫu hoa nghệ thuật Aurelia Floral');
    const category = escapeHtml(product.category || 'Hoa nghệ thuật');
    const before = escapeHtml(product.priceBefore || '');
    const current = escapeHtml(product.priceNow || '');
    const offer = escapeHtml(product.discountLabel || '');
    const productId = escapeHtml(product.id || product.sku || '');
    const imageMarkup = image
      ? '<img src="' + escapeHtml(image) + '" alt="' + alt + '" loading="lazy" decoding="async">'
      : '<span class="ac-product-image-fallback" aria-hidden="true"></span>';

    return '<article class="ac-product-card"><a class="ac-product-link" href="#san-pham" data-campaign-product-id="' + productId + '" aria-label="Xem chi tiết ' + name + '"><div class="ac-product-image">' + imageMarkup + '</div><div class="ac-product-copy"><span class="ac-product-meta">' + sku + ' · ' + category + '</span><h3>' + name + '</h3><div class="ac-product-price">' + (before ? '<del>' + before + '</del>' : '') + (current ? '<strong>' + current + '</strong>' : '') + (offer ? '<span>' + offer + '</span>' : '') + '</div><span class="ac-product-cta">Xem mẫu <span aria-hidden="true">→</span></span></div></a></article>';
  }

  function render(campaign, products, options) {
    const data = campaign || {};
    const opts = options || {};
    const themeId = Object.prototype.hasOwnProperty.call(THEMES, data.themeId) ? data.themeId : 'signature';
    const theme = THEMES[themeId];
    const items = Array.isArray(products) ? products : [];
    const firstImageProduct = items.find(function (item) { return safeImageSource(item.image); });
    const heroImage = safeImageSource(data.heroImage) || safeImageSource(firstImageProduct && firstImageProduct.image) || safeImageSource(data.fallbackImage);
    const decorImage = safeImageSource(data.decorImage);
    const id = safeId(opts.instanceId || data.id || 'campaign');
    const title = escapeHtml(data.name || 'Bộ sưu tập theo mùa');
    const description = escapeHtml(data.description || 'Những thiết kế hoa nghệ thuật được tuyển chọn riêng cho mùa này.');
    const discount = escapeHtml(data.discountLabel || 'Ưu đãi mùa vụ');
    const heroAlt = escapeHtml(data.heroAlt || (firstImageProduct && firstImageProduct.name) || 'Bình hoa lụa nghệ thuật Aurelia Floral');
    const heroCaption = escapeHtml(data.heroCaption || (firstImageProduct && firstImageProduct.name) || 'Aurelia Floral · hoa nghệ thuật');
    const schedule = escapeHtml(data.scheduleLabel || '');
    const status = escapeHtml(data.statusLabel || '');
    const imageMarkup = heroImage
      ? '<img class="ac-hero-image" src="' + escapeHtml(heroImage) + '" alt="' + heroAlt + '" loading="lazy" decoding="async">'
      : '<div class="ac-hero-image-fallback" role="img" aria-label="Ảnh chiến dịch chưa được chọn"></div>';
    const decorMarkup = decorImage
      ? '<img class="ac-decor-image" src="' + escapeHtml(decorImage) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">'
      : '';
    const productsMarkup = items.length
      ? items.map(renderProduct).join('')
      : '<p class="ac-products-empty">Các mẫu hoa áp dụng sẽ xuất hiện tại đây.</p>';
    const previewClass = opts.preview ? ' ac-preview-mode' : '';

    return '<section class="aurelia-campaign-landing ac-layout-' + theme.layout + previewClass + '" data-theme-id="' + themeId + '" data-campaign-id="' + id + '" aria-labelledby="' + id + '-title">' +
      '<div class="ac-season-line"><span>' + escapeHtml(theme.eyebrow) + '</span><span class="ac-season-line-rule" aria-hidden="true"></span><span>AURELIA FLORAL</span></div>' +
      '<div class="ac-hero"><div class="ac-hero-copy"><p class="ac-hero-kicker">' + escapeHtml(theme.label) + '</p><span class="ac-discount-label">' + discount + '</span><h2 id="' + id + '-title">' + title + '</h2><p class="ac-description">' + description + '</p><a class="ac-primary-link" href="#san-pham" data-campaign-cta>Khám phá bộ sưu tập <span aria-hidden="true">→</span></a></div>' +
      '<figure class="ac-hero-media">' + imageMarkup + '<figcaption>' + heroCaption + '</figcaption>' + decorMarkup + '</figure></div>' +
      '<div class="ac-campaign-meta">' + (schedule ? '<span>' + schedule + '</span>' : '') + (status ? '<span>' + status + '</span>' : '') + '</div>' +
      '<div class="ac-products-heading"><div><p>THE SEASONAL EDIT</p><h3>Hoa được tuyển chọn cho dịp này</h3></div><span>' + items.length + ' mẫu</span></div>' +
      '<div class="ac-products-grid">' + productsMarkup + '</div></section>';
  }

  global.AureliaCampaignRenderer = Object.freeze({ themes: THEMES, render: render, safeImageSource: safeImageSource });
})(window);
