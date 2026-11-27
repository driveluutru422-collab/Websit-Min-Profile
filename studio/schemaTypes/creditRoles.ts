/**
 * Crew positions offered in the "Ê-kíp" list. The website translates each
 * key to English itself — keep the keys in sync with src/lib/credit-roles.ts.
 */
export const CREDIT_ROLE_OPTIONS = [
  { title: "Đạo diễn", value: "director" },
  { title: "Trợ lý đạo diễn", value: "assistant-director" },
  { title: "Đạo diễn hình ảnh", value: "dop" },
  { title: "Quay phim", value: "camera-operator" },
  { title: "Kéo nét", value: "focus-puller" },
  { title: "Quay flycam", value: "drone-operator" },
  { title: "Nhà sản xuất", value: "producer" },
  { title: "Giám đốc sản xuất", value: "executive-producer" },
  { title: "Điều phối sản xuất", value: "line-producer" },
  { title: "Đơn vị sản xuất", value: "production-company" },
  { title: "Agency", value: "agency" },
  { title: "Khách hàng", value: "client" },
  { title: "Biên kịch", value: "writer" },
  { title: "Thiết kế mỹ thuật", value: "production-designer" },
  { title: "Chỉ đạo mỹ thuật", value: "art-director" },
  { title: "Trưởng ánh sáng (Gaffer)", value: "gaffer" },
  { title: "Trưởng máy móc (Key Grip)", value: "key-grip" },
  { title: "Phục trang", value: "costume-designer" },
  { title: "Stylist", value: "stylist" },
  { title: "Hoá trang", value: "makeup-artist" },
  { title: "Biên đạo", value: "choreographer" },
  { title: "Diễn viên", value: "cast" },
  { title: "Nghệ sĩ", value: "artist" },
  { title: "Dựng phim", value: "editor" },
  { title: "Chỉnh màu", value: "colorist" },
  { title: "Kỹ xảo (VFX)", value: "vfx" },
  { title: "Đồ hoạ chuyển động", value: "motion-graphics" },
  { title: "Thu âm hiện trường", value: "sound-recordist" },
  { title: "Thiết kế âm thanh", value: "sound-designer" },
  { title: "Âm nhạc", value: "music" },
  { title: "Hậu trường (BTS)", value: "bts" },
  { title: "Khác — tự nhập tên vị trí", value: "other" },
];

export const creditRoleTitle = (value?: string) => CREDIT_ROLE_OPTIONS.find((o) => o.value === value)?.title;
