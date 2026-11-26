/**
 * Compact `localStorage` preferences store (`2–5KB` budget).
 * Stores non-sensitive display/UI state:
 * - username, displayName, avatarUrl (HTTP/Cloudinary 100x100 URL only, never data: URIs)
 * - lastRoom, nightMode, theme, font preferences, wallpaper, bubbleStyle, colors, sound/comfort prefs
 *
 * Authentication tokens (`token`, `userId`) are NEVER stored in localStorage;
 * they reside exclusively in `HttpOnly` + `Secure` cookies managed by the server.
 */

const PREFS_KEY = 'hassanpro_user_prefs';
const MAX_PREFS_BYTES = 4600; // Strictly keep under 5KB

export interface CompactUserPrefs {
  username?: string;
  displayName?: string;
  avatarUrl?: string;
  lastRoom?: string;
  nightMode?: boolean;
  theme?: string;
  fontFamily?: string;
  chatFontWeight?: string;
  wallpaper?: string;
  bubbleStyle?: string;
  nameColor?: string;
  textColor?: string;
  nameGradient?: string;
  chatFontSize?: number;
  userFrame?: string;
  userMood?: string;
  eyeComfort?: boolean;
  highContrast?: boolean;
  keepalivePlayer?: boolean;
  notificationsDisabled?: boolean;
  particles?: boolean;
  soundVolume?: number;
}

const LEGACY_KEYS_TO_PURGE = [
  'soqoor_session_token',
  'soqoor_session_username',
  'soqoor_last_member_username',
  'soqoor_last_room',
  'soqoor_night_mode',
  'soqoor_theme',
  'soqoor_font_family',
  'soqoor_chat_font_weight',
  'soqoor_wallpaper',
  'soqoor_bubble_style',
  'soqoor_name_color',
  'soqoor_text_color',
  'soqoor_name_gradient',
  'soqoor_chat_font_size',
  'soqoor_user_frame',
  'soqoor_user_mood',
  'soqoor_eye_comfort',
  'soqoor_high_contrast',
  'soqoor_keepalive_player',
  'soqoor_notifications_disabled',
  'soqoor_particles',
  'soqoor_sound_volume',
  'soqoor_starred_messages',
  'soqoor_starred_v2'
];

function sanitizeUrlField(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.length > 512) return undefined;
  return trimmed;
}

function readLegacyIfNeeded(): CompactUserPrefs {
  if (typeof window === 'undefined') return {};
  const legacy: CompactUserPrefs = {};
  try {
    const get = (k: string) => localStorage.getItem(k);
    const uname = get('soqoor_session_username') || get('soqoor_last_member_username');
    if (uname) legacy.username = uname.slice(0, 64);
    const lastRoom = get('soqoor_last_room');
    if (lastRoom) legacy.lastRoom = lastRoom.slice(0, 80);
    if (get('soqoor_night_mode') !== null) legacy.nightMode = get('soqoor_night_mode') === 'true';
    const theme = get('soqoor_theme');
    if (theme) legacy.theme = theme.slice(0, 48);
    const fontFamily = get('soqoor_font_family');
    if (fontFamily) legacy.fontFamily = fontFamily.slice(0, 64);
    const fontWeight = get('soqoor_chat_font_weight');
    if (fontWeight) legacy.chatFontWeight = fontWeight.slice(0, 16);
    const wallpaper = sanitizeUrlField(get('soqoor_wallpaper'));
    if (wallpaper) legacy.wallpaper = wallpaper;
    const bubbleStyle = get('soqoor_bubble_style');
    if (bubbleStyle) legacy.bubbleStyle = bubbleStyle.slice(0, 32);
    const nameColor = get('soqoor_name_color');
    if (nameColor) legacy.nameColor = nameColor.slice(0, 32);
    const textColor = get('soqoor_text_color');
    if (textColor) legacy.textColor = textColor.slice(0, 32);
    const nameGradient = get('soqoor_name_gradient');
    if (nameGradient) legacy.nameGradient = nameGradient.slice(0, 128);
    const fontSize = get('soqoor_chat_font_size');
    if (fontSize && !Number.isNaN(Number(fontSize))) legacy.chatFontSize = Number(fontSize);
    const userFrame = get('soqoor_user_frame');
    if (userFrame) legacy.userFrame = userFrame.slice(0, 64);
    const userMood = get('soqoor_user_mood');
    if (userMood) legacy.userMood = userMood.slice(0, 64);
    if (get('soqoor_eye_comfort') !== null) legacy.eyeComfort = get('soqoor_eye_comfort') === 'true';
    if (get('soqoor_high_contrast') !== null) legacy.highContrast = get('soqoor_high_contrast') === 'true';
    if (get('soqoor_keepalive_player') !== null) legacy.keepalivePlayer = get('soqoor_keepalive_player') === 'true';
    if (get('soqoor_notifications_disabled') !== null) legacy.notificationsDisabled = get('soqoor_notifications_disabled') === 'true';
    if (get('soqoor_particles') !== null) legacy.particles = get('soqoor_particles') === 'true';
    const vol = get('soqoor_sound_volume');
    if (vol !== null && !Number.isNaN(Number(vol))) legacy.soundVolume = Number(vol);
  } catch {}
  return legacy;
}

export function purgeLegacyLocalStorageKeys(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_KEYS_TO_PURGE) {
      localStorage.removeItem(key);
    }
  } catch {}
}

export function loadUserPrefs(): CompactUserPrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        purgeLegacyLocalStorageKeys();
        return parsed as CompactUserPrefs;
      }
    }
    const migrated = readLegacyIfNeeded();
    if (Object.keys(migrated).length > 0) {
      saveUserPrefs(migrated);
    }
    purgeLegacyLocalStorageKeys();
    return migrated;
  } catch {
    return {};
  }
}

export function saveUserPrefs(partial: Partial<CompactUserPrefs>): CompactUserPrefs {
  if (typeof window === 'undefined') return partial as CompactUserPrefs;
  let current: CompactUserPrefs = {};
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') current = parsed;
    }
  } catch {}

  const next: CompactUserPrefs = { ...current, ...partial };
  if ('avatarUrl' in partial) {
    next.avatarUrl = sanitizeUrlField(partial.avatarUrl);
  }
  if ('wallpaper' in partial) {
    const cleanWp = sanitizeUrlField(partial.wallpaper);
    next.wallpaper = cleanWp ?? (typeof partial.wallpaper === 'string' && !partial.wallpaper.startsWith('data:') ? partial.wallpaper.slice(0, 64) : undefined);
  }
  if (typeof next.username === 'string') next.username = next.username.slice(0, 64);
  if (typeof next.displayName === 'string') next.displayName = next.displayName.slice(0, 80);
  if (typeof next.lastRoom === 'string') next.lastRoom = next.lastRoom.slice(0, 80);

  // Clean undefined keys
  (Object.keys(next) as (keyof CompactUserPrefs)[]).forEach((k) => {
    if (next[k] === undefined) delete next[k];
  });

  try {
    let serialized = JSON.stringify(next);
    if (serialized.length > MAX_PREFS_BYTES) {
      delete next.wallpaper;
      delete next.nameGradient;
      serialized = JSON.stringify(next);
    }
    if (serialized.length <= MAX_PREFS_BYTES) {
      localStorage.setItem(PREFS_KEY, serialized);
    }
    purgeLegacyLocalStorageKeys();
  } catch {}
  return next;
}

export function clearSessionUserPrefs(): void {
  if (typeof window === 'undefined') return;
  try {
    purgeLegacyLocalStorageKeys();
    const current = loadUserPrefs();
    delete current.username;
    delete current.displayName;
    delete current.avatarUrl;
    localStorage.setItem(PREFS_KEY, JSON.stringify(current));
  } catch {}
}
