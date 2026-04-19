// ===== الدوريات والبطولات المسموح بعرضها =====

export interface LeagueInfo {
  id: number;
  name: string;
  country: string;
  type: "league" | "cup" | "international";
  season: number;
  region?: string;
}

// ===== الدوريات الكبرى =====
export const ALLOWED_LEAGUES: LeagueInfo[] = [
  // أوروبا
  { id: 39, name: "الدوري الإنجليزي الممتاز", country: "إنجلترا", type: "league", season: 2024, region: "أوروبا" },
  { id: 140, name: "الدوري الإسباني", country: "إسبانيا", type: "league", season: 2024, region: "أوروبا" },
  { id: 135, name: "الدوري الإيطالي", country: "إيطاليا", type: "league", season: 2024, region: "أوروبا" },
  { id: 78, name: "الدوري الألماني", country: "ألمانيا", type: "league", season: 2024, region: "أوروبا" },
  { id: 61, name: "الدوري الفرنسي", country: "فرنسا", type: "league", season: 2024, region: "أوروبا" },
  { id: 203, name: "الدوري التركي", country: "تركيا", type: "league", season: 2024, region: "أوروبا" },
  // آسيا
  { id: 307, name: "الدوري السعودي", country: "السعودية", type: "league", season: 2024, region: "آسيا" },
];

// ===== البطولات والكؤوس الكبرى =====
export const ALLOWED_CUPS: LeagueInfo[] = [
  { id: 2, name: "دوري أبطال أوروبا", country: "أوروبا", type: "cup", season: 2024, region: "أوروبا" },
  { id: 3, name: "الدوري الأوروبي", country: "أوروبا", type: "cup", season: 2024, region: "أوروبا" },
];

// ===== البطولات الدولية (المنتخبات) =====
export const INTERNATIONAL_COMPETITIONS: LeagueInfo[] = [
  { id: 1, name: "كأس العالم", country: "دولي", type: "international", season: 2022, region: "دولي" },
  { id: 4, name: "كأس أمم أوروبا", country: "أوروبا", type: "international", season: 2024, region: "أوروبا" },
  { id: 9, name: "كوبا أمريكا", country: "أمريكا الجنوبية", type: "international", season: 2024, region: "أمريكا الجنوبية" },
  { id: 6, name: "كأس أمم أفريقيا", country: "أفريقيا", type: "international", season: 2023, region: "أفريقيا" },
  { id: 7, name: "كأس آسيا", country: "آسيا", type: "international", season: 2023, region: "آسيا" },
  { id: 22, name: "الكأس الذهبية للكونكاكاف", country: "أمريكا الشمالية", type: "international", season: 2023, region: "أمريكا الشمالية" },
  { id: 5, name: "دوري الأمم الأوروبية", country: "أوروبا", type: "international", season: 2024, region: "أوروبا" },
  { id: 10, name: "مباريات ودية دولية", country: "دولي", type: "international", season: 2024, region: "دولي" },
  { id: 29, name: "كأس العالم (تصفيات أوروبا)", country: "أوروبا", type: "international", season: 2024, region: "أوروبا" },
  { id: 30, name: "كأس العالم (تصفيات آسيا)", country: "آسيا", type: "international", season: 2024, region: "آسيا" },
  { id: 31, name: "كأس العالم (تصفيات أمريكا الجنوبية)", country: "أمريكا الجنوبية", type: "international", season: 2024, region: "أمريكا" },
  { id: 32, name: "كأس العالم (تصفيات أفريقيا)", country: "أفريقيا", type: "international", season: 2024, region: "أفريقيا" },
  { id: 33, name: "كأس العالم (تصفيات كونكاكاف)", country: "أمريكا الشمالية", type: "international", season: 2024, region: "أمريكا الشمالية" },
  { id: 34, name: "كأس العالم (تصفيات أوقيانوسيا)", country: "أوقيانوسيا", type: "international", season: 2024, region: "أوقيانوسيا" },
];

// ===== جميع الأرقام المسموحة =====
export const ALL_ALLOWED_IDS: number[] = [
  ...ALLOWED_LEAGUES.map((l) => l.id),
  ...ALLOWED_CUPS.map((c) => c.id),
  ...INTERNATIONAL_COMPETITIONS.map((c) => c.id),
];

// كل البطولات مجمعة
export const ALL_COMPETITIONS: LeagueInfo[] = [
  ...ALLOWED_LEAGUES,
  ...ALLOWED_CUPS,
  ...INTERNATIONAL_COMPETITIONS,
];

// بحث عن اسم الدوري بالعربي بناءً على ID
export function getLeagueArabicName(leagueId: number): string | undefined {
  return ALL_COMPETITIONS.find((l) => l.id === leagueId)?.name;
}

// التحقق هل الدوري مسموح بعرضه
export function isAllowedLeague(leagueId: number): boolean {
  return ALL_ALLOWED_IDS.includes(leagueId);
}

// الدوريات فقط (للإحصائيات)
export const STATS_LEAGUES = ALLOWED_LEAGUES;

// هل هذه بطولة دولية (منتخبات)
export function isInternationalCompetition(leagueId: number): boolean {
  return INTERNATIONAL_COMPETITIONS.some((c) => c.id === leagueId);
}
