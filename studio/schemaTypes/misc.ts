import { defineField, defineType } from "sanity";
import { orderField } from "./shared";

export const client = defineType({
  name: "client",
  title: "Khách hàng",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Tên", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      description:
        "Nên dùng SVG hoặc PNG nền trong suốt (không có nền trắng), cắt sát mép logo. Để trống thì website hiện tên khách hàng.",
      options: { accept: "image/svg+xml,image/png,image/webp" },
    }),
    defineField({
      name: "logoStyle",
      title: "Cách hiển thị logo",
      type: "string",
      options: {
        list: [
          { title: "Chuyển thành màu trắng (đồng bộ, hợp nền tối — khuyên dùng)", value: "mono" },
          { title: "Giữ nguyên màu gốc", value: "original" },
        ],
        layout: "radio",
      },
      initialValue: "mono",
      hidden: ({ parent }) => !parent?.logo,
    }),
    orderField,
  ],
  preview: { select: { title: "name", media: "logo" } },
});

export const award = defineType({
  name: "award",
  title: "Giải thưởng & báo chí",
  type: "document",
  fields: [
    defineField({
      name: "kind",
      title: "Loại",
      type: "string",
      options: {
        list: [
          { title: "Giải thưởng", value: "award" },
          { title: "Tuyển chọn / liên hoan phim", value: "selection" },
          { title: "Báo chí", value: "press" },
        ],
        layout: "radio",
      },
      initialValue: "award",
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", title: "Tên giải / bài báo", type: "localeString", validation: (r) => r.required() }),
    defineField({ name: "event", title: "Liên hoan phim / tờ báo", type: "string", validation: (r) => r.required() }),
    defineField({ name: "year", title: "Năm", type: "number", validation: (r) => r.required() }),
    defineField({ name: "project", title: "Dự án", type: "string" }),
    defineField({ name: "url", title: "Link (không bắt buộc)", type: "url" }),
  ],
  orderings: [{ title: "Năm mới nhất", name: "yearDesc", by: [{ field: "year", direction: "desc" }] }],
  preview: { select: { title: "title.vi", subtitle: "event", year: "year" } },
});
