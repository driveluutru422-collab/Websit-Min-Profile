# Website portfolio — Đạo diễn & Đạo diễn hình ảnh

Website cá nhân song ngữ (Việt / Anh) phong cách **Cinematic Dark**, xây bằng **Next.js 16 (Node.js)**, nội dung quản lý bằng **Sanity CMS**, triển khai trên **Hostinger**.

| Trang | Đường dẫn |
| --- | --- |
| Trang chủ: showreel, dự án chọn lọc, giới thiệu, khách hàng, giải thưởng, LUT & khoá học | `/vi`, `/en` |
| Dự án — lọc theo vai trò (Đạo diễn / DOP) và thể loại (Phim, Quảng cáo, MV, Tài liệu, Phim doanh nghiệp, TikTok) | `/vi/work` |
| Chi tiết dự án: video (YouTube hoặc TikTok, video dọc có khung 9:16 riêng), ê-kíp, khung hình, hậu trường | `/vi/work/<slug>` |
| Blog: danh sách, chuyên mục, bài viết (mục lục, ảnh, video, thẻ liên kết, RSS) | `/vi/blog`, `/vi/blog/category/<slug>`, `/vi/blog/<slug>`, `/vi/blog/rss.xml` |
| LUT & Khoá học (mua qua Zalo, không thanh toán trên web) | `/vi/shop`, `/vi/shop/<slug>` |
| Giới thiệu | `/vi/about` |
| Liên hệ (form gửi email) | `/vi/contact` |

> Hiện website đang dùng **nội dung mẫu** trong `src/lib/sample-data.ts` (tên “Nguyễn Văn A”, khách hàng, giải thưởng, video đều là ví dụ). Ảnh mẫu lấy từ Unsplash (miễn phí), video mẫu là phim mở của Blender, logo khách hàng mẫu nằm trong `public/sample/logos/` (thương hiệu giả). Khi kết nối Sanity, website sẽ tự chuyển sang nội dung thật của bạn.

---

## 1. Chạy trên máy

Cần Node.js 20.9 trở lên.

```powershell
npm install
npm run dev
```

Mở http://localhost:3000.

Build thử bản production:

```powershell
npm run build
npm start
```

---

## 2. Kết nối Sanity CMS (trang quản trị)

Sanity miễn phí cho quy mô cá nhân. Trang quản trị nằm trong thư mục `studio/` và được host miễn phí tại `https://<ten-ban>.sanity.studio`.

1. Tạo tài khoản và project tại https://www.sanity.io/manage → ghi lại **Project ID**. Dataset để `production`, chế độ **Public**.
2. Tạo file `studio/.env`:
   ```
   SANITY_STUDIO_PROJECT_ID=<project id>
   SANITY_STUDIO_DATASET=production
   SANITY_STUDIO_HOST=<ten-ban>
   ```
3. Cài và đưa trang quản trị lên mạng:
   ```powershell
   cd studio
   npm install
   npx sanity login
   npm run deploy
   ```
4. Mở `https://<ten-ban>.sanity.studio`, điền **Cài đặt chung** trước, rồi thêm Dự án, LUT & Khoá học, Khách hàng, Giải thưởng.
5. Thêm biến môi trường cho website (file `.env.local` khi chạy trên máy, hoặc trong Hostinger):
   ```
   SANITY_PROJECT_ID=<project id>
   SANITY_DATASET=production
   REVALIDATE_SECRET=<một chuỗi ngẫu nhiên dài>
   ```
6. **Cập nhật tức thì:** ở sanity.io/manage → API → Webhooks → *Create webhook*:
   - URL: `https://tenmien.com/api/revalidate?secret=<REVALIDATE_SECRET>`
   - Trigger on: Create, Update, Delete · HTTP method: POST

   Không có webhook thì website vẫn tự làm mới nội dung mỗi giờ.
7. **Tự dịch sang tiếng Anh bằng Gemini (không bắt buộc):** chỉ cần điền cột *Tiếng Việt*, bấm **Publish** — vài giây sau cột *English* tự có bản dịch để bạn đọc lại và sửa nếu muốn.
   - Lấy API key **miễn phí** tại https://aistudio.google.com/apikey (đăng nhập bằng tài khoản Google). Gói Google AI Pro dùng cho ứng dụng Gemini *không* bao gồm API, nhưng API có hạn mức miễn phí, đủ cho việc dịch portfolio.
   - Tạo token ghi cho Sanity: sanity.io/manage → API → Tokens → *Add API token*, quyền **Editor**.
   - Thêm vào biến môi trường của website (Hostinger hoặc `.env.local`):
     ```
     GEMINI_API_KEY=<key từ AI Studio>
     SANITY_WRITE_TOKEN=<token Editor>
     ```
   - Dùng chung webhook ở bước 6, không cần tạo thêm.
   - Chỉ dịch ô English **đang trống**, chữ bạn tự viết không bao giờ bị ghi đè. Muốn dịch lại một ô: xoá chữ tiếng Anh rồi Publish.
   - Đã có sẵn nhiều nội dung trước khi bật? Dịch hết một lần bằng lệnh (thay tên miền và secret):
     ```powershell
     Invoke-RestMethod -Method Post "https://tenmien.com/api/translate?secret=<REVALIDATE_SECRET>&all=1"
     ```
   - Bài blog không tự dịch (mỗi bài viết một ngôn ngữ; bản tiếng Anh hiện bài tiếng Việt kèm nhãn).
   - Lưu ý: ở hạn mức miễn phí, Google có thể dùng nội dung gửi lên để cải thiện sản phẩm — với nội dung portfolio vốn công khai thì không ảnh hưởng.

**Mẹo về video:** dán link YouTube hoặc link TikTok đầy đủ (`tiktok.com/@ten/video/123…`, không dùng link rút gọn `vm.tiktok.com`) vào ô “Video”. Link TikTok và YouTube Shorts tự hiện khung dọc 9:16; video dọc đăng như video YouTube thường thì bật “Video dọc”. Muốn có clip chạy khi rê chuột lên dự án (trên điện thoại clip tự chạy khi cuộn tới), hoặc video nền trang chủ, hãy tải lên file MP4 ngắn, không tiếng (5–30 giây, dưới 15 MB).

**Mẹo về ảnh:** khi tải ảnh lên, bấm vào ảnh và chọn **điểm lấy nét (hotspot)** vào chủ thể. Website cắt ảnh theo đúng khung từng chỗ (ảnh bìa dọc trên điện thoại, thẻ dự án 4:5…) và luôn giữ điểm đó trong khung.

**Ê-kíp (credits):** trong mỗi dự án, tab *Ê-kíp* → thêm bao nhiêu dòng cũng được. Mỗi dòng chọn **Vị trí** từ danh sách (website tự hiện tên tiếng Anh) hoặc chọn “Khác” để tự gõ tên vị trí VI/EN; ô **Tên** nhận nhiều người (gõ tên rồi nhấn Enter). Kéo thả để sắp xếp: 6 dòng đầu luôn hiện, các dòng sau gom vào mục “Các vị trí còn lại”.

**Bố cục dự án:** thẻ dự án giữ đúng khung của tác phẩm — ngang 16:9 cho Phim, Quảng cáo, MV, Tài liệu, Phim doanh nghiệp; dọc 9:16 cho TikTok — và các thẻ trong cùng một hàng luôn cao bằng nhau. Dự án TikTok nên dùng ảnh bìa dọc.

**Viết blog:** mục *Bài viết (Blog)* trong trang quản trị.
- **Nội dung:** dùng *Tiêu đề lớn (H2)* cho các phần chính — website tự tạo mục lục. Nút **+** trong ô nội dung chèn: *Ảnh* (bắt buộc mô tả alt; chọn “Rộng” để ảnh tràn ra hai bên), *Bộ ảnh*, *Video* (YouTube, TikTok, Vimeo phát ngay trong bài) và *Thẻ liên kết* (dán link bất kỳ — tiêu đề, mô tả, ảnh được tự lấy từ trang đó).
- **Link:** bôi đen chữ → biểu tượng link: *Link tới trang khác* (mở tab mới; bật “quảng cáo / tài trợ” nếu là link được trả tiền) hoặc *Link tới dự án / sản phẩm / bài viết* trên website.
- **SEO:** mỗi bài chỉ viết bằng một ngôn ngữ (tab *Phân loại* → Ngôn ngữ); nếu có bản dịch thì chọn ở “Bản dịch của bài này”. Tab *SEO* cho phép đặt riêng tiêu đề/mô tả trên Google. Website tự thêm: thẻ canonical, hreflang, Open Graph kiểu *article*, dữ liệu có cấu trúc *BlogPosting* + *Breadcrumb*, sitemap và RSS.
- Thêm **Dự án liên quan** để cuối bài dẫn người đọc sang portfolio.

**Logo khách hàng:** mục *Khách hàng* → tải logo **SVG hoặc PNG nền trong suốt**, cắt sát mép. Mặc định logo được chuyển thành màu trắng cho đồng bộ trên nền tối (chọn “Giữ nguyên màu gốc” nếu muốn). Website tự cân kích thước để logo dài và logo vuông trông nặng nhẹ như nhau. Chưa có logo thì hiện tên khách hàng.

---

## 3. Đưa code lên GitHub

```powershell
git remote add origin https://github.com/<tai-khoan>/<ten-repo>.git
git push -u origin main
```

---

## 4. Triển khai lên Hostinger

Cần gói **Business / Không giới hạn** hoặc **Cloud**. Các gói Đơn (Single) / Premium không chạy được ứng dụng Node.js.

1. hPanel → **Websites** → **Create site** → **Web App**.
2. **Connect a domain**: chọn tên miền (tên miền miễn phí đi kèm gói, hoặc tên miền đã có), hoặc **Continue with temporary domain** để chạy thử trên địa chỉ `…hostingersite.com` trước.
3. **Deploy your web app** → **Import your Git repository** → **Connect with GitHub** → **Authorize** → chọn repo này → **Next**.
4. **Build configuration** (Hostinger tự nhận ra Next.js — kiểm tra lại):
   - Framework preset: **Next.js** · Branch: `main` · Root directory: để mặc định (gốc repo)
   - Node version: **22.x** (hoặc 24.x) · Package manager: **npm**
   - Build command: `npm run build`
5. **Environment Variables** → **Add**: chép từng dòng từ file `.env.hostinger` (tạo sẵn trên máy, không có trên GitHub) — ít nhất `SITE_URL`, `REVALIDATE_SECRET` và nhóm `SMTP_*`.
6. **Continue** → **Deploy**. Xem tiến trình ở **Build logs**; xong sẽ hiện **Deployment completed!** kèm đường dẫn website.
7. Từ đó, **mỗi lần push lên `main`, Hostinger tự build và triển khai lại**.

> **Đổi biến môi trường sau này** (ví dụ thêm `SANITY_PROJECT_ID`): sửa ở **Environment Variables** rồi bấm **Settings & Redeploy** → Redeploy, vì nhiều trang được dựng sẵn lúc build.
>
> **Chặn Google khi chưa có nội dung thật:** chừng nào chưa có `SANITY_PROJECT_ID`, website tự báo cho Google *không* lập chỉ mục (robots.txt + thẻ noindex), để thông tin mẫu “Nguyễn Văn A” không lên kết quả tìm kiếm. Kết nối Sanity xong là tự mở lại. (Muốn mở sớm: thêm `ALLOW_INDEXING=true`.)

### Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `SITE_URL` | nên có | Tên miền, ví dụ `https://tenban.com` (dùng cho SEO, sitemap) |
| `SANITY_PROJECT_ID` | khi dùng CMS | Project ID của Sanity |
| `SANITY_DATASET` | — | Mặc định `production` |
| `REVALIDATE_SECRET` | khi dùng webhook | Chuỗi bí mật cho `/api/revalidate` và `/api/translate` |
| `GEMINI_API_KEY` | khi tự dịch | API key từ Google AI Studio |
| `SANITY_WRITE_TOKEN` | khi tự dịch | Token Sanity quyền Editor, để ghi bản dịch |
| `GEMINI_MODEL` | — | Mặc định `gemini-3.8-flash` |
| `SMTP_HOST` | cho form liên hệ | `smtp.hostinger.com` |
| `SMTP_PORT` | — | `465` |
| `SMTP_USER` | cho form liên hệ | Email tạo trong Hostinger, ví dụ `hello@tenban.com` |
| `SMTP_PASS` | cho form liên hệ | Mật khẩu của email đó |
| `CONTACT_TO` | — | Email nhận tin nhắn (mặc định = `SMTP_USER`) |
| `ALLOW_INDEXING` | — | `true` để cho Google lập chỉ mục khi chưa kết nối Sanity (mặc định: chặn) |

Xem mẫu trong `.env.example`. **Không commit file `.env.local` lên GitHub.**

---

## 5. Cấu trúc code

```
src/
  app/[locale]/        các trang (vi / en)
  app/api/contact/     gửi email từ form liên hệ
  app/api/revalidate/  webhook làm mới nội dung từ Sanity
  components/          header, hero, lưới dự án, lightbox, form…
  i18n/dictionaries.ts toàn bộ chữ giao diện (VI / EN)
  lib/content.ts       lấy nội dung (Sanity hoặc dữ liệu mẫu)
  lib/sample-data.ts   nội dung mẫu
  app/globals.css      màu sắc, font, hiệu ứng (design tokens)
studio/                trang quản trị Sanity
```

**Thiết kế:** nền đen trung tính để màu của thước phim nổi bật, một màu nhấn vàng tungsten (#D9A54A). Font Inter (giao diện), Playfair Display nghiêng (tiêu đề) và JetBrains Mono (thông số, timecode), cả ba đều hỗ trợ tiếng Việt. Có lớp hạt phim, khung ngắm (viewfinder) và timecode chạy. Hiệu ứng chuyển động tự tắt khi người xem bật “giảm chuyển động”.
