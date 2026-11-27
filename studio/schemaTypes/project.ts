import { defineArrayMember, defineField, defineType } from "sanity";
import { CREDIT_ROLE_OPTIONS, creditRoleTitle } from "./creditRoles";
import { imageArray, imageWithAlt, orderField, verticalField, videoField } from "./shared";

export const ROLE_OPTIONS = [
  { title: "Đạo diễn", value: "director" },
  { title: "Quay phim (DOP)", value: "dop" },
];

export const CATEGORY_OPTIONS = [
  { title: "Phim", value: "film" },
  { title: "Quảng cáo / TVC", value: "commercial" },
  { title: "MV", value: "music-video" },
  { title: "Phim tài liệu", value: "documentary" },
  { title: "Phim doanh nghiệp", value: "corporate" },
  { title: "TikTok", value: "tiktok" },
];

export const project = defineType({
  name: "project",
  title: "Dự án",
  type: "document",
  groups: [
    { name: "main", title: "Thông tin", default: true },
    { name: "media", title: "Hình ảnh & video" },
    { name: "credits", title: "Ê-kíp" },
  ],
  fields: [
    defineField({ name: "title", title: "Tên dự án", type: "localeString", group: "main", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Đường dẫn (URL)",
      type: "slug",
      group: "main",
      description: "Bấm “Generate” để tạo tự động từ tên tiếng Việt.",
      options: {
        source: "title.vi",
        slugify: (input: string) =>
          input
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "D")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "")
            .slice(0, 80),
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "client", title: "Khách hàng / nhãn hàng", type: "string", group: "main" }),
    defineField({ name: "year", title: "Năm", type: "number", group: "main", validation: (r) => r.required().min(1990).max(2100) }),
    defineField({
      name: "roles",
      title: "Vai trò của bạn",
      type: "array",
      group: "main",
      of: [defineArrayMember({ type: "string" })],
      options: { list: ROLE_OPTIONS, layout: "grid" },
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "category",
      title: "Thể loại",
      type: "string",
      group: "main",
      options: { list: CATEGORY_OPTIONS, layout: "radio", direction: "horizontal" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "summary", title: "Tóm tắt một câu", type: "localeText", group: "main" }),
    defineField({
      name: "description",
      title: "Mô tả chi tiết",
      type: "array",
      group: "main",
      of: [defineArrayMember({ type: "localeText" })],
      description: "Mỗi mục là một đoạn văn.",
    }),
    defineField({
      name: "format",
      title: "Định dạng / thiết bị",
      type: "string",
      group: "main",
      description: "Ví dụ: ARRI Alexa Mini · Cooke S4 · 2.39:1",
    }),
    defineField({ name: "featured", title: "Hiện ở trang chủ", type: "boolean", group: "main", initialValue: false }),
    { ...orderField, group: "main" },

    {
      ...imageWithAlt(
        "cover",
        "Ảnh bìa",
        "Ảnh ngang, tối thiểu 2400px chiều rộng (dự án TikTok / video dọc: dùng ảnh dọc 9:16). Bấm vào ảnh để chọn điểm lấy nét — điểm này luôn nằm trong khung khi ảnh bị cắt.",
      ),
      group: "media",
      validation: (r) => r.required(),
    },
    { ...videoField(), group: "media" },
    { ...verticalField, group: "media" },
    defineField({
      name: "previewVideo",
      title: "Clip xem trước (khi rê chuột)",
      type: "file",
      group: "media",
      description: "MP4 không tiếng, 5–10 giây, dưới 5 MB. Không bắt buộc.",
      options: { accept: "video/mp4" },
    }),
    { ...imageArray("stills", "Khung hình (stills)", "Ảnh trích từ phim; hiển thị khung 2.39:1."), group: "media" },
    { ...imageArray("bts", "Ảnh hậu trường"), group: "media" },

    defineField({
      name: "credits",
      title: "Ê-kíp",
      type: "array",
      group: "credits",
      description:
        "Thêm bao nhiêu vị trí cũng được, kéo thả để sắp xếp. 6 dòng đầu luôn hiện trên trang dự án; các dòng sau được gom vào mục “Các vị trí còn lại” (bấm để mở).",
      of: [
        defineArrayMember({
          type: "object",
          name: "credit",
          fields: [
            defineField({
              name: "roleKey",
              title: "Vị trí",
              type: "string",
              description: "Chọn từ danh sách — website tự hiện tên tiếng Anh. Không có trong danh sách thì chọn “Khác”.",
              options: { list: CREDIT_ROLE_OPTIONS },
              validation: (r) => r.required(),
            }),
            defineField({
              name: "role",
              title: "Tên vị trí (tự nhập)",
              type: "localeString",
              description: "Ví dụ: Lái thuyền / Boat Captain",
              hidden: ({ parent }) => parent?.roleKey !== "other",
              validation: (r) =>
                r.custom((value: { vi?: string } | undefined, ctx) =>
                  (ctx.parent as { roleKey?: string } | undefined)?.roleKey === "other" && !value?.vi
                    ? "Nhập tên vị trí"
                    : true,
                ),
            }),
            defineField({
              name: "names",
              title: "Tên",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              options: { layout: "tags" },
              description: "Gõ tên rồi nhấn Enter. Nhiều người cùng vị trí (ví dụ diễn viên) thì thêm nhiều tên.",
              validation: (r) => r.required().min(1),
            }),
          ],
          preview: {
            select: { roleKey: "roleKey", custom: "role.vi", names: "names" },
            prepare: ({ roleKey, custom, names }) => ({
              title: ((names as string[] | undefined) ?? []).join(", ") || "—",
              subtitle: roleKey === "other" ? custom : creditRoleTitle(roleKey),
            }),
          },
        }),
      ],
    }),
  ],
  orderings: [
    { title: "Thứ tự hiển thị", name: "order", by: [{ field: "order", direction: "asc" }] },
    { title: "Mới nhất", name: "yearDesc", by: [{ field: "year", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title.vi", year: "year", client: "client", media: "cover" },
    prepare: ({ title, year, client, media }) => ({
      title,
      subtitle: [year, client].filter(Boolean).join(" · "),
      media,
    }),
  },
});
