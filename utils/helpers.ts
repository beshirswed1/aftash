// Helper utilities

/**
 * Format a date string to Arabic-friendly display
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format time from ISO string
 */
export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Get today's date as YYYY-MM-DD
 */
export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get tomorrow's date as YYYY-MM-DD
 */
export function getTomorrowDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0];
}

/**
 * Get yesterday's date as YYYY-MM-DD
 */
export function getYesterdayDate(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

/**
 * Translate match status from API-Football short codes to Arabic
 */
export function translateStatus(shortStatus: string): string {
  const map: Record<string, string> = {
    'TBD': 'يُحدد لاحقاً',
    'NS': 'لم تبدأ',
    '1H': 'الشوط الأول',
    'HT': 'استراحة',
    '2H': 'الشوط الثاني',
    'ET': 'أشواط إضافية',
    'BT': 'استراحة إضافية',
    'P': 'ركلات ترجيح',
    'FT': 'انتهت',
    'AET': 'انتهت (إضافي)',
    'PEN': 'انتهت (ركلات)',
    'SUSP': 'معلقة',
    'INT': 'متوقفة',
    'PST': 'مؤجلة',
    'CANC': 'ملغاة',
    'ABD': 'أُلغيت',
    'AWD': 'فوز إداري',
    'WO': 'انسحاب',
    'LIVE': 'مباشر',
  };
  return map[shortStatus] || shortStatus;
}

/**
 * Check if match is currently live
 */
export function isMatchLive(shortStatus: string): boolean {
  return ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE'].includes(shortStatus);
}

/**
 * Check if match has finished
 */
export function isMatchFinished(shortStatus: string): boolean {
  return ['FT', 'AET', 'PEN', 'AWD', 'WO'].includes(shortStatus);
}

/**
 * Check if match hasn't started
 */
export function isMatchNotStarted(shortStatus: string): boolean {
  return ['TBD', 'NS'].includes(shortStatus);
}

/**
 * Translate event type to Arabic
 */
export function translateEventType(type: string, detail: string): string {
  if (type === 'Goal') {
    if (detail === 'Normal Goal') return 'هدف';
    if (detail === 'Own Goal') return 'هدف عكسي';
    if (detail === 'Penalty') return 'هدف (ركلة جزاء)';
    if (detail === 'Missed Penalty') return 'ركلة جزاء ضائعة';
    return 'هدف';
  }
  if (type === 'Card') {
    if (detail === 'Yellow Card') return 'بطاقة صفراء';
    if (detail === 'Red Card') return 'بطاقة حمراء';
    if (detail === 'Second Yellow card') return 'بطاقة صفراء ثانية';
    return 'بطاقة';
  }
  if (type === 'subst') return 'تبديل';
  if (type === 'Var') return 'VAR';
  return type;
}

/**
 * Simple in-memory cache with TTL (Time To Live)
 */
const cache = new Map<string, { data: unknown; expiry: number }>();

export function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCache(key: string, data: unknown, ttlMinutes: number = 5): void {
  cache.set(key, {
    data,
    expiry: Date.now() + ttlMinutes * 60 * 1000,
  });
}
