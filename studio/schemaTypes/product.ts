import { defineArrayMember, defineField, defineType } from "sanity";
import { imageArray, imageWithAlt, orderField, verticalField, videoField } from "./shared";

export const product = defineType({
  name: "product",
  title: "LUT & Khoá học",
  type: "document",
  fields: [
    defineField({
      name: "kind",
      title: "Loại",
      type: "string",
      options: {
        list: [
          { title: "LUT màu", value: "lut" },
          { title: "Khoá học", value: "course" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "lut",
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", title: "Tên sản phẩm", type: "localeString", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Đường dẫn (URL)",
      type: "slug",
      options: { source: "title.en" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "tagline", title: "Mô tả ngắn", type: "localeText" }),
    defineField({ name: "price", title: "Giá (VND)", type: "number", validation: (r) => r.required().min(0) }),
    defineField({ name: "compareAtPrice", title: "Giá gốc trước giảm (VND)", type: "number", description: "Không bắt buộc. Hiện giá gạch ngang." }),
    defineField({ name: "badge", title: "Nhãn nổi bật", type: "localeString", description: "Ví dụ: Bán chạy, Còn 4 chỗ…" }),
    { ...imageWithAlt("image", "Ảnh chính"), validation: (r) => r.required() },
    defineField({
      name: "description",
      title: "Mô tả chi tiết",
      type: "array",
      of: [defineArrayMember({ type: "localeText" })],
    }),
    defineField({
      name: "features",
      title: "Bao gồm",
      type: "array",
      of: [defineArrayMember({ type: "localeString" })],
      description: "Mỗi dòng là một ý, ví dụ “12 file .cube”.",
    }),
    defineField({
      name: "curriculum",
      title: "Nội dung khoá học",
      type: "array",
      hidden: ({ parent }) => parent?.kind !== "course",
      of: [
        defineArrayMember({
          type: "object",
          name: "lesson",
          fields: [defineField({ name: "title", title: "Bài / chương", type: "localeString" })],
          preview: { select: { title: "title.vi" } },
        }),
      ],
    }),
    videoField("Video giới thiệu (không bắt buộc) — link YouTube hoặc TikTok."),
    verticalField,
    imageArray("gallery", "Ảnh minh hoạ"),
    defineField({
      name: "zaloUrl",
      title: "Link Zalo riêng",
      type: "url",
      description: "Để trống để dùng link Zalo trong Cài đặt chung.",
    }),
    orderField,
  ],
  preview: {
    select: { title: "title.vi", kind: "kind", price: "price", media: "image" },
    prepare: ({ title, kind, price, media }) => ({
      title,
      subtitle: `${kind === "course" ? "Khoá học" : "LUT"} · ${new Intl.NumberFormat("vi-VN").format(price ?? 0)}₫`,
      media,
    }),
  },
});
