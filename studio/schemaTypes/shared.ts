import { defineField, defineType } from "sanity";

/** Shown under every English field. Translation runs on the website server (src/lib/translate.ts). */
const AUTO_EN = "Có thể để trống: bấm Publish là tự dịch từ tiếng Việt (vài giây sau hiện ở đây để bạn xem lại). Ô đã có chữ sẽ không bị ghi đè.";

/** Short bilingual text: Vietnamese + English side by side. */
export const localeString = defineType({
  name: "localeString",
  title: "Văn bản (VI / EN)",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "vi", title: "Tiếng Việt", type: "string" }),
    defineField({ name: "en", title: "English", type: "string", description: AUTO_EN }),
  ],
});

/** Long bilingual text (paragraphs). */
export const localeText = defineType({
  name: "localeText",
  title: "Đoạn văn (VI / EN)",
  type: "object",
  fields: [
    defineField({ name: "vi", title: "Tiếng Việt", type: "text", rows: 4 }),
    defineField({ name: "en", title: "English", type: "text", rows: 4, description: AUTO_EN }),
  ],
  preview: { select: { title: "vi", subtitle: "en" } },
});

/** Image with hotspot cropping and alt text (needed for accessibility and SEO). */
export const imageWithAlt = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Mô tả ảnh (alt)",
        type: "string",
        description: "Một câu ngắn mô tả nội dung ảnh, ví dụ: “Thuyền trên sông lúc hoàng hôn”.",
      }),
    ],
  });

export const imageArray = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [
      {
        type: "image",
        options: { hotspot: true },
        fields: [defineField({ name: "alt", title: "Mô tả ảnh (alt)", type: "string" })],
      },
    ],
    options: { layout: "grid" },
  });

/** URL slug from Vietnamese: "Ánh sáng tự nhiên" → "anh-sang-tu-nhien". */
export const vnSlugify = (input: string) =>
  input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

export const orderField = defineField({
  name: "order",
  title: "Thứ tự hiển thị",
  type: "number",
  description: "Số nhỏ hiện trước. Để trống = xếp sau cùng.",
});

/** A YouTube link (incl. Shorts) or a full TikTok video link. */
export const videoField = (
  description = "Dán link YouTube (youtube.com/watch?v=…, youtu.be/…, Shorts), link TikTok đầy đủ (tiktok.com/@ten/video/123…) hoặc link Vimeo.",
) =>
  defineField({
    name: "video",
    title: "Video (YouTube / TikTok / Vimeo)",
    type: "string",
    description,
    validation: (rule) =>
      rule.custom((value?: string) => {
        if (!value) return true;
        if (/vm\.tiktok\.com|vt\.tiktok\.com/.test(value))
          return "Link TikTok rút gọn chưa dùng được. Mở video trên trình duyệt rồi copy link đầy đủ dạng tiktok.com/@ten/video/123…";
        if (/tiktok\.com\/(@[\w.-]+\/video|embed(\/v2)?|player\/v1)\/\d{8,}/.test(value)) return true;
        if (/(youtu\.be\/|youtube\.com\/|^[\w-]{11}$)/.test(value)) return true;
        if (/vimeo\.com\/(.*\/)?\d{6,}/.test(value)) return true;
        return "Link chưa đúng — cần link YouTube, TikTok hoặc Vimeo";
      }),
  });

export const verticalField = defineField({
  name: "vertical",
  title: "Video dọc (9:16)",
  type: "boolean",
  initialValue: false,
  description: "Link TikTok và YouTube Shorts tự nhận là video dọc. Chỉ cần bật khi video dọc được đăng như video YouTube thường.",
});
