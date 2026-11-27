/**
 * PLACEHOLDER CONTENT
 * -------------------
 * Used until Sanity CMS is connected (see README). Names, clients, awards and
 * videos below are examples only. Images are free photos from Unsplash and the
 * YouTube IDs point to Blender open movies.
 */
import { CREDIT_ROLES, type CreditRoleKey } from "./credit-roles";
import type { Award, Client, Credit, ImageAsset, L10n, Product, Project, Settings, Video } from "./types";

type Ratio = "16:9" | "2.39:1" | "3:2" | "4:5" | "2:3";
const SIZES: Record<Ratio, [number, number]> = {
  "16:9": [2400, 1350],
  "2.39:1": [2400, 1004],
  "3:2": [2400, 1600],
  "4:5": [1600, 2000],
  "2:3": [1600, 2400],
};

const img = (id: string, alt: string, ratio: Ratio = "16:9"): ImageAsset => {
  const [width, height] = SIZES[ratio];
  return {
    url: `https://images.unsplash.com/photo-${id}?ar=${ratio}&fit=crop&crop=entropy`,
    width,
    height,
    alt,
  };
};

const yt = (id: string, vertical = false): Video => ({ provider: "youtube", id, vertical });

// ---------------------------------------------------------------- images
const I = {
  boats: img("1626743656249-5d8fa287b941", "Thuyền trên sông giữa núi đá vôi", "2.39:1"),
  moto: img("1647763875497-a819b0aba755", "Người lái xe máy trên phố đêm", "16:9"),
  fogRoad: img("1578429827733-272eb6d7972e", "Con đường vắng trong sương mù", "2.39:1"),
  cliffs: img("1504457047772-27faf1c00561", "Ngôi nhà trắng giữa hai vách đá", "16:9"),
  waterCity: img("1636766812350-c2842e8c6b76", "Người đàn ông đứng trước mặt nước, thành phố phía xa", "16:9"),
  bonfire: img("1625851823298-70d1151f5b71", "Bóng người quanh đống lửa trong đêm", "2.39:1"),
  sky: img("1739416395793-66ba6998c092", "Bầu trời nhiều mây", "16:9"),
  trails: img("1506606401543-2e73709cebb4", "Vệt đèn xe phơi sáng trên cao tốc", "16:9"),
  hallway: img("1608126199278-50a5f584dbdd", "Bóng người đi trong hành lang", "2.39:1"),
  grayJacket: img("1610847455028-9e55e62bac33", "Người đàn ông áo xám đứng trên sàn gạch", "2.39:1"),
  smoke: img("1579024608779-8eadd0f595b0", "Cận cảnh người đàn ông hút thuốc", "2.39:1"),
  eye: img("1505274664176-44ccaa7969a8", "Con mắt xanh hiện ra từ bóng tối", "2.39:1"),
  faceDark: img("1515138692129-197a2c608cfd", "Khuôn mặt người phụ nữ trên nền đen", "4:5"),
  redBridge: img("1616864202566-fbc4c67e2174", "Người đàn ông ngồi trên cây cầu đỏ về đêm", "16:9"),
  darkStreet: img("1734635701461-0879f73e1c9a", "Con phố tối với đèn đường", "2.39:1"),
  loneTree: img("1707340733209-d8adf5ad25e6", "Cái cây đơn độc giữa cánh đồng", "2.39:1"),
  bwWater: img("1718086436850-ac77db40dadb", "Mặt nước đen trắng", "2.39:1"),
  tunnel: img("1663647212123-fddba05b308f", "Đường hầm có biển báo", "16:9"),
  orangeDress: img("1685714628080-356a7cddcf66", "Người phụ nữ váy cam bên tảng đá", "4:5"),
  boatCouple: img("1706462223584-389e88c0d5c2", "Hai người trên chiếc thuyền", "2.39:1"),
  river: img("1725209285038-a7d2192e74a5", "Dòng sông chảy qua rừng xanh", "16:9"),
  greenPath: img("1754728199470-442fc69eda00", "Người đi trên lối mòn xanh", "2.39:1"),
  window: img("1766088130257-aaf9688e755a", "Nắng ấm xuyên qua ô cửa sổ", "3:2"),
  nightCity: img("1544259342-306eccfec481", "Thành phố về đêm", "16:9"),
  // behind the scenes
  clapRoad: img("1485846234645-a62644f84728", "Clapperboard bên đường", "3:2"),
  soundstage: img("1612544409025-e1f6a56c1152", "Ê-kíp làm việc trong trường quay", "3:2"),
  crewCamera: img("1632187981988-40f3cbaeef5e", "Ê-kíp quanh máy quay", "3:2"),
  cameraHall: img("1759417501248-0aa9489dab3f", "Máy quay điện ảnh trong hành lang trường quay", "3:2"),
  studio: img("1471341971476-ae15ff5dd4ea", "Máy quay trong studio", "3:2"),
  clapper: img("1515634928627-2a4e0dae3ddf", "Người cầm clapperboard", "3:2"),
  crewCamera2: img("1632187989763-c9c620420b4d", "Ê-kíp chuẩn bị cảnh quay", "3:2"),
  crewRoom: img("1658042250011-2dd5c9b514c8", "Ê-kíp trong phòng", "3:2"),
  crewSky: img("1782889187454-a568fe1f20e2", "Ê-kíp với máy quay lớn dưới bầu trời nhiều mây", "3:2"),
  portrait: img("1587050265310-1a2d98ccce5f", "Chân dung đạo diễn cầm máy quay", "4:5"),
  lensFlare: img("1765391024047-dd93686559a4", "Vệt loé sáng vàng trên nền tối", "16:9"),
};

/** Shared with sample-blog.ts. */
export const sampleImages = I;

// ---------------------------------------------------------------- settings
export const settings: Settings = {
  name: "Nguyễn Văn A",
  roles: { vi: "Đạo diễn & Đạo diễn hình ảnh", en: "Director & Cinematographer" },
  tagline: {
    vi: "Kể chuyện bằng ánh sáng, nhịp điệu và khoảng lặng.",
    en: "Telling stories with light, rhythm and silence.",
  },
  intro: {
    vi: "Tôi là đạo diễn và đạo diễn hình ảnh làm việc tại TP. Hồ Chí Minh. Hơn mười năm qua, tôi thực hiện phim ngắn, quảng cáo và MV cho các nhãn hàng và nghệ sĩ trong và ngoài nước.",
    en: "I’m a director and cinematographer based in Ho Chi Minh City. For more than a decade I’ve made short films, commercials and music videos for brands and artists in Vietnam and abroad.",
  },
  bio: [
    {
      vi: "Tôi bắt đầu với chiếc máy ảnh cũ của bố và những thước phim quay vội trên phố Sài Gòn. Từ đó, câu hỏi tôi luôn theo đuổi là: làm sao để một khung hình khiến người xem dừng lại và cảm thấy điều gì đó.",
      en: "I started with my father’s old camera and hurried footage on the streets of Saigon. Since then, one question has stayed with me: how can a single frame make someone stop and feel something?",
    },
    {
      vi: "Ở vai trò đạo diễn, tôi tìm kiếm sự chân thật trong diễn xuất và nhịp kể chuyện tiết chế. Ở vai trò đạo diễn hình ảnh, tôi làm việc với ánh sáng tự nhiên, ống kính cổ điển và bảng màu được thiết kế riêng cho từng câu chuyện.",
      en: "As a director I look for honest performances and restrained storytelling. As a cinematographer I work with natural light, vintage glass and a palette designed for each story.",
    },
    {
      vi: "Các dự án của tôi đã được tuyển chọn tại nhiều liên hoan phim và đồng hành cùng hơn năm mươi nhãn hàng. Ngoài công việc, tôi chia sẻ kinh nghiệm qua các khoá học quay phim và bộ LUT màu được dùng trong chính các dự án thực tế.",
      en: "My work has screened at festivals and partnered with more than fifty brands. Off set, I share what I’ve learned through cinematography courses and the colour LUTs I use on real productions.",
    },
  ],
  location: { vi: "TP. Hồ Chí Minh, Việt Nam", en: "Ho Chi Minh City, Vietnam" },
  portrait: I.portrait,
  heroImages: [I.boats, I.moto, I.fogRoad, I.cliffs],
  showreelYoutubeId: "aqz-KE-bpKQ",
  stats: [
    { value: "10+", label: { vi: "Năm kinh nghiệm", en: "Years behind the camera" } },
    { value: "120+", label: { vi: "Dự án hoàn thành", en: "Projects delivered" } },
    { value: "08", label: { vi: "Giải thưởng & tuyển chọn", en: "Awards & selections" } },
  ],
  email: "hello@yourdomain.com",
  phone: "+84 900 000 000",
  zaloUrl: "https://zalo.me/84900000000",
  socials: {
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    facebook: "https://facebook.com/",
    tiktok: "https://tiktok.com/",
  },
  siteUrl: "https://yourdomain.com",
};

// ---------------------------------------------------------------- projects
/** [role, ...names] — role is a key from CREDIT_ROLES or a custom { vi, en }. */
const crew = (rows: [CreditRoleKey | L10n, ...string[]][]): Credit[] =>
  rows.map(([role, ...names]) => ({ role: typeof role === "string" ? CREDIT_ROLES[role] : role, names }));
const DIRECTOR_DOP: L10n = { vi: "Đạo diễn & Quay phim", en: "Director & DOP" };

export const projects: Project[] = [
  {
    slug: "mua-nuoc-noi",
    title: { vi: "Mùa Nước Nổi", en: "The Flood Season" },
    year: 2025,
    roles: ["director", "dop"],
    category: "film",
    video: yt("R6MlUcmOul8"),
    cover: I.boats,
    summary: {
      vi: "Một người lái đò già và mùa nước cuối cùng của làng.",
      en: "An old ferryman and the last flood season of his village.",
    },
    description: [
      {
        vi: "Phim ngắn 18 phút quay trọn tại miền Tây trong mười hai ngày nước lên. Toàn bộ phim dùng ánh sáng tự nhiên, máy quay đặt trên thuyền để giữ nhịp chòng chành của dòng sông.",
        en: "An 18-minute short filmed in the Mekong Delta over twelve days of rising water. Lit entirely with natural light, the camera stayed on the boat to keep the river’s sway in every shot.",
      },
      {
        vi: "Bảng màu lấy cảm hứng từ phù sa và nắng chiều, được chỉnh màu bằng bộ LUT “Mekong Film” mà tôi phát triển sau dự án này.",
        en: "The palette draws on silt and late-afternoon sun, graded with the “Mekong Film” LUT pack I developed after this project.",
      },
    ],
    format: "ARRI Alexa Mini · Cooke Panchro/i Classic · 2.39:1",
    credits: crew([
      ["director", "Nguyễn Văn A"],
      ["dop", "Nguyễn Văn A"],
      ["producer", "Trần Thị B"],
      ["writer", "Nguyễn Văn A", "Trần Thị B"],
      ["cast", "Ông Sáu", "Bé Na", "Chú Tư"],
      ["editor", "Lê Văn C"],
      ["colorist", "Phạm D"],
      ["music", "Hoàng E"],
      ["assistant-director", "Võ P"],
      ["focus-puller", "Kiều Q"],
      ["gaffer", "Vũ H"],
      ["key-grip", "Lâm R"],
      ["production-designer", "Hà S"],
      ["sound-recordist", "Đặng M"],
      ["sound-designer", "Tạ T"],
      [{ vi: "Lái thuyền", en: "Boat Captain" }, "Út Mười"],
      ["bts", "Phan U"],
    ]),
    stills: [I.boats, I.boatCouple, I.river, I.bwWater],
    bts: [I.crewSky, I.clapRoad, I.crewCamera],
    featured: true,
  },
  {
    slug: "dem-sai-gon",
    title: { vi: "Đêm Sài Gòn", en: "Saigon Nights" },
    client: "Aurora Motors",
    year: 2025,
    roles: ["dop"],
    category: "commercial",
    video: yt("eRsGyueVLvQ"),
    cover: I.moto,
    summary: {
      vi: "TVC 60 giây cho dòng xe máy điện mới, quay trọn trong một đêm.",
      en: "A 60-second spot for a new electric scooter, shot in a single night.",
    },
    description: [
      {
        vi: "Chúng tôi biến những con phố quen thuộc của Quận 1 thành một bản giao hưởng ánh đèn neon. Phần lớn cảnh quay dùng xe camera chuyên dụng và ánh sáng thực tế của thành phố.",
        en: "We turned District 1’s familiar streets into a symphony of neon. Most shots were done from a camera car using the city’s own practical light.",
      },
    ],
    format: "RED V-Raptor · Sigma Cine FF · 16:9",
    credits: crew([
      ["director", "Đỗ F"],
      ["dop", "Nguyễn Văn A"],
      ["agency", "Studio G"],
      ["gaffer", "Vũ H"],
    ]),
    stills: [I.moto, I.darkStreet, I.nightCity, I.trails],
    bts: [I.cameraHall, I.studio],
    featured: true,
  },
  {
    slug: "hoi-tho",
    title: { vi: "Hơi Thở", en: "Breath" },
    client: "Sóng Records",
    year: 2024,
    roles: ["director"],
    category: "music-video",
    video: yt("WhWc3b3KhnY"),
    cover: I.waterCity,
    summary: {
      vi: "MV ballad về khoảnh khắc buông bỏ, quay một cảnh dài không cắt.",
      en: "A ballad video about letting go, filmed as one unbroken take.",
    },
    description: [
      {
        vi: "Toàn bộ MV là một cú máy liền mạch dài bốn phút, được dàn dựng chính xác theo từng nhịp của bài hát.",
        en: "The whole video is a single four-minute take, choreographed beat by beat to the song.",
      },
    ],
    format: "Sony Venice 2 · Atlas Orion Anamorphic · 2.39:1",
    credits: crew([
      ["director", "Nguyễn Văn A"],
      ["dop", "Bùi I"],
      ["artist", "Ca sĩ K"],
    ]),
    stills: [I.waterCity, I.redBridge, I.faceDark],
    bts: [I.crewRoom, I.clapper],
    featured: true,
  },
  {
    slug: "duong-ve",
    title: { vi: "Đường Về", en: "The Way Home" },
    year: 2024,
    roles: ["dop"],
    category: "film",
    video: yt("Y-rmzh0PI3c"),
    cover: I.fogRoad,
    summary: {
      vi: "Phim ngắn về người con trở lại quê nhà sau mười năm.",
      en: "A short about a son returning home after ten years.",
    },
    description: [
      {
        vi: "Chúng tôi chọn quay vào những giờ sương sớm để giữ cảm giác lửng lơ giữa ký ức và hiện tại.",
        en: "We shot in the early-morning fog to hold the feeling of hanging between memory and the present.",
      },
    ],
    format: "ARRI Alexa 35 · Zeiss Super Speed · 2.39:1",
    credits: crew([
      ["director", "Mai L"],
      ["dop", "Nguyễn Văn A"],
    ]),
    stills: [I.fogRoad, I.loneTree, I.greenPath],
    bts: [I.soundstage],
    featured: true,
  },
  {
    slug: "mot-phut-sai-gon",
    title: { vi: "Một Phút Sài Gòn", en: "Saigon in Sixty Seconds" },
    client: "Lumen Coffee",
    year: 2025,
    roles: ["director", "dop"],
    category: "tiktok",
    // Placeholder: replace with the real TikTok link (tiktok.com/@name/video/…) in the CMS.
    video: yt("aqz-KE-bpKQ", true),
    cover: I.faceDark,
    summary: {
      vi: "Chuỗi video dọc 60 giây cho chiến dịch mùa hè trên TikTok.",
      en: "A series of 60-second vertical films for a summer TikTok campaign.",
    },
    description: [
      {
        vi: "Năm video dọc quay trong hai ngày, bố cục được thiết kế riêng cho màn hình điện thoại thay vì cắt lại từ bản ngang.",
        en: "Five vertical films shot over two days, framed for the phone screen from the start rather than cropped from a horizontal master.",
      },
    ],
    format: "Sony FX3 · Sigma Art · 9:16",
    credits: crew([
      [DIRECTOR_DOP, "Nguyễn Văn A"],
      ["agency", "Studio G"],
    ]),
    stills: [I.faceDark, I.orangeDress],
    bts: [],
    featured: false,
  },
  {
    slug: "anh-lua",
    title: { vi: "Ánh Lửa", en: "Embers" },
    year: 2023,
    roles: ["director", "dop"],
    category: "documentary",
    video: yt("mN0zPOpADL4"),
    cover: I.bonfire,
    summary: {
      vi: "Phim tài liệu về những người giữ lửa nghề rèn cuối cùng ở Tây Bắc.",
      en: "A documentary on the last blacksmiths keeping their craft alive in the northwest.",
    },
    description: [
      {
        vi: "Ê-kíp ba người sống cùng các nghệ nhân trong ba tuần, quay hoàn toàn bằng ánh lửa và ánh sáng tự nhiên.",
        en: "A crew of three lived alongside the smiths for three weeks, filming only by firelight and daylight.",
      },
    ],
    format: "Canon C300 Mk III · Canon K35 · 1.85:1",
    credits: crew([
      [DIRECTOR_DOP, "Nguyễn Văn A"],
      ["sound-recordist", "Đặng M"],
    ]),
    stills: [I.bonfire, I.smoke, I.window],
    bts: [I.crewCamera2],
    featured: true,
  },
  {
    slug: "bay-cung-ban",
    title: { vi: "Bay Cùng Bạn", en: "Fly With You" },
    client: "Kite Airlines",
    year: 2023,
    roles: ["director"],
    category: "commercial",
    video: yt("_cMxraX_5RE"),
    cover: I.sky,
    summary: {
      vi: "Chiến dịch thương hiệu Tết về những chuyến bay đưa người con xa trở về.",
      en: "A Tết brand campaign about flights that bring people home.",
    },
    description: [
      {
        vi: "Ba câu chuyện đan xen, quay tại ba thành phố trong năm ngày, kết thúc bằng một bữa cơm sum họp.",
        en: "Three intertwined stories shot across three cities in five days, ending at one family dinner table.",
      },
    ],
    format: "ARRI Alexa Mini LF · Signature Primes · 16:9",
    credits: crew([
      ["director", "Nguyễn Văn A"],
      ["dop", "Bùi I"],
      ["agency", "Studio G"],
    ]),
    stills: [I.sky, I.tunnel, I.window],
    bts: [I.crewSky, I.studio],
    featured: false,
  },
  {
    slug: "huong-dem",
    title: { vi: "Hương Đêm", en: "Night Brew" },
    client: "Hương Tea",
    year: 2024,
    roles: ["director"],
    category: "tiktok",
    // Placeholder: replace with the real TikTok link in the CMS.
    video: yt("aqz-KE-bpKQ", true),
    cover: I.orangeDress,
    summary: {
      vi: "Ba video dọc 30 giây giới thiệu dòng trà ủ lạnh mới.",
      en: "Three 30-second vertical films for a new cold-brew tea.",
    },
    description: [
      {
        vi: "Mỗi video là một cú máy liền, quay bằng gimbal trong quán vào giờ đóng cửa, ánh sáng chỉ từ đèn quầy.",
        en: "Each film is a single gimbal take inside the shop after closing, lit only by the bar lights.",
      },
    ],
    format: "Sony FX3 · 9:16",
    credits: crew([
      ["director", "Nguyễn Văn A"],
      ["dop", "Bùi I"],
      ["client", "Hương Tea"],
    ]),
    stills: [I.orangeDress, I.window],
    bts: [],
    featured: false,
  },
  {
    slug: "hai-muoi-nam",
    title: { vi: "Hai Mươi Năm", en: "Twenty Years On" },
    client: "Northwind Bank",
    year: 2024,
    roles: ["director"],
    category: "corporate",
    video: yt("aqz-KE-bpKQ"),
    cover: I.grayJacket,
    summary: {
      vi: "Phim doanh nghiệp kỷ niệm 20 năm, kể qua lời những nhân viên đầu tiên.",
      en: "A 20th-anniversary corporate film told by the company’s first employees.",
    },
    description: [
      {
        vi: "Thay vì những con số, chúng tôi để mười hai nhân viên kỳ cựu kể lại ngày đầu đi làm — phỏng vấn quay hai máy, xen kẽ hình ảnh tư liệu được phục dựng màu.",
        en: "Instead of figures, twelve long-serving staff recall their first day — two-camera interviews intercut with colour-restored archive footage.",
      },
    ],
    format: "ARRI Alexa Mini · Zeiss Supreme · 16:9",
    credits: crew([
      ["director", "Nguyễn Văn A"],
      ["dop", "Bùi I"],
      ["editor", "Lê Văn C"],
    ]),
    stills: [I.grayJacket, I.hallway, I.window],
    bts: [I.crewRoom],
    featured: false,
  },
  {
    slug: "thanh-pho-khong-ngu",
    title: { vi: "Thành Phố Không Ngủ", en: "Sleepless City" },
    client: "Sóng Records",
    year: 2022,
    roles: ["dop"],
    category: "music-video",
    video: yt("UXqq0ZvbOnk"),
    cover: I.trails,
    summary: {
      vi: "MV hip-hop với ánh sáng thực tế của thành phố và máy quay cầm tay.",
      en: "A hip-hop video lit by the city itself, all handheld.",
    },
    description: [
      {
        vi: "Quay cầm tay suốt hai đêm, dùng đèn LED nhỏ giấu trong khung hình để giữ năng lượng thô của bài hát.",
        en: "Two nights of handheld shooting, with small LEDs hidden in frame to keep the track’s raw energy.",
      },
    ],
    format: "Sony FX6 · Vintage Helios 44 · 16:9",
    credits: crew([
      ["director", "Đỗ F"],
      ["dop", "Nguyễn Văn A"],
    ]),
    stills: [I.trails, I.nightCity, I.darkStreet],
    bts: [I.crewRoom],
    featured: false,
  },
  {
    slug: "vach-da",
    title: { vi: "Vách Đá", en: "The Cliff" },
    year: 2022,
    roles: ["director", "dop"],
    category: "film",
    video: yt("pKmSdY56VtY"),
    cover: I.cliffs,
    summary: {
      vi: "Hai chị em và một bí mật bị chôn giấu bên vách đá.",
      en: "Two sisters and a secret buried by the cliffs.",
    },
    description: [
      {
        vi: "Phim ngắn đầu tay của tôi, được tuyển chọn tại liên hoan phim ngắn khu vực Đông Nam Á.",
        en: "My first short film, selected for a Southeast Asian short film festival.",
      },
    ],
    format: "Blackmagic URSA 4.6K · Rokinon Cine · 2.39:1",
    credits: crew([
      [DIRECTOR_DOP, "Nguyễn Văn A"],
      ["cast", "Ngô N", "Lý O"],
    ]),
    stills: [I.cliffs, I.orangeDress, I.eye, I.hallway],
    bts: [I.clapper, I.crewCamera],
    featured: false,
  },
];

// ---------------------------------------------------------------- shop
const ZALO = settings.zaloUrl;
export const products: Product[] = [
  {
    slug: "saigon-neon-luts",
    kind: "lut",
    title: { vi: "Saigon Neon", en: "Saigon Neon" },
    tagline: {
      vi: "12 LUT cho cảnh đêm thành phố: neon, đèn đường, da người giữ tự nhiên.",
      en: "12 LUTs for city nights: neon, streetlight and natural skin tones.",
    },
    description: [
      {
        vi: "Bộ LUT được phát triển từ TVC “Đêm Sài Gòn”, tối ưu cho cảnh quay đêm với ánh sáng hỗn hợp.",
        en: "Built from the “Saigon Nights” commercial and tuned for night scenes with mixed lighting.",
      },
    ],
    features: [
      { vi: "12 file .cube cho Log của Sony, Canon, Panasonic, Fujifilm, Blackmagic", en: "12 .cube files for Sony, Canon, Panasonic, Fujifilm and Blackmagic Log" },
      { vi: "Dùng được trong Premiere Pro, DaVinci Resolve, Final Cut Pro, CapCut", en: "Works in Premiere Pro, DaVinci Resolve, Final Cut Pro and CapCut" },
      { vi: "Video hướng dẫn cài đặt và chỉnh màu 20 phút", en: "20-minute install and grading tutorial" },
      { vi: "Cập nhật miễn phí trọn đời", en: "Free lifetime updates" },
    ],
    price: 590000,
    badge: { vi: "Bán chạy", en: "Best seller" },
    image: I.nightCity,
    gallery: [I.moto, I.darkStreet, I.trails],
    curriculum: [],
  },
  {
    slug: "mekong-film-luts",
    kind: "lut",
    title: { vi: "Mekong Film", en: "Mekong Film" },
    tagline: {
      vi: "8 LUT giả lập phim nhựa với tông ấm của phù sa và nắng chiều.",
      en: "8 film-emulation LUTs in the warm tones of silt and late sun.",
    },
    description: [
      {
        vi: "Ra đời từ quá trình chỉnh màu phim ngắn “Mùa Nước Nổi”, mô phỏng hạt và độ chuyển màu của phim 35mm.",
        en: "Born from grading the short film “The Flood Season”, emulating 35mm grain and colour roll-off.",
      },
    ],
    features: [
      { vi: "8 file .cube cho hầu hết định dạng Log và Rec.709", en: "8 .cube files for most Log formats and Rec.709" },
      { vi: "Kèm 3 lớp phủ hạt phim 4K", en: "Includes three 4K film-grain overlays" },
      { vi: "Hướng dẫn sử dụng bằng PDF", en: "PDF user guide" },
    ],
    price: 490000,
    image: I.boatCouple,
    gallery: [I.boats, I.river, I.greenPath],
    curriculum: [],
  },
  {
    slug: "tron-bo-lut",
    kind: "lut",
    title: { vi: "Trọn bộ LUT", en: "Complete LUT Bundle" },
    tagline: {
      vi: "Tất cả LUT hiện có và mọi bộ LUT ra mắt sau này.",
      en: "Every LUT pack available now, plus every pack released later.",
    },
    description: [
      {
        vi: "Gói tiết kiệm nhất cho người làm phim muốn có bảng màu đa dạng cho mọi dự án.",
        en: "The best value for filmmakers who want a palette for every kind of project.",
      },
    ],
    features: [
      { vi: "Saigon Neon + Mekong Film + các bộ LUT tương lai", en: "Saigon Neon + Mekong Film + all future packs" },
      { vi: "Buổi hỏi đáp chỉnh màu 1:1 qua video call (30 phút)", en: "One 30-minute 1:1 grading Q&A video call" },
    ],
    price: 1290000,
    compareAtPrice: 1680000,
    badge: { vi: "Tiết kiệm nhất", en: "Best value" },
    image: I.lensFlare,
    gallery: [I.nightCity, I.boatCouple],
    curriculum: [],
  },
  {
    slug: "quay-phim-dien-anh",
    kind: "course",
    title: { vi: "Quay phim điện ảnh từ A–Z", en: "Cinematography A–Z" },
    tagline: {
      vi: "Khoá học 6 tuần: từ ống kính, bố cục đến ánh sáng và chuyển động máy.",
      en: "A six-week course: lenses, composition, lighting and camera movement.",
    },
    description: [
      {
        vi: "Dành cho người đã biết dùng máy quay cơ bản và muốn nâng hình ảnh lên chuẩn điện ảnh. Học qua video, bài tập thực hành và buổi nhận xét trực tiếp.",
        en: "For people who know camera basics and want a truly cinematic image. Video lessons, practical assignments and live critique sessions.",
      },
    ],
    features: [
      { vi: "24 bài học video, xem trọn đời", en: "24 video lessons, lifetime access" },
      { vi: "6 bài tập thực hành có nhận xét", en: "6 practical assignments with feedback" },
      { vi: "Nhóm Zalo riêng cho học viên", en: "Private Zalo group for students" },
      { vi: "Tặng bộ LUT Mekong Film", en: "Mekong Film LUT pack included" },
    ],
    price: 3900000,
    badge: { vi: "Khai giảng hằng tháng", en: "Starts monthly" },
    image: I.cameraHall,
    gallery: [I.soundstage, I.crewCamera, I.studio],
    video: yt("SkVqJ1SGeL0"),
    curriculum: [
      { title: { vi: "Ngôn ngữ ống kính: tiêu cự, độ sâu trường ảnh, cảm xúc", en: "The language of lenses: focal length, depth of field, emotion" } },
      { title: { vi: "Bố cục và khung hình kể chuyện", en: "Composition and storytelling frames" } },
      { title: { vi: "Ánh sáng tự nhiên và ánh sáng thực tế", en: "Natural and practical light" } },
      { title: { vi: "Setup ánh sáng 3 điểm và hơn thế nữa", en: "Three-point lighting and beyond" } },
      { title: { vi: "Chuyển động máy: gimbal, dolly, cầm tay", en: "Camera movement: gimbal, dolly, handheld" } },
      { title: { vi: "Màu sắc, LUT và quy trình hậu kỳ", en: "Colour, LUTs and the post workflow" } },
    ],
  },
  {
    slug: "dao-dien-tvc-mv",
    kind: "course",
    title: { vi: "Đạo diễn TVC & MV", en: "Directing Commercials & Music Videos" },
    tagline: {
      vi: "Từ ý tưởng, kịch bản phân cảnh đến làm việc với khách hàng và ê-kíp.",
      en: "From concept and storyboard to working with clients and crew.",
    },
    description: [
      {
        vi: "Khoá học thực chiến dựa trên các dự án thật: cách viết treatment thuyết phục, lên kế hoạch quay, điều phối diễn viên và bảo vệ ý tưởng trước khách hàng.",
        en: "A hands-on course built on real projects: writing a winning treatment, planning the shoot, directing talent and defending your idea with clients.",
      },
    ],
    features: [
      { vi: "18 bài học video + mẫu treatment, shotlist, call sheet", en: "18 video lessons + treatment, shot list and call sheet templates" },
      { vi: "Phân tích 5 dự án thực tế từ A–Z", en: "Five real projects broken down end to end" },
      { vi: "2 buổi mentoring 1:1", en: "Two 1:1 mentoring sessions" },
    ],
    price: 4500000,
    image: I.crewSky,
    gallery: [I.clapRoad, I.crewRoom, I.clapper],
    curriculum: [
      { title: { vi: "Từ brief đến ý tưởng", en: "From brief to idea" } },
      { title: { vi: "Viết treatment và moodboard", en: "Treatments and moodboards" } },
      { title: { vi: "Kịch bản phân cảnh và shotlist", en: "Storyboards and shot lists" } },
      { title: { vi: "Casting và chỉ đạo diễn xuất", en: "Casting and directing performance" } },
      { title: { vi: "Ngày quay: điều phối ê-kíp", en: "Shoot day: running the crew" } },
      { title: { vi: "Hậu kỳ và làm việc với khách hàng", en: "Post-production and client reviews" } },
    ],
  },
  {
    slug: "workshop-anh-sang",
    kind: "course",
    title: { vi: "Workshop Ánh sáng điện ảnh", en: "Cinematic Lighting Workshop" },
    tagline: {
      vi: "Hai ngày thực hành tại studio với thiết bị chuyên nghiệp, tối đa 12 học viên.",
      en: "Two hands-on studio days with pro gear, 12 students max.",
    },
    description: [
      {
        vi: "Học trực tiếp tại TP. Hồ Chí Minh. Mỗi học viên được tự tay setup ánh sáng cho ba cảnh quay mẫu và nhận nhận xét ngay tại chỗ.",
        en: "In person in Ho Chi Minh City. Every student lights three sample scenes and gets feedback on the spot.",
      },
    ],
    features: [
      { vi: "2 ngày học trực tiếp tại studio", en: "Two in-person studio days" },
      { vi: "Thực hành với đèn ARRI, Aputure, Nanlite", en: "Hands-on with ARRI, Aputure and Nanlite fixtures" },
      { vi: "Chứng nhận hoàn thành", en: "Certificate of completion" },
    ],
    price: 2200000,
    badge: { vi: "Còn 4 chỗ", en: "4 seats left" },
    image: I.studio,
    gallery: [I.soundstage, I.cameraHall],
    curriculum: [
      { title: { vi: "Ngày 1 — Đọc và đo ánh sáng, key/fill/back, ánh sáng mềm", en: "Day 1 — Reading and metering light, key/fill/back, soft light" } },
      { title: { vi: "Ngày 2 — Ánh sáng đêm, ánh sáng có động cơ, setup cảnh quay hoàn chỉnh", en: "Day 2 — Night light, motivated light, a complete scene setup" } },
    ],
    zaloUrl: ZALO,
  },
];

// ---------------------------------------------------------------- clients & awards
// Placeholder logos (public/sample/logos) — fictional brands, replace in the CMS.
const logo = (file: string, width: number, height: number): ImageAsset => ({
  url: `/sample/logos/${file}.svg`,
  width,
  height,
});

export const clients: Client[] = [
  { name: "Aurora Motors", logo: logo("aurora-motors", 220, 48) },
  { name: "Kite Airlines", logo: logo("kite-airlines", 168, 56) },
  { name: "Sóng Records", logo: logo("song-records", 96, 96) },
  { name: "Lumen Coffee", logo: logo("lumen-coffee", 184, 52) },
  { name: "Vela Mobile", logo: logo("vela-mobile", 150, 48) },
  { name: "Mộc Studio", logo: logo("moc-studio", 124, 72) },
  { name: "Lotus Skin", logo: logo("lotus-skin", 196, 56) },
  { name: "Northwind Bank", logo: logo("northwind-bank", 264, 40) },
  { name: "Saola Films", logo: logo("saola-films", 140, 64) },
  { name: "Hương Tea", logo: logo("huong-tea", 80, 80) },
].map((c) => ({ ...c, logoStyle: "mono" as const }));

export const awards: Award[] = [
  { kind: "award", title: { vi: "Quay phim xuất sắc", en: "Best Cinematography" }, event: "Southeast Asia Short Film Festival", year: 2025, project: "Mùa Nước Nổi" },
  { kind: "selection", title: { vi: "Tuyển chọn chính thức", en: "Official Selection" }, event: "Asia Pacific Film Week", year: 2025, project: "Mùa Nước Nổi" },
  { kind: "award", title: { vi: "MV của năm", en: "Music Video of the Year" }, event: "Vietnam Music Video Awards", year: 2024, project: "Hơi Thở" },
  { kind: "award", title: { vi: "Bạc — Hạng mục Film Craft", en: "Silver — Film Craft" }, event: "Asian Advertising Awards", year: 2023, project: "Bay Cùng Bạn" },
  { kind: "selection", title: { vi: "Tuyển chọn chính thức", en: "Official Selection" }, event: "Documentary Days Hanoi", year: 2023, project: "Ánh Lửa" },
  { kind: "selection", title: { vi: "Tuyển chọn — Phim ngắn đầu tay", en: "Selection — First Short" }, event: "Southeast Asia Short Film Festival", year: 2022, project: "Vách Đá" },
];
