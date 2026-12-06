/* Aurelia Floral Theme Engine — semantic design tokens */
:root {
  color-scheme: light;
  --af-theme-page: #F8FAFC;
  --af-theme-surface: #FFFFFF;
  --af-theme-surfaceSoft: #F1F5F9;
  --af-theme-text: #1E293B;
  --af-theme-muted: #64748B;
  --af-theme-primary: #0B192C;
  --af-theme-accent: #C5A059;
  --af-theme-accentStrong: #D4AF37;
  --af-theme-border: rgba(15, 23, 42, .10);
  --af-theme-shadow: rgba(11, 25, 44, .10);
}
html[data-theme="tet"] body {
  background-color: var(--af-theme-page);
  color: var(--af-theme-text);
}
html[data-theme="tet"] body > header,
html[data-theme="tet"] body header.site-header {
  border-color: var(--af-theme-border);
}
html[data-theme="tet"] .bg-slate-50 { background-color: var(--af-theme-page) !important; }
html[data-theme="tet"] .text-slate-800,
html[data-theme="tet"] .text-slate-900 { color: var(--af-theme-text) !important; }
html[data-theme="tet"] .bg-white { background-color: var(--af-theme-surface) !important; }
html[data-theme="tet"] .border-slate-200,
html[data-theme="tet"] .border-gray-200 { border-color: var(--af-theme-border) !important; }
html[data-theme="tet"] .text-\\[\\#0B192C\\] { color: var(--af-theme-primary) !important; }
html[data-theme="tet"] .bg-\\[\\#0B192C\\] { background-color: var(--af-theme-primary) !important; }
html[data-theme="tet"] a:focus-visible,
html[data-theme="tet"] button:focus-visible {
  outline-color: var(--af-theme-accentStrong);
}
@media (prefers-reduced-motion: reduce) {
  html[data-theme] *, html[data-theme] *::before, html[data-theme] *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
