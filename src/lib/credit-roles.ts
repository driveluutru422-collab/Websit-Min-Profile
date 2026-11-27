import type { L10n } from "./types";

/**
 * Crew positions offered as a list in the CMS, with their English names, so a
 * credit only needs choosing once and shows correctly in both languages.
 * Keep the keys in sync with studio/schemaTypes/creditRoles.ts.
 * Anything not listed is typed in by hand ("Khác — tự nhập").
 */
export const CREDIT_ROLES = {
  director: { vi: "Đạo diễn", en: "Director" },
  "assistant-director": { vi: "Trợ lý đạo diễn", en: "Assistant Director" },
  dop: { vi: "Đạo diễn hình ảnh", en: "Director of Photography" },
  "camera-operator": { vi: "Quay phim", en: "Camera Operator" },
  "focus-puller": { vi: "Kéo nét", en: "Focus Puller" },
  "drone-operator": { vi: "Quay flycam", en: "Drone Operator" },
  producer: { vi: "Nhà sản xuất", en: "Producer" },
  "executive-producer": { vi: "Giám đốc sản xuất", en: "Executive Producer" },
  "line-producer": { vi: "Điều phối sản xuất", en: "Line Producer" },
  "production-company": { vi: "Đơn vị sản xuất", en: "Production Company" },
  agency: { vi: "Agency", en: "Agency" },
  client: { vi: "Khách hàng", en: "Client" },
  writer: { vi: "Biên kịch", en: "Writer" },
  "production-designer": { vi: "Thiết kế mỹ thuật", en: "Production Designer" },
  "art-director": { vi: "Chỉ đạo mỹ thuật", en: "Art Director" },
  gaffer: { vi: "Trưởng ánh sáng (Gaffer)", en: "Gaffer" },
  "key-grip": { vi: "Trưởng máy móc (Key Grip)", en: "Key Grip" },
  "costume-designer": { vi: "Phục trang", en: "Costume Designer" },
  stylist: { vi: "Stylist", en: "Stylist" },
  "makeup-artist": { vi: "Hoá trang", en: "Makeup Artist" },
  choreographer: { vi: "Biên đạo", en: "Choreographer" },
  cast: { vi: "Diễn viên", en: "Cast" },
  artist: { vi: "Nghệ sĩ", en: "Artist" },
  editor: { vi: "Dựng phim", en: "Editor" },
  colorist: { vi: "Chỉnh màu", en: "Colorist" },
  vfx: { vi: "Kỹ xảo (VFX)", en: "VFX" },
  "motion-graphics": { vi: "Đồ hoạ chuyển động", en: "Motion Graphics" },
  "sound-recordist": { vi: "Thu âm hiện trường", en: "Sound Recordist" },
  "sound-designer": { vi: "Thiết kế âm thanh", en: "Sound Designer" },
  music: { vi: "Âm nhạc", en: "Music" },
  bts: { vi: "Hậu trường (BTS)", en: "Behind the Scenes" },
} satisfies Record<string, L10n>;

export type CreditRoleKey = keyof typeof CREDIT_ROLES;

export const creditRole = (key?: string | null): L10n | undefined =>
  key && key in CREDIT_ROLES ? CREDIT_ROLES[key as CreditRoleKey] : undefined;
