/**
 * PLACEHOLDER BLOG CONTENT — used until Sanity is connected.
 * Bodies are Portable Text (the format Sanity stores), built with a few tiny
 * helpers so the sample reads like prose: **bold**, *italic*, [label](https://…),
 * and internal links as [label](project:slug) / (product:slug) / (post:slug).
 */
import type { PortableTextBlock } from "@portabletext/react";
import { sampleImages as I } from "./sample-data";
import type {
  ImageAsset,
  Post,
  PostCategory,
  PostGalleryBlock,
  PostImageBlock,
  PostLinkCardBlock,
  PostVideoBlock,
} from "./types";

let counter = 0;
const key = () => `k${(++counter).toString(36)}`;

type Span = { _type: "span"; _key: string; text: string; marks: string[] };
type MarkDef = { _type: string; _key: string; [k: string]: unknown };

function inline(src: string) {
  const children: Span[] = [];
  const markDefs: MarkDef[] = [];
  const span = (text: string, marks: string[] = []): Span => ({ _type: "span", _key: key(), text, marks });
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index > last) children.push(span(src.slice(last, m.index)));
    if (m[1]) children.push(span(m[1], ["strong"]));
    else if (m[2]) children.push(span(m[2], ["em"]));
    else {
      const k = key();
      const [type, slug] = m[4].split(":");
      if (type === "project" || type === "product" || type === "post") {
        markDefs.push({ _type: "internalLink", _key: k, refType: type, slug, language: type === "post" ? "vi" : undefined });
      } else {
        markDefs.push({ _type: "link", _key: k, href: m[4] });
      }
      children.push(span(m[3], [k]));
    }
    last = re.lastIndex;
  }
  if (last < src.length) children.push(span(src.slice(last)));
  return { children, markDefs };
}

const block = (style: string, text: string, extra: Record<string, unknown> = {}) =>
  ({ _type: "block", _key: key(), style, ...inline(text), ...extra }) as PortableTextBlock;
const p = (t: string) => block("normal", t);
const h2 = (t: string) => block("h2", t);
const h3 = (t: string) => block("h3", t);
const quote = (t: string) => block("blockquote", t);
const li = (t: string, listItem: "bullet" | "number" = "bullet") => block("normal", t, { listItem, level: 1 });
const figure = (img: ImageAsset, caption?: string, layout: "normal" | "wide" = "normal"): PostImageBlock => ({
  _type: "image",
  _key: key(),
  ...img,
  caption,
  layout,
});
const gallery = (images: ImageAsset[], caption?: string): PostGalleryBlock => ({ _type: "gallery", _key: key(), images, caption });
const video = (url: string, caption?: string): PostVideoBlock => ({ _type: "videoEmbed", _key: key(), url, caption });
const linkCard = (url: string, title?: string, description?: string): PostLinkCardBlock => ({
  _type: "linkCard",
  _key: key(),
  url,
  title,
  description,
});

// ---------------------------------------------------------------- categories
export const postCategories: PostCategory[] = [
  {
    slug: "hau-truong",
    title: { vi: "Hậu trường", en: "Behind the Scenes" },
    description: {
      vi: "Câu chuyện phía sau các dự án: chuẩn bị, ngày quay, sự cố và cách xử lý.",
      en: "The stories behind the projects: prep, shoot days, problems and how we solved them.",
    },
  },
  {
    slug: "quay-phim",
    title: { vi: "Quay phim", en: "Cinematography" },
    description: {
      vi: "Ánh sáng, ống kính, bố cục và chuyển động máy — kinh nghiệm từ phim trường.",
      en: "Light, lenses, composition and camera movement — notes from set.",
    },
  },
  {
    slug: "mau-sac",
    title: { vi: "Màu sắc", en: "Colour Grading" },
    description: {
      vi: "Chỉnh màu, LUT và quy trình hậu kỳ cho phim, quảng cáo và MV.",
      en: "Colour grading, LUTs and post workflow for films, commercials and music videos.",
    },
  },
  {
    slug: "dao-dien",
    title: { vi: "Đạo diễn", en: "Directing" },
    description: {
      vi: "Kể chuyện, làm việc với diễn viên, ê-kíp và khách hàng.",
      en: "Storytelling and working with actors, crew and clients.",
    },
  },
];
const cat = (slug: string) => postCategories.find((c) => c.slug === slug);

// ---------------------------------------------------------------- posts
export const posts: Post[] = [
  {
    slug: "hau-truong-mua-nuoc-noi",
    language: "vi",
    title: "Hậu trường Mùa Nước Nổi: 12 ngày quay phim trên sông bằng ánh sáng tự nhiên",
    excerpt:
      "Không xe đèn, không máy phát — chỉ có mặt trời, dòng sông và một chiếc thuyền. Đây là cách chúng tôi quay phim ngắn Mùa Nước Nổi ở miền Tây.",
    cover: I.boats,
    category: cat("hau-truong"),
    tags: ["hậu trường", "ánh sáng tự nhiên", "phim ngắn", "miền Tây"],
    publishedAt: "2026-10-12T08:00:00+07:00",
    updatedAt: "2026-10-20T10:00:00+07:00",
    relatedProjects: ["mua-nuoc-noi"],
    body: [
      p("Mùa nước nổi chỉ kéo dài vài tuần mỗi năm. Khi nhận kịch bản, tôi biết mình không có thời gian quay lại nếu bỏ lỡ con nước — vậy nên mọi quyết định kỹ thuật đều xoay quanh một câu hỏi: **làm sao để ê-kíp nhỏ nhất vẫn quay được nhiều nhất trong ánh sáng đẹp nhất**."),
      h2("Vì sao chọn ánh sáng tự nhiên"),
      p("Đưa đèn lớn và máy phát xuống thuyền là bất khả thi. Nhưng lý do chính là cảm xúc: ánh nắng lọc qua hơi nước trên sông có một chất mềm mà rất khó dựng lại bằng đèn. Chúng tôi lên lịch quay theo mặt trời — sáng sớm và chiều muộn — và dùng giờ trưa để tập diễn và di chuyển."),
      quote("Đừng chống lại mặt trời. Hãy lên lịch quay theo nó."),
      h2("Máy quay trên thuyền"),
      p("Chúng tôi dùng [ARRI Alexa Mini](https://www.arri.com/en/camera-systems/cameras) với bộ ống kính Cooke Panchro/i Classic. Máy đặt trên gimbal gắn cố định vào mạn thuyền để giữ đường chân trời nhưng vẫn cho phép nhịp chòng chành tự nhiên của dòng sông."),
      figure(I.boats, "Cảnh mở đầu: thuyền rời bến lúc 5 giờ 40 sáng.", "wide"),
      h3("Giữ nhịp chòng chành"),
      p("Ổn định hoàn toàn sẽ làm hình ảnh mất đi cảm giác đang ở trên nước. Chúng tôi chỉnh gimbal ở mức phản hồi chậm để giữ khoảng 20% chuyển động thật — đủ để người xem cảm nhận dòng sông mà không bị chóng mặt."),
      video("https://www.youtube.com/watch?v=R6MlUcmOul8", "Trailer phim ngắn Mùa Nước Nổi"),
      h2("Chỉnh màu: phù sa và nắng chiều"),
      p("Bảng màu được xây quanh hai tông: nâu đỏ của phù sa và vàng cam của nắng chiều. Sau dự án này, tôi đóng gói quy trình thành [bộ LUT Mekong Film](product:mekong-film-luts) để dùng lại cho các phim khác."),
      gallery([I.boatCouple, I.river, I.bwWater], "Khung hình trích từ phim sau khi chỉnh màu."),
      h2("Những điều tôi rút ra"),
      li("Lịch quay theo mặt trời quan trọng hơn danh sách thiết bị."),
      li("Ê-kíp nhỏ di chuyển nhanh hơn — và diễn viên không bị áp lực."),
      li("Giữ lại một chút chuyển động thật làm khung hình sống hơn."),
      p("Xem thêm khung hình, ê-kíp và trailer đầy đủ ở [trang dự án Mùa Nước Nổi](project:mua-nuoc-noi)."),
    ],
  },
  {
    slug: "5-nguyen-tac-anh-sang-tu-nhien-phim-ngan",
    language: "vi",
    title: "5 nguyên tắc dùng ánh sáng tự nhiên cho phim ngắn kinh phí thấp",
    excerpt:
      "Ánh sáng tự nhiên là miễn phí nhưng không dễ dùng. Năm nguyên tắc tôi áp dụng ở mọi dự án — từ phim ngắn đến TVC — để khung hình trông có chủ đích.",
    cover: I.window,
    category: cat("quay-phim"),
    tags: ["ánh sáng", "quay phim", "phim ngắn", "kinh phí thấp"],
    publishedAt: "2026-09-03T08:00:00+07:00",
    updatedAt: "2026-09-03T08:00:00+07:00",
    relatedProjects: ["duong-ve", "anh-lua"],
    body: [
      p("Phần lớn phim ngắn đầu tay của tôi không có tiền thuê đèn. Điều đó buộc tôi học cách *đọc* ánh sáng trước khi bật máy. Dưới đây là năm nguyên tắc đã theo tôi suốt mười năm."),
      h2("1. Chọn giờ trước, chọn góc sau"),
      p("Cùng một bối cảnh, lúc 7 giờ sáng và 2 giờ chiều là hai bộ phim khác nhau. Hãy khảo sát bối cảnh vào đúng giờ dự định quay, và ghi lại hướng mặt trời bằng một ứng dụng la bàn."),
      linkCard(
        "https://en.wikipedia.org/wiki/Golden_hour_(photography)",
        "Golden hour (photography)",
        "Giờ vàng là gì và vì sao ánh sáng lúc bình minh, hoàng hôn lại mềm và ấm.",
      ),
      h2("2. Dùng cửa sổ như một chiếc softbox"),
      p("Một ô cửa sổ lớn, hướng bắc, là nguồn sáng mềm đẹp nhất bạn có thể có. Đặt diễn viên lệch 45 độ so với cửa sổ và để phía còn lại chìm vào bóng tối."),
      figure(I.window, "Nắng chiều qua ô cửa sổ — không cần thêm đèn."),
      h2("3. Bóng tối cũng là ánh sáng"),
      p("Thay vì cố chiếu sáng mọi thứ, hãy quyết định phần nào của khung hình sẽ tối. **Negative fill** — dùng tấm vải đen để chặn ánh sáng phản xạ — thường tạo khác biệt lớn hơn một chiếc đèn mới."),
      h2("4. Theo dõi nhiệt độ màu"),
      p("Ánh sáng tự nhiên thay đổi liên tục. Khoá white balance cho mỗi cảnh thay vì để tự động, để phần chỉnh màu sau này nhất quán."),
      h2("5. Luôn có phương án B"),
      li("Một tấm phản quang 5 trong 1.", "number"),
      li("Một đèn LED nhỏ chạy pin để bù ánh sáng mắt.", "number"),
      li("Lịch quay dự phòng cho ngày mưa.", "number"),
      p("Bạn muốn học kỹ hơn? Khoá [Quay phim điện ảnh từ A–Z](product:quay-phim-dien-anh) có hẳn một chương về ánh sáng tự nhiên."),
    ],
  },
  {
    slug: "chinh-mau-voi-lut-tu-log-den-look-dien-anh",
    language: "vi",
    title: "Chỉnh màu với LUT: từ footage Log đến look điện ảnh",
    excerpt:
      "LUT không phải phép màu. Đây là quy trình 4 bước tôi dùng để đưa footage Log về Rec.709, áp look và giữ màu da tự nhiên.",
    cover: I.nightCity,
    category: cat("mau-sac"),
    tags: ["chỉnh màu", "LUT", "DaVinci Resolve", "Log"],
    publishedAt: "2026-07-20T08:00:00+07:00",
    updatedAt: "2026-08-02T08:00:00+07:00",
    relatedProjects: ["dem-sai-gon"],
    body: [
      p("Nhiều bạn mua LUT, kéo vào timeline và thất vọng vì hình không giống ảnh mẫu. Vấn đề thường không nằm ở LUT mà ở **thứ tự các bước**."),
      h2("Bước 1: Cân bằng footage trước"),
      p("Chỉnh exposure và white balance trên footage Log gốc trước khi áp bất kỳ LUT nào. LUT được thiết kế cho một đầu vào chuẩn — đầu vào lệch thì đầu ra cũng lệch."),
      h2("Bước 2: Chuyển đổi màu (CST)"),
      p("Dùng Color Space Transform để đưa Log của máy bạn về Rec.709. Đây là bước kỹ thuật, không phải sáng tạo."),
      h2("Bước 3: Áp look"),
      p("Đặt LUT look ở một node riêng và giảm độ mạnh (key output gain) xuống 60–80%. Look đẹp nhất thường là look *không lộ*."),
      figure(I.nightCity, "Cảnh đêm Sài Gòn sau khi áp LUT Saigon Neon ở 70%.", "wide"),
      h2("Bước 4: Giữ màu da"),
      p("Dùng vectorscope và đường skin tone để kiểm tra. Nếu da bị lệch, cô lập vùng da bằng qualifier và kéo về đường skin line."),
      video("https://www.youtube.com/watch?v=eRsGyueVLvQ", "TVC Đêm Sài Gòn — chỉnh màu với bộ LUT Saigon Neon"),
      p("Bộ [Saigon Neon](product:saigon-neon-luts) được xây đúng theo quy trình này, kèm video hướng dẫn cài đặt cho DaVinci Resolve, Premiere Pro, Final Cut Pro và CapCut."),
    ],
  },
  {
    slug: "framing-for-the-phone-vertical-tiktok",
    language: "en",
    title: "Framing for the phone: what a TikTok campaign taught me about vertical",
    excerpt:
      "Cropping a horizontal master to 9:16 wastes the frame. Here is how we planned, lit and shot a vertical-first campaign from day one.",
    cover: I.faceDark,
    category: cat("dao-dien"),
    tags: ["vertical video", "TikTok", "directing", "composition"],
    publishedAt: "2026-08-28T08:00:00+07:00",
    updatedAt: "2026-08-28T08:00:00+07:00",
    relatedProjects: ["mot-phut-sai-gon", "huong-dem"],
    body: [
      p("Most brands still shoot horizontal and crop for social. For [Saigon in Sixty Seconds](project:mot-phut-sai-gon) we did the opposite: every shot was designed for a phone held upright."),
      h2("Compose for the thumb"),
      p("The bottom fifth of a TikTok frame is covered by captions and buttons. We kept faces and products in the upper two thirds and used the lower area for movement and texture."),
      figure(I.faceDark, "Faces sit high in the frame, clear of the interface."),
      h2("Light for a small screen"),
      p("Phones are viewed close and often outdoors. We lit with more contrast than we would for cinema and avoided crushed blacks that disappear on a bright screen."),
      h2("Edit to the first second"),
      li("Open on motion, not on a logo."),
      li("Cut every 1–2 seconds in the first five seconds."),
      li("Design the loop: the last frame should lead back into the first."),
      p("You can see two vertical campaigns on the [work page](project:huong-dem)."),
    ],
  },
];
