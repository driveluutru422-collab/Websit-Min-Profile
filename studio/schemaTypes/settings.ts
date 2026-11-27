import { defineArrayMember, defineField, defineType } from "sanity";
import { imageArray, imageWithAlt } from "./shared";

export const settings = defineType({
  name: "settings",
  title: "Cài đặt chung",
  type: "document",
  groups: [
    { name: "profile", title: "Hồ sơ", default: true },
    { name: "home", title: "Trang chủ" },
    { name: "contact", title: "Liên hệ" },
  ],
  fields: [
    defineField({ name: "name", title: "Tên hiển thị", type: "string", group: "profile", validation: (r) => r.required() }),
    defineField({ name: "roles", title: "Chức danh", type: "localeString", group: "profile", description: "Ví dụ: Đạo diễn & Đạo diễn hình ảnh" }),
    defineField({ name: "tagline", title: "Câu slogan", type: "localeText", group: "profile" }),
    defineField({ name: "intro", title: "Giới thiệu ngắn", type: "localeText", group: "profile" }),
    defineField({
      name: "bio",
      title: "Tiểu sử (trang Giới thiệu)",
      type: "array",
      group: "profile",
      of: [defineArrayMember({ type: "localeText" })],
    }),
    defineField({ name: "location", title: "Nơi làm việc", type: "localeString", group: "profile" }),
    { ...imageWithAlt("portrait", "Ảnh chân dung", "Ảnh dọc 4:5."), group: "profile" },
    defineField({
      name: "stats",
      title: "Con số nổi bật",
      type: "array",
      group: "profile",
      validation: (r) => r.max(3),
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({ name: "value", title: "Con số", type: "string", description: "Ví dụ: 10+" }),
            defineField({ name: "label", title: "Nhãn", type: "localeString" }),
          ],
          preview: { select: { title: "value", subtitle: "label.vi" } },
        }),
      ],
    }),

    defineField({
      name: "showreel",
      title: "Showreel (link YouTube)",
      type: "string",
      group: "home",
    }),
    { ...imageArray("heroImages", "Ảnh nền trang chủ", "3–5 ảnh ngang, chạy luân phiên. Để trống sẽ dùng ảnh bìa dự án."), group: "home" },
    defineField({
      name: "heroVideo",
      title: "Video nền trang chủ (MP4)",
      type: "file",
      group: "home",
      description: "Không bắt buộc. MP4 không tiếng, 15–30 giây, dưới 15 MB. Nếu có, sẽ thay cho ảnh nền.",
      options: { accept: "video/mp4" },
    }),

    defineField({ name: "email", title: "Email", type: "string", group: "contact" }),
    defineField({ name: "phone", title: "Số điện thoại", type: "string", group: "contact" }),
    defineField({ name: "zaloUrl", title: "Link Zalo", type: "url", group: "contact", description: "Dạng https://zalo.me/84xxxxxxxxx" }),
    defineField({
      name: "socials",
      title: "Mạng xã hội",
      type: "object",
      group: "contact",
      fields: ["instagram", "youtube", "facebook", "tiktok", "vimeo", "imdb"].map((name) =>
        defineField({ name, title: name[0].toUpperCase() + name.slice(1), type: "url" }),
      ),
    }),
    defineField({ name: "siteUrl", title: "Tên miền website", type: "url", group: "contact", description: "Ví dụ: https://tenban.com" }),
  ],
  preview: { prepare: () => ({ title: "Cài đặt chung" }) },
});
