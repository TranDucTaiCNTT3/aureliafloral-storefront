/* Aurelia Floral Theme Engine
 * Presentation-only layer. Does not modify product prices, cart, checkout or orders.
 * Timezone: Asia/Ho_Chi_Minh. Configure TET schedule through the admin integration later.
 */
(function (window, document) {
  'use strict';

  const STORAGE_KEY = 'aurelia_theme_preference_v1';
  const CONFIG = Object.freeze({
    timezone: 'Asia/Ho_Chi_Minh',
    defaultTheme: 'default',
    // Intentionally empty until an administrator configures real event dates.
    events: []
  });

  const THEMES = Object.freeze({
    default: {
      id: 'default',
      label: 'Aurelia Classic',
      tokens: {
        page: '#F8FAFC', surface: '#FFFFFF', surfaceSoft: '#F1F5F9',
        text: '#1E293B', muted: '#64748B', primary: '#0B192C',
        accent: '#C5A059', accentStrong: '#D4AF37',
        border: 'rgba(15, 23, 42, .10)', shadow: 'rgba(11, 25, 44, .10)'
      }
    },
    tet: {
      id: 'tet',
      label: 'Aurelia Tết',
      tokens: {
        page: '#FFF8F0', surface: '#FFFCF8', surfaceSoft: '#F7EDE3',
        text: '#38251F', muted: '#80685D', primary: '#641B2A',
        accent: '#C5A059', accentStrong: '#D4AF37',
        border: 'rgba(100, 27, 42, .14)', shadow: 'rgba(75, 25, 30, .12)'
      }
    }
  });

  function readPreference() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { mode: 'AUTO', themeId: null, expiresAt: null };
      const value = JSON.parse(raw);
      if (!value || !['AUTO', 'MANUAL', 'DISABLED'].includes(value.mode)) {
        return { mode: 'AUTO', themeId: null, expiresAt: null };
      }
      if (value.expiresAt && Date.now() >= Number(value.expiresAt)) {
        window.localStorage.removeItem(STORAGE_KEY);
        return { mode: 'AUTO', themeId: null, expiresAt: null };
      }
      return value;
    } catch (_) {
      return { mode: 'AUTO', themeId: null, expiresAt: null };
    }
  }

  function getScheduledTheme(now) {
    const current = now || Date.now();
    const active = CONFIG.events
      .filter(event => event && event.enabled && event.themeId &&
        Number.isFinite(Date.parse(event.startAt)) &&
        Number.isFinite(Date.parse(event.endAt)) &&
        current >= Date.parse(event.startAt) && current <= Date.parse(event.endAt))
      .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));
    return active.length && THEMES[active[0].themeId]
      ? active[0].themeId : CONFIG.defaultTheme;
  }

  function apply(themeId) {
    const theme = THEMES[themeId] || THEMES[CONFIG.defaultTheme];
    const root = document.documentElement;
    root.dataset.theme = theme.id;
    root.dataset.themeLabel = theme.label;
    Object.keys(theme.tokens).forEach(key => {
      root.style.setProperty('--af-theme-' + key, theme.tokens[key]);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme.tokens.primary);
    window.dispatchEvent(new CustomEvent('aurelia:themechange', {
      detail: { themeId: theme.id, label: theme.label }
    }));
    return theme.id;
  }

  function resolve() {
    const preference = readPreference();
    if (preference.mode === 'DISABLED') return apply(CONFIG.defaultTheme);
    if (preference.mode === 'MANUAL' && THEMES[preference.themeId]) {
      return apply(preference.themeId);
    }
    return apply(getScheduledTheme());
  }

  function setMode(mode, themeId, expiresAt) {
    if (!['AUTO', 'MANUAL', 'DISABLED'].includes(mode)) {
      throw new Error('Chế độ theme không hợp lệ.');
    }
    if (mode === 'MANUAL' && !THEMES[themeId]) {
      throw new Error('Theme không tồn tại.');
    }
    const preference = { mode, themeId: mode === 'MANUAL' ? themeId : null,
      expiresAt: expiresAt ? new Date(expiresAt).getTime() : null };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preference));
    } catch (_) {
      throw new Error('Không thể lưu lựa chọn theme trên trình duyệt này.');
    }
    return resolve();
  }

  window.AureliaThemeEngine = Object.freeze({
    version: '1.0.0',
    getThemes: () => Object.keys(THEMES).map(id => ({
      id, label: THEMES[id].label
    })),
    getState: () => {
      const preference = readPreference();
      return { mode: preference.mode, themeId: document.documentElement.dataset.theme ||
        CONFIG.defaultTheme, scheduledThemeId: getScheduledTheme() };
    },
    setMode,
    reset: () => setMode('AUTO'),
    preview: themeId => {
      if (!THEMES[themeId]) throw new Error('Theme không tồn tại.');
      return apply(themeId);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', resolve, { once: true });
  } else {
    resolve();
  }
})(window, document);
