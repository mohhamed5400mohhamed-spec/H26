const FONT_STYLESHEETS: Record<string, string> = {
  Almarai: 'https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&display=swap',
  Amiri: 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&display=swap',
  'Aref Ruqaa': 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&display=swap',
  'Noto Naskh Arabic': 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap',
  Tajawal: 'https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;900&display=swap'
};

const ALL_SECONDARY_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Almarai:wght@300;400;700;800&family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Tajawal:wght@300;400;500;700;900&display=swap';

const loadedFontKeys = new Set<string>(['Cairo', 'Inter']);

function injectStylesheet(key: string, href: string) {
  if (typeof document === 'undefined') return;
  if (loadedFontKeys.has(key) || loadedFontKeys.has('__ALL_SECONDARY__')) return;
  if (document.querySelector(`link[data-chathassan-font="${key}"]`)) {
    loadedFontKeys.add(key);
    return;
  }
  loadedFontKeys.add(key);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.setAttribute('data-chathassan-font', key);
  document.head.appendChild(link);
}

/**
 * Loads a secondary Arabic Google Font stylesheet lazily only when actively selected.
 */
export function ensureFontLoaded(fontId?: string | null): void {
  if (!fontId) return;
  const clean = fontId.trim();
  const href = FONT_STYLESHEETS[clean];
  if (href) {
    injectStylesheet(clean, href);
  }
}

/**
 * Loads all secondary decorative Arabic fonts when the user opens the Theme/Font customization studio.
 */
export function ensureAllDecorativeFontsLoaded(): void {
  injectStylesheet('__ALL_SECONDARY__', ALL_SECONDARY_FONTS_URL);
}
