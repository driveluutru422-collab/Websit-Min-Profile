import { defineArrayMember, defineField, defineType } from "sanity";
import { orderField, vnSlugify } from "./shared";

const LANGUAGES = [
  { title: "Tiếng Việt", value: "vi" },
  { title: "English", value: "en" },
];

const altField = defineField({
  name: "alt",
  title: "Mô tả ảnh (alt)",
  type: "string",
  description: "Bắt buộc cho SEO: một câu mô tả nội dung ảnh, ví dụ “Máy quay đặt trên thuyền lúc bình minh”.",
  validation: (r) => r.required(),
});

export const postCategory = defineType({
  name: "postCategory",
  title: "Chuyên mục blog",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Tên chuyên mục", type: "localeString", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Đường dẫn (URL)",
      type: "slug",
      options: { source: "title.vi", slugify: vnSlugify },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "description",
      title: "Mô tả",
      type: "localeText",
      description: "Hiện đầu trang chuyên mục và trên Google (khoảng 150 ký tự).",
    }),
    orderField,
  ],
  preview: { select: { title: "title.vi", subtitle: "title.en" } },
});

export const post = defineType({
  name: "post",
  title: "Bài viết (Blog)",
  type: "document",
  groups: [
    { name: "content", title: "Nội dung", default: true },
    { name: "meta", title: "Phân loại" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Tiêu đề",
      type: "string",
      group: "content",
      description: "Rõ ràng, có từ khoá chính. Google hiện khoảng 60 ký tự đầu.",
      validation: (r) => [r.required(), r.max(110).warning("Tiêu đề hơi dài, Google có thể cắt bớt.")],
    }),
    defineField({
      name: "slug",
      title: "Đường dẫn (URL)",
      type: "slug",
      group: "content",
      description: "Bấm “Generate”. Nên ngắn gọn, không dấu, chứa từ khoá — ví dụ: anh-sang-tu-nhien-phim-ngan.",
      options: { source: "title", slugify: vnSlugify },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Tóm tắt",
      type: "text",
      rows: 3,
      group: "content",
      description: "1–2 câu. Hiện dưới tiêu đề, trong danh sách bài viết và trên Google (khoảng 150–160 ký tự).",
      validation: (r) => [r.required(), r.max(200).warning("Nên dưới 160 ký tự để Google không cắt.")],
    }),
    defineField({
      name: "cover",
      title: "Ảnh bìa",
      type: "image",
      group: "content",
      description: "Ảnh ngang, tối thiểu 1600px. Cũng là ảnh hiện khi chia sẻ lên Facebook, Zalo.",
      options: { hotspot: true },
      fields: [altField],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "body",
      title: "Nội dung",
      type: "array",
      group: "content",
      description:
        "Dùng Tiêu đề lớn (H2) cho các phần chính — website tự tạo mục lục từ đó. Bôi đen chữ → biểu tượng link để gắn link ngoài, hoặc link tới dự án / sản phẩm / bài viết khác.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Đoạn văn", value: "normal" },
            { title: "Tiêu đề lớn (H2)", value: "h2" },
            { title: "Tiêu đề nhỏ (H3)", value: "h3" },
            { title: "Tiêu đề phụ (H4)", value: "h4" },
            { title: "Trích dẫn", value: "blockquote" },
          ],
          lists: [
            { title: "Gạch đầu dòng", value: "bullet" },
            { title: "Đánh số", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Đậm", value: "strong" },
              { title: "Nghiêng", value: "em" },
              { title: "Code", value: "code" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                type: "object",
                title: "Link tới trang khác",
                fields: [
                  defineField({
                    name: "href",
                    title: "Địa chỉ",
                    type: "url",
                    validation: (r) => r.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }),
                  }),
                  defineField({
                    name: "nofollow",
                    title: "Link quảng cáo / tài trợ",
                    type: "boolean",
                    description: "Bật nếu là link được trả tiền hoặc tiếp thị liên kết (Google yêu cầu đánh dấu).",
                    initialValue: false,
                  }),
                ],
              }),
              defineArrayMember({
                name: "internalLink",
                type: "object",
                title: "Link tới dự án / sản phẩm / bài viết",
                fields: [
                  defineField({
                    name: "reference",
                    title: "Trang",
                    type: "reference",
                    to: [{ type: "project" }, { type: "product" }, { type: "post" }],
                    validation: (r) => r.required(),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          title: "Ảnh",
          options: { hotspot: true },
          fields: [
            altField,
            defineField({ name: "caption", title: "Chú thích", type: "string" }),
            defineField({
              name: "layout",
              title: "Kích thước",
              type: "string",
              options: {
                list: [
                  { title: "Vừa cột chữ", value: "normal" },
                  { title: "Rộng (tràn ra hai bên)", value: "wide" },
                ],
                layout: "radio",
                direction: "horizontal",
              },
              initialValue: "normal",
            }),
          ],
        }),
        defineArrayMember({
          name: "gallery",
          type: "object",
          title: "Bộ ảnh",
          fields: [
            defineField({
              name: "images",
              title: "Ảnh",
              type: "array",
              of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [altField] })],
              options: { layout: "grid" },
              validation: (r) => r.min(2),
            }),
            defineField({ name: "caption", title: "Chú thích", type: "string" }),
          ],
          preview: {
            select: { images: "images", caption: "caption" },
            prepare: ({ images, caption }) => ({
              title: caption || "Bộ ảnh",
              subtitle: `${(images as unknown[] | undefined)?.length ?? 0} ảnh`,
              media: (images as { asset?: unknown }[] | undefined)?.[0] as never,
            }),
          },
        }),
        defineArrayMember({
          name: "videoEmbed",
          type: "object",
          title: "Video (YouTube / TikTok / Vimeo)",
          fields: [
            defineField({
              name: "url",
              title: "Link video",
              type: "string",
              description: "YouTube, TikTok (link đầy đủ) hoặc Vimeo phát ngay trong bài. Link nơi khác hiện thành thẻ liên kết.",
              validation: (r) => r.required(),
            }),
            defineField({ name: "caption", title: "Chú thích", type: "string" }),
            defineField({
              name: "poster",
              title: "Ảnh đại diện (không bắt buộc)",
              type: "image",
              description: "Để trống: YouTube tự lấy ảnh thumbnail. TikTok và Vimeo nên có ảnh.",
              options: { hotspot: true },
            }),
          ],
          preview: { select: { title: "caption", subtitle: "url" }, prepare: ({ title, subtitle }) => ({ title: title || "Video", subtitle }) },
        }),
        defineArrayMember({
          name: "linkCard",
          type: "object",
          title: "Thẻ liên kết (link bất kỳ)",
          fields: [
            defineField({
              name: "url",
              title: "Địa chỉ",
              type: "url",
              description: "Dán link bất kỳ: bài báo, Instagram, Facebook, trang thiết bị… Tiêu đề, mô tả và ảnh được tự lấy từ trang đó.",
              validation: (r) => r.required(),
            }),
            defineField({ name: "title", title: "Tiêu đề (không bắt buộc)", type: "string", description: "Điền nếu muốn thay tiêu đề tự lấy." }),
            defineField({ name: "description", title: "Mô tả (không bắt buộc)", type: "text", rows: 2 }),
            defineField({ name: "image", title: "Ảnh (không bắt buộc)", type: "image" }),
          ],
          preview: { select: { title: "title", subtitle: "url" }, prepare: ({ title, subtitle }) => ({ title: title || "Thẻ liên kết", subtitle }) },
        }),
      ],
    }),

    defineField({
      name: "language",
      title: "Ngôn ngữ bài viết",
      type: "string",
      group: "meta",
      options: { list: LANGUAGES, layout: "radio", direction: "horizontal" },
      initialValue: "vi",
      validation: (r) => r.required(),
    }),
    defineField({ name: "category", title: "Chuyên mục", type: "reference", to: [{ type: "postCategory" }], group: "meta" }),
    defineField({
      name: "tags",
      title: "Thẻ (tags)",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      group: "meta",
      description: "3–6 từ khoá, ví dụ: ánh sáng, phim ngắn, DaVinci Resolve.",
    }),
    defineField({
      name: "publishedAt",
      title: "Ngày đăng",
      type: "datetime",
      group: "meta",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "relatedProjects",
      title: "Dự án liên quan",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
      group: "meta",
      description: "Hiện cuối bài, giúp người đọc (và Google) đi tiếp tới portfolio.",
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "translation",
      title: "Bản dịch của bài này",
      type: "reference",
      to: [{ type: "post" }],
      group: "meta",
      description: "Nếu có bài cùng nội dung bằng ngôn ngữ kia, chọn ở đây để Google hiểu hai bài là bản dịch của nhau.",
    }),
    { ...orderField, hidden: true },

    defineField({
      name: "seoTitle",
      title: "Tiêu đề trên Google",
      type: "string",
      group: "seo",
      description: "Không bắt buộc. Để trống sẽ dùng tiêu đề bài viết. Nên dưới 60 ký tự.",
      validation: (r) => r.max(70).warning("Nên dưới 60 ký tự."),
    }),
    defineField({
      name: "seoDescription",
      title: "Mô tả trên Google",
      type: "text",
      rows: 3,
      group: "seo",
      description: "Không bắt buộc. Để trống sẽ dùng phần Tóm tắt. Nên 120–160 ký tự.",
      validation: (r) => r.max(170).warning("Nên dưới 160 ký tự."),
    }),
    defineField({
      name: "noindex",
      title: "Ẩn khỏi Google",
      type: "boolean",
      group: "seo",
      description: "Bật cho bài nháp công khai hoặc bài không muốn xuất hiện trên kết quả tìm kiếm.",
      initialValue: false,
    }),
  ],
  orderings: [{ title: "Mới nhất", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", date: "publishedAt", language: "language", media: "cover" },
    prepare: ({ title, date, language, media }) => ({
      title,
      subtitle: [language === "en" ? "EN" : "VI", date ? new Date(date).toLocaleDateString("vi-VN") : "Chưa đặt ngày"].join(" · "),
      media,
    }),
  },
});
