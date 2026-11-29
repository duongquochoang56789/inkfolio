/**
 * Dữ liệu portfolio thật của Dương Quốc Hoàng (DQH),
 * trích xuất đầy đủ từ https://portfoliodqh.brand.io.vn/ (48 dự án, dịch vụ, FAQ, Zalo).
 */

export type LandmarkKind =
  | 'cottage'
  | 'workshop'
  | 'observatory'
  | 'windmill'
  | 'lighthouse'
  | 'library'
  | 'market'
  | 'milestones'
  | 'postoffice';

export type Section = 'about' | 'project' | 'skills' | 'experience' | 'contact';

export interface Link {
  label: string;
  url: string;
}

export interface CatalogItem {
  title: string;
  year?: string;
  category?: string;
  summary: string;
  tags?: string[];
  url?: string;
}

export interface ServicePackage {
  name: string;
  price: string;
  timeline: string;
  summary: string;
  features: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Place {
  id: string;
  kind: LandmarkKind;
  section: Section;
  /** Tên địa danh hiện trên bản đồ và nhãn nổi */
  name: string;
  /** Tiêu đề nội dung trong thẻ */
  title: string;
  year?: string;
  role?: string;
  summary: string;
  quote?: string;
  image?: string;
  imageCaption?: string;
  body?: string[];
  highlights?: string[];
  tags?: string[];
  links?: Link[];
  catalog?: CatalogItem[];
  packages?: ServicePackage[];
  skills?: { group: string; items: string[] }[];
  timeline?: { period: string; title: string; org: string; note?: string }[];
  faqs?: FaqItem[];
  contacts?: { label: string; value: string; url?: string }[];
}

export interface Portfolio {
  owner: {
    name: string;
    initials: string;
    role: string;
    tagline: string;
    quote?: string;
    location: string;
    avatar?: string;
    email?: string;
    zalo?: string;
    zaloUrl?: string;
    zaloQr?: string;
    website?: string;
    cvUrl?: string;
    formEndpoint?: string;
  };
  places: Place[];
}

export const portfolio: Portfolio = {
  owner: {
    name: 'Dương Quốc Hoàng',
    initials: 'DQH',
    role: 'Web & product developer',
    tagline: 'Lập trình sản phẩm số — biến ý tưởng thành website hoàn chỉnh, sẵn sàng vận hành cho người dùng thật.',
    quote: '“Lắng nghe, mỉm cười, đồng ý — rồi làm điều đằng nào cũng phải làm.”',
    location: 'Việt Nam',
    avatar: './dqh/avatar-hoang.png',
    zalo: '0567 893 499',
    zaloUrl: 'https://zalo.me/0567893499',
    zaloQr: './dqh/zalo-qr.png',
    website: 'https://portfoliodqh.brand.io.vn/',
    cvUrl: '',
    formEndpoint: '',
  },
  places: [
    {
      id: 'about',
      kind: 'cottage',
      section: 'about',
      name: 'Nhà Hoàng',
      title: 'Xin chào, mình là Dương Quốc Hoàng',
      role: 'Web & product developer · Phản hồi trong 1 ngày làm việc',
      summary:
        'Mình xây dựng các sản phẩm số: website doanh nghiệp, trang bán hàng, ứng dụng quản lý nội bộ và công cụ AI — sẵn sàng cho người dùng thật vận hành.',
      quote: '“Lắng nghe, mỉm cười, đồng ý — rồi làm điều đằng nào cũng phải làm.”',
      body: [
        'Mọi người thường tìm đến mình khi đã có một ý tưởng rõ ràng nhưng cần người biến nó thành sản phẩm thực tế — hoặc khi sản phẩm hiện tại trở nên rối và khó dùng.',
        'Khoảng cách lớn nhất giữa một ý tưởng hay và một sản phẩm chạy thật hiếm khi nằm ở công nghệ, mà ở việc có người chịu ngồi xuống giải quyết từng chi tiết nhỏ và đi tới cùng. Quy trình của mình gọn gàng: lắng nghe kỹ, chốt phạm vi, làm và bàn giao.',
      ],
      highlights: [
        'Bắt đầu từ người dùng cuối: họ mở trang này để hiểu gì trong 10 giây đầu?',
        'Làm sớm, cải tiến nhanh: bản chạy thật luôn dạy ta nhiều hơn bản hoàn hảo trên giấy.',
        'Rõ ràng trước trang trí: giao diện đẹp mà khó dùng là chưa đạt.',
        'Trung thực về thời gian: cam kết mốc thực tế, báo sớm khi có rủi ro.',
      ],
      links: [
        { label: 'Câu chuyện chi tiết', url: 'https://portfoliodqh.brand.io.vn/gioi-thieu' },
        { label: 'Portfolio chính', url: 'https://portfoliodqh.brand.io.vn/' },
      ],
    },
    {
      id: 'ai-studio',
      kind: 'workshop',
      section: 'project',
      name: 'Xưởng AI & Nội Dung',
      title: 'Content Weaver & 12 sản phẩm AI',
      year: '2026',
      role: '13 dự án AI, Chatbot & Tự động hóa nội dung',
      summary:
        'Content Weaver (Threads Content Studio) là nền tảng AI giúp nhà sáng lập và freelancer biến một ý tưởng cốt lõi thành bản tóm tắt chiến dịch, cây nội dung và lịch đăng 7 ngày trên Threads.',
      image: './dqh/content-weaver.png',
      imageCaption: 'Content Weaver — tự động hóa từ ý tưởng cốt lõi tới lịch đăng Threads 7 ngày.',
      body: [
        'Điểm nổi bật của Content Weaver là quy trình "gieo hạt" thông minh, cho phép tùy chỉnh theo đối tượng mục tiêu, CTA và giọng điệu thương hiệu.',
        'Bên dưới là toàn bộ 12 sản phẩm khác cùng khu vực AI, trợ lý tư vấn, sáng tạo nội dung và chiến lược SaaS trong bộ sưu tập 48 dự án:',
      ],
      highlights: [
        'Tự động triển khai từ 1 ý tưởng → Campaign Brief → Lịch đăng 7 ngày',
        'Tùy biến linh hoạt giọng điệu, CTA và tệp người đọc',
        'Kết hợp cùng 12 công cụ AI trợ lý, phân tích yêu cầu và viết nội dung khác',
      ],
      tags: ['AI Writer', 'AI Copilot', 'Chatbot', 'Content Automation'],
      links: [{ label: 'Mở Content Weaver', url: 'https://content-weaver-15.lovable.app' }],
      catalog: [
        {
          title: 'Dimy Brand (Soulscript Studio)',
          year: '2026',
          category: 'AI Writer',
          summary: 'Công cụ AI sáng tạo bài viết về tâm lý và chiêm tinh cho Medium, Substack và YouTube theo giọng văn tùy biến.',
          tags: ['Content Creator', 'Psychology', 'Astrology'],
          url: 'https://dimy.brand.io.vn',
        },
        {
          title: 'Request Analyzer Tool',
          year: '2026',
          category: 'AI Assistant',
          summary: 'Trợ lý AI tiếng Việt đọc văn bản, PDF, ảnh chụp và Excel để tóm tắt yêu cầu khách hàng, đặt câu hỏi làm rõ và xuất đề xuất PDF 1 chạm.',
          tags: ['Yêu cầu khách hàng', 'Xuất PDF', 'Tư vấn tự động'],
          url: 'https://request-analyzer-tool.lovable.app',
        },
        {
          title: 'No-Code Web Maker (Harness Copilot)',
          year: '2026',
          category: 'Harness Copilot',
          summary: 'Trợ lý giải thích AI Agent, DeepSeek Harness và cách kết hợp Lovable theo phương pháp Feynman, chạy local-first.',
          tags: ['AI Agent', 'DeepSeek', 'Feynman Method'],
          url: 'https://no-code-web-maker.lovable.app',
        },
        {
          title: 'SaaS Strategy Scribe (SaaS Copilot)',
          year: '2026',
          category: 'SaaS Copilot',
          summary: 'Trợ lý AI tư vấn chiến lược xây dựng sản phẩm SaaS và bóc tách transcript thành các mảnh tri thức tái sử dụng.',
          tags: ['Prompt Strategy', 'Transcript Extractor', 'Chatbot'],
          url: 'https://saas-strategy-scribe.lovable.app',
        },
        {
          title: 'Charm Ads Plus (Neon Board)',
          year: '2026',
          category: 'Ads & Monetization',
          summary: 'Phân tích và chấm điểm phương án tài trợ/kiếm tiền cho app, kèm bộ số liệu, email chào hàng mẫu và khung đặt quảng cáo.',
          tags: ['Sponsor', 'Monetization', 'AI Assistant'],
          url: 'https://charm-ads-plus.lovable.app',
        },
        {
          title: 'Script Weaver AI',
          year: '2026',
          category: 'Script Weaver',
          summary: 'Công cụ chuyển vài dòng ý tưởng ngắn thành kịch bản video và storyboard hoàn chỉnh cho người làm nội dung.',
          tags: ['Video Script', 'Storyboard', 'Content Creation'],
          url: 'https://project--85aa0571-15d6-445f-853e-7084e08b3f70.lovable.app',
        },
        {
          title: 'Muscle Navigator AI',
          year: '2026',
          category: 'Fitness 3D',
          summary: 'Trợ lý hướng dẫn tập luyện và điều hướng nhóm cơ 3D cá nhân hóa từ mô tả ngắn.',
          tags: ['Muscle Coach', 'Workout AI'],
          url: 'https://project--9ba689ae-9f63-46f9-8767-85d56c5ff16c.lovable.app',
        },
        {
          title: 'Business Chat AI',
          year: '2026',
          category: 'Business Canvas',
          summary: 'Trò chuyện với AI để phác thảo mô hình kinh doanh Business Canvas và xuất file PDF.',
          tags: ['Business Model', 'Xuất PDF', 'AI Chat'],
          url: 'https://project--e261fcd1-4df2-4ba6-9829-6190875bd677.lovable.app',
        },
        {
          title: 'All-Encompassing Hub (Kira AI)',
          year: '2026',
          category: 'Career Simulator',
          summary: 'Trợ lý Kira AI mô phỏng và định hướng lộ trình nghề nghiệp theo ngữ cảnh người dùng.',
          tags: ['Kira AI', 'Career Path'],
          url: 'https://project--c71d98ac-c3a3-4597-91b0-b41a7921dd04.lovable.app',
        },
        {
          title: 'Phòng The AI Tutor',
          year: '2026',
          category: 'AI Tutor',
          summary: 'Trợ lý AI giáo dục và tư vấn lối sống tương tác theo tình huống thực tế.',
          tags: ['Education', 'Lifestyle'],
          url: 'https://project--e9d8bb02-26ca-4f9d-8b89-365ba76aec41.lovable.app',
        },
        {
          title: 'AI Game Tutor',
          year: '2026',
          category: 'Game Tutor',
          summary: 'Huấn luyện viên AI hướng dẫn luật chơi và chiến thuật cho các trò chơi như Cờ vua, UNO.',
          tags: ['Chess', 'UNO', 'AI Coach'],
          url: 'https://project--6d505436-d11c-42c5-a65e-86b7983e3169.lovable.app',
        },
        {
          title: 'Your 3D Helper',
          year: '2026',
          category: '3D Web',
          summary: 'Trợ lý AI tương tác trên không gian web 3D, giảm thao tác lặp lại cho người dùng.',
          tags: ['Interactive 3D', 'AI Helper'],
          url: 'https://project--27667133-6c26-4c00-8f05-40a3a16393ed.lovable.app',
        },
      ],
    },
    {
      id: 'ops-hub',
      kind: 'observatory',
      section: 'project',
      name: 'Đài Vận Hành & Tài Chính',
      title: 'Depot Report Hub & 11 công cụ vận hành',
      year: '2026',
      role: '12 dự án Vận hành, Kiến trúc code, F&B & Tài chính',
      summary:
        'Depot Report Hub (Ý Uyên) tự động tiếp nhận, làm sạch và hợp nhất báo cáo container hằng ngày từ nhiều định dạng (.xlsx, .xls, .csv, .zip) thành 1 file Excel chuẩn trực tiếp trên máy người dùng.',
      image: './dqh/depot-report.png',
      imageCaption: 'Y Uyên App (Depot Report Hub) — xử lý & hợp nhất báo cáo container local-first.',
      body: [
        'Hệ thống tự nhận diện mẫu báo cáo, ánh xạ cột, khử trùng lặp và phân loại nhanh Gate in, Gate out hay Tồn bãi mà không cần đưa dữ liệu nội bộ lên máy chủ ngoài.',
        'Khu Đài Vận Hành còn quy tụ 11 dự án nghiệp vụ, kiến trúc TypeScript, F&B và quản lý dòng tiền:',
      ],
      highlights: [
        'Xử lý đa định dạng Excel/CSV/ZIP trực tiếp trên trình duyệt để bảo mật dữ liệu',
        'Tự động ánh xạ cột, khử trùng và phân nhóm trạng thái container',
        'Cùng nhóm giải pháp F&B CostLab, tài chính cá nhân 50/30/20 và kiến trúc Logic Wrap',
      ],
      tags: ['Logistics', 'Excel Merge', 'Local-first', 'Finance'],
      links: [{ label: 'Mở Ý Uyên App', url: 'https://yuyen.brand.io.vn/app' }],
      catalog: [
        {
          title: 'Logic Wrap Magic',
          year: '2026',
          category: 'Developer Tool',
          summary: 'Quy trình tách biệt 100% logic nghiệp vụ vào file TypeScript thuần độc lập với React/DOM để dễ unit test và tái sử dụng đa nền tảng.',
          tags: ['Architecture', 'TypeScript', 'Pure Logic'],
          url: 'https://logic-wrap-magic.lovable.app',
        },
        {
          title: 'Flowforge Studio 46 (Blueprint Tài chính)',
          year: '2026',
          category: 'Personal Finance',
          summary: 'Quản lý dòng tiền theo mô hình 50/30/20 và bảng cân đối Kiyosaki, nhập liệu ngôn ngữ tự nhiên dưới 3 giây, lưu local-first.',
          tags: ['Cashflow', 'Kiyosaki', 'Budgeting'],
          url: 'https://flowforge-studio-46.lovable.app',
        },
        {
          title: 'Spark Potential Unleashed (Project Whisperer)',
          year: '2026',
          category: 'Lovable Tool',
          summary: 'Đọc file .zip export từ Lovable thành bảng tri thức kiểu Notion, hỗ trợ semantic search, chat AI theo từng dự án và so sánh project.',
          tags: ['Knowledge Base', 'AI Chat', 'Semantic Search'],
          url: 'https://spark-potential-unleashed.lovable.app',
        },
        {
          title: 'ChickenGains Builder (CostLab)',
          year: '2026',
          category: 'F&B Tool',
          summary: 'Tính giá vốn từng chai (COGS), hao hụt, bao bì, biên lợi nhuận và điểm hòa vốn thời gian thực cho kinh doanh sinh tố ức gà.',
          tags: ['Cost Calculator', 'Business Tool', 'Fitness Food'],
          url: 'https://chickengains-builder.lovable.app',
        },
        {
          title: 'Bena Brand',
          year: '2026',
          category: 'Bookmark & Hub',
          summary: 'Không gian lưu trữ tập trung ghi chú, liên kết, hình ảnh và video gọn gàng, thẩm mỹ ("Your mind, beautifully kept").',
          tags: ['Note Taking', 'Knowledge Hub', 'Personal Branding'],
          url: 'https://bena.brand.io.vn',
        },
        {
          title: 'App Revamp Quest (F.R.I.D.A.Y)',
          year: '2026',
          category: 'Kanban',
          summary: 'Công cụ quản lý công việc và năng suất dạng bảng Kanban giúp tập trung mọi đầu việc quan trọng vào một góc nhìn.',
          tags: ['F.R.I.D.A.Y', 'Task Management', 'Productivity'],
          url: 'https://app-revamp-quest.lovable.app',
        },
        {
          title: 'Couple Finance Journey',
          year: '2026',
          category: 'Couple Finance',
          summary: 'Ứng dụng theo dõi thu chi chung và cảnh báo rủi ro tài chính bằng AI cho các cặp đôi.',
          tags: ['Financial Planning', 'AI Risk Alert'],
          url: 'https://project--e8320d53-9d27-4745-8704-349daf2417a5.lovable.app',
        },
        {
          title: 'shefly (Knowledge Vault)',
          year: '2026',
          category: 'PDF AI',
          summary: 'Kho tri thức tài liệu PDF tích hợp RAG có trích dẫn nguồn rõ ràng.',
          tags: ['Knowledge Vault', 'RAG Citation'],
          url: 'https://project--bf1666b2-eb04-4129-bc72-f777c7203a4a.lovable.app',
        },
        {
          title: 'MÁY POS BÁN BÁNH MÌ (Ý Uyên)',
          year: '2026',
          category: 'F&B POS',
          summary: 'Giải pháp tính tiền và quản lý bán hàng gọn nhẹ từ bếp tới màn hình khách cho tiệm và xe bánh mì.',
          tags: ['F&B POS', 'Quản lý bán hàng', 'Ý Uyên'],
          url: 'https://yuyen.brand.io.vn/app',
        },
        {
          title: 'Hệ thống thống kê & xuất PDF dự án',
          year: '2026',
          category: 'Project Management',
          summary: 'Công cụ tổng hợp kế hoạch toàn diện nhiều dự án kèm chatbot hỗ trợ và xuất báo cáo PDF.',
          tags: ['Xuất PDF', 'Chatbot'],
          url: 'https://project--0c0cb0ac-13c1-4ef8-8f89-9b5a2e308252.lovable.app',
        },
        {
          title: 'Freelance Insight',
          year: '2026',
          category: 'Freelance',
          summary: 'Phân tích thị trường và tổng hợp góc nhìn cho người làm tự do, hỗ trợ xuất báo cáo PDF.',
          tags: ['Market Insight', 'Xuất PDF'],
          url: 'https://project--ac756d13-feb5-4150-86ce-2ef1b24c1db7.lovable.app',
        },
      ],
    },
    {
      id: 'ui-lab',
      kind: 'windmill',
      section: 'project',
      name: 'Cối Xay Giao Diện',
      title: 'Time Scribe Palette & 6 dự án UI/Trải nghiệm',
      year: '2026',
      role: '7 dự án UI Lab, Menu Playbook, Prompt & Trải nghiệm',
      summary:
        'Time Scribe Palette (Neon Lab) là phòng thí nghiệm giao diện cho phép xem trước, tinh chỉnh chuyển động (animation) và chạy lại kịch bản thao tác cho 5 tiện ích web/extension trước khi lập trình.',
      image: './dqh/time-scribe.png',
      imageCaption: 'Time Scribe Palette — thử nghiệm Pomodoro Mini, Menu Pizza, Quick Note, Clipboard & Command Bar.',
      body: [
        'Công cụ cho phép xuất trạng thái phiên thành JSON và tự sinh prompt + checklist triển khai mã nguồn.',
        'Đi cùng là 6 dự án về thiết kế menu UI, thư viện 108+ prompt, bảng màu và tour đi bộ Sài Gòn:',
      ],
      highlights: [
        'Thử nghiệm animation trực tiếp cho 5 tiện ích cốt lõi kèm Replay kịch bản',
        'Xuất JSON trạng thái & checklist triển khai ngay từ phòng lab',
        'Gồm thêm Guide Me Menu (14 loại menu) và 108+ Lovable UI Prompts',
      ],
      tags: ['UI Lab', 'Animation', 'Chrome Extension', 'Design'],
      links: [{ label: 'Mở Time Scribe Palette', url: 'https://time-scribe-palette.lovable.app' }],
      catalog: [
        {
          title: 'Guide Me Menu (Menu Playbook)',
          year: '2026',
          category: 'Menu Playbook',
          summary: 'Cẩm nang 14 thể loại menu UI kèm giải phẫu cấu trúc, checklist khả năng tiếp cận (a11y), demo chỉnh animation và trợ lý AI tiếng Việt.',
          tags: ['UI/UX Design', 'Interactive Demo', 'A11y'],
          url: 'https://guide-me-menu.lovable.app',
        },
        {
          title: 'Kinetic Portfolio 20 (Prompt Library)',
          year: '2026',
          category: 'Prompt Library',
          summary: 'Thư viện hơn 108 prompt thiết kế website hoàn chỉnh (SaaS, Landing Page, Portfolio 3D, Hero) để dùng ngay trên Lovable.',
          tags: ['108+ Prompts', 'UI Templates', 'Landing Page'],
          url: 'https://kinetic-portfolio-20.lovable.app',
        },
        {
          title: 'Guide The Globe — Walk with Linh',
          year: '2026',
          category: 'Walk With Linh',
          summary: 'Website giới thiệu tour đi bộ khám phá hẻm ẩm thực và đời sống Sài Gòn bằng tiếng Anh miễn phí (tip tùy tâm), thân thiện LGBTQ+ & neurodivergent.',
          tags: ['Saigon Walking Tour', 'Local Host', 'Food Culture'],
          url: 'https://guide-the-globe.lovable.app',
        },
        {
          title: 'Color Harmony Explorer',
          year: '2026',
          category: 'Color Palette',
          summary: 'Công cụ khám phá và phối bảng màu hài hòa cho giao diện web và thương hiệu.',
          tags: ['UI Design', 'Color Harmony'],
          url: 'https://project--f2d30c33-35a3-4a3e-940d-a3f59a38ac99.lovable.app',
        },
        {
          title: 'Setup điều khiển cử chỉ',
          year: '2026',
          category: 'Gesture Control',
          summary: 'Bản thử nghiệm giao diện tương tác bằng cử chỉ trên trình duyệt.',
          tags: ['Interactive UI', 'API Demo'],
          url: 'https://project--f2bd8118-1d3d-471c-824c-caf35dd36ec0.lovable.app',
        },
        {
          title: 'Drone Show Muse',
          year: '2026',
          category: 'Events',
          summary: 'Công cụ lên ý tưởng kịch bản trình diễn drone và sự kiện sáng tạo.',
          tags: ['AI Ideation', 'Creative Event'],
          url: 'https://project--9899c384-f725-4af8-8d1c-bb3522a25903.lovable.app',
        },
      ],
    },
    {
      id: 'focus-lighthouse',
      kind: 'lighthouse',
      section: 'project',
      name: 'Ngọn Hải Đăng Tập Trung',
      title: 'Focus Flow Guide & 5 công cụ ADHD/Thói quen',
      year: '2026',
      role: '6 dự án Hỗ trợ tập trung, ADHD & Xây dựng thói quen',
      summary:
        'Focus Flow Guide (ADHD Community OS) là sổ tay tương tác giúp người có hội chứng ADHD lập kế hoạch buổi sáng (Daily Reset), chia nhỏ đầu việc kèm thời gian và giữ nhịp tập trung không quá tải.',
      image: './dqh/focus-flow.png',
      imageCaption: 'Focus Flow Guide — giao diện ít chữ, mỗi màn hình chỉ tập trung đúng một tác vụ.',
      body: [
        'Mọi sản phẩm ở khu Ngọn Hải Đăng đều ưu tiên cơ chế local-first: mở ra là dùng ngay, dữ liệu lưu ngay trên trình duyệt mà không ép đăng nhập.',
        'Danh sách 5 ứng dụng còn lại giúp lập bản đồ tư duy, quản lý thời gian và tái cấu trúc thói quen:',
      ],
      highlights: [
        'Thiết kế thân thiện não bộ ADHD: ít chữ, chia nhỏ từng hành động',
        'Cơ chế local-first chạy ngay không cần tài khoản',
        'Kết hợp sơ đồ bảng thám tử MindCanvas, Timebender Bot & HABITQ',
      ],
      tags: ['ADHD', 'Local-first', 'Habit Tracker', 'Focus'],
      links: [{ label: 'Mở Focus Flow Guide', url: 'https://focus-flow-guide-06.lovable.app' }],
      catalog: [
        {
          title: 'Mindscape Map Maker (MindCanvas)',
          year: '2026',
          category: 'Mindmap',
          summary: 'Bản đồ tư duy kiểu "bảng thám tử" dành cho não ADHD/2e: thay nút chữ bằng sticker AI nối chỉ neon, backlink như Obsidian, lưu local-first.',
          tags: ['ADHD', 'Local-first', 'Canvas'],
          url: 'https://mindscape-map-maker.lovable.app',
        },
        {
          title: 'Timebender Bot (Nhịp)',
          year: '2026',
          category: 'ADHD Time-blocking',
          summary: 'Quản lý thời gian theo phương pháp time-blocking kết hợp trợ lý AI, giao diện dark neon, lưu hoàn toàn trên trình duyệt.',
          tags: ['Time Blocking', 'Productivity', 'Local-first'],
          url: 'https://timebender-bot.lovable.app',
        },
        {
          title: 'Belief Baker (HABITQ)',
          year: '2026',
          category: 'Habit Tracker',
          summary: 'Huấn luyện hành vi bằng AI theo quy trình 4 bước: nhận diện kích hoạt, phân tích hành vi, kế hoạch 48h và tái cấu trúc niềm tin.',
          tags: ['Behavior Coach', 'Self Improvement', 'AI Coach'],
          url: 'https://belief-baker.lovable.app',
        },
        {
          title: 'Habit Harmony',
          year: '2026',
          category: 'Habit Tracker',
          summary: 'Theo dõi tiến độ thói quen trực quan giúp duy trì nhịp độ đều đặn mỗi ngày.',
          tags: ['Behavior Coach', 'Self Improvement'],
          url: 'https://project--2e50f32d-c24c-4ff4-aa6b-39973b1863cb.lovable.app',
        },
        {
          title: 'Brain Reboot Protocol',
          year: '2026',
          category: 'Wellness',
          summary: 'Bộ nghi thức ngắn mỗi ngày giúp khôi phục sự tập trung và cân bằng tinh thần.',
          tags: ['Focus', 'Habit Protocol', 'Wellness'],
          url: 'https://project--54d4e401-54f0-423e-9aee-77dc935ff65b.lovable.app',
        },
      ],
    },
    {
      id: 'edtech-library',
      kind: 'library',
      section: 'project',
      name: 'Thư Viện Học Tập',
      title: 'ArcMake SaaS Lab & 9 sản phẩm EdTech',
      year: '2026',
      role: '10 dự án Học tập, SaaS Lab & Second Brain',
      summary:
        'ArcMake Brand (SaaS Lab) là nền tảng học và xây dựng sản phẩm SaaS từ ý tưởng tới khách hàng trả phí bằng công cụ AI no-code cho người sáng lập không chuyên kỹ thuật tại Việt Nam.',
      image: './dqh/arcmake.jpg',
      imageCaption: 'ArcMake SaaS Lab — 22 case studies thực tế, lộ trình học, công cụ báo giá & AI tư vấn.',
      body: [
        'Dự án đi kèm 22 case studies thực tế, lộ trình từng bước, công cụ tính toán báo giá và các bản demo UI/UX.',
        '9 sản phẩm EdTech, phản xạ tiếng Anh, kiểm chứng ý tưởng kinh doanh và Second Brain khác trong Thư Viện:',
      ],
      highlights: [
        '22 case studies thực tế xây dựng SaaS bằng AI no-code cho non-tech founder',
        'Tích hợp ReflexEN luyện phản xạ tiếng Anh & Biz Blueprint 44 thí nghiệm khởi nghiệp',
        'Áp dụng Active Recall, lặp lại ngắt quãng và sơ đồ hóa tri thức',
      ],
      tags: ['SaaS Lab', 'EdTech', 'Second Brain', 'No-code'],
      links: [{ label: 'Mở ArcMake SaaS Lab', url: 'https://arcmake.brand.io.vn' }],
      catalog: [
        {
          title: 'English Reflex Companion (ReflexEN)',
          year: '2026',
          category: 'English',
          summary: 'Luyện phản xạ chuyển suy nghĩ tiếng Việt sang câu tiếng Anh tự nhiên theo ngữ cảnh phỏng vấn dev, daily standup; xuất CSV/PDF.',
          tags: ['Reflex', 'AI Tutor', 'EdTech'],
          url: 'https://english-reflex-companion.lovable.app',
        },
        {
          title: 'Biz Blueprint Builder 63',
          year: '2026',
          category: 'Testing Business Ideas',
          summary: 'Học và kiểm chứng ý tưởng kinh doanh với 44 thí nghiệm theo sách Testing Business Ideas, vẽ Business Model Canvas kèm AI Copilot.',
          tags: ['Business Model Canvas', '44 Experiments', 'Startup'],
          url: 'https://biz-blueprint-builder-63.lovable.app',
        },
        {
          title: 'Learn Map Achieve (Phase.OS)',
          year: '2026',
          category: 'EdTech · PM/BA',
          summary: 'Rèn luyện kiến thức quản lý dự án theo từng giai đoạn bằng Active Recall và lặp lại ngắt quãng (Spaced Repetition), lưu local-first.',
          tags: ['Project Management', 'Business Analyst', 'Spaced Repetition'],
          url: 'https://learn-map-achieve.lovable.app',
        },
        {
          title: 'Buddy Project Plan (Second Brain Canvas)',
          year: '2026',
          category: 'Second Brain',
          summary: 'Dùng AI tự động tóm tắt, phân loại và liên kết các mẩu kiến thức thành bản đồ tri thức cá nhân trực quan.',
          tags: ['Knowledge Map', 'Mindmap', 'AI Assistant'],
          url: 'https://buddy-project-plan.lovable.app',
        },
        {
          title: 'Second Brain Clone',
          year: '2026',
          category: 'Second Brain',
          summary: 'Không gian tổ chức ghi chú và kết nối tri thức cá nhân gọn nhẹ trên web.',
          tags: ['Knowledge Hub', 'Notes'],
          url: 'https://project--b5560844-4582-4165-9a53-fb40cb33fe63.lovable.app',
        },
        {
          title: 'Mind Map Mentor',
          year: '2026',
          category: 'Mindmap',
          summary: 'Hệ thống học theo sơ đồ tư duy và trí nhớ trực quan tối ưu cho người học ADHD.',
          tags: ['ADHD Learning', 'Visual Memory'],
          url: 'https://project--d0d07e73-d9b1-4238-b79a-fd26af1c0c63.lovable.app',
        },
        {
          title: 'Piece by Piece Learning',
          year: '2026',
          category: 'Micro Learning',
          summary: 'Chia kiến thức rời rạc thành từng bài học nhỏ theo lộ trình mạch lạc mỗi ngày.',
          tags: ['AI Education', 'EdTech'],
          url: 'https://project--e8e1352f-e846-4a07-be6a-01d51b3e2e65.lovable.app',
        },
        {
          title: 'Chess Mentor AI',
          year: '2026',
          category: 'Chess',
          summary: 'Trợ lý AI đồng hành luyện tư duy chiến thuật và nước đi cờ vua.',
          tags: ['AI Mentor', 'Game Strategy'],
          url: 'https://project--5a4826f1-f461-4ac0-93f4-c2555740107f.lovable.app',
        },
        {
          title: 'TechLearn',
          year: '2026',
          category: 'TechLearn',
          summary: 'Không gian học công nghệ cá nhân hóa với các bài học nhỏ hằng ngày.',
          tags: ['AI Learning', 'EdTech', 'Personal Study'],
          url: 'https://content-fetcher-ai.lovable.app',
        },
      ],
    },
    {
      id: 'services',
      kind: 'market',
      section: 'skills',
      name: 'Chợ Dịch Vụ & Bảng Giá',
      title: 'Dịch vụ, Bảng giá tham khảo & Năng lực',
      summary: 'Mức giá tham khảo trước khi trao đổi. Bạn luôn nhận báo giá cố định, rõ ràng sau khi mình hiểu rõ phạm vi công việc.',
      packages: [
        {
          name: 'Website một trang',
          price: '3–6 triệu ₫',
          timeline: '3–5 ngày',
          summary: 'Một trang cuộn gọn gàng cho câu chuyện thương hiệu, dịch vụ và thu thập khách hàng tiềm năng.',
          features: ['Định hướng thương hiệu riêng', 'Tối ưu cho điện thoại', 'Form nhận yêu cầu + Zalo', 'Tối ưu tìm kiếm cơ bản'],
        },
        {
          name: 'Website nhiều trang',
          price: '6–15 triệu ₫',
          timeline: '1–2 tuần',
          summary: 'Nhiều trang nội dung, danh mục sản phẩm hoặc dự án và hệ thống bài viết.',
          features: ['Toàn bộ mục gói một trang', 'Quản lý nội dung (CMS)', 'Danh mục và tìm kiếm', 'Cài đặt tên miền riêng'],
        },
        {
          name: 'Ứng dụng web',
          price: 'Từ 15 triệu ₫',
          timeline: '2–6 tuần',
          summary: 'Đăng nhập phân quyền, dữ liệu riêng, quy trình nội bộ, bảng điều khiển hoặc trợ lý AI.',
          features: ['Đăng nhập và phân quyền', 'Cơ sở dữ liệu riêng', 'Báo cáo và thống kê', 'Hỗ trợ sau bàn giao'],
        },
      ],
      skills: [
        { group: 'AI & Tự động hóa', items: ['AI Agents & Copilots', 'RAG & Semantic Search', 'AI Workflow Automation', 'DeepSeek / Lovable'] },
        { group: 'Frontend & Đồ họa', items: ['TypeScript', 'React', 'Tailwind CSS', 'Vite', '3D Web / Animation'] },
        { group: 'Dữ liệu & Nghiệp vụ', items: ['Supabase', 'Local-first Storage', 'Xử lý PDF / Excel / CSV / ZIP', 'Chrome Extensions'] },
        { group: 'Sản phẩm & Tư vấn', items: ['Tư vấn chiến lược MVP', 'Xây dựng website trọn gói', 'Cải tiến sản phẩm sẵn có', 'Bàn giao hướng dẫn'] },
      ],
    },
    {
      id: 'process-faq',
      kind: 'milestones',
      section: 'experience',
      name: 'Đường Quy Trình & FAQ',
      title: 'Quy trình làm việc & Câu hỏi thường gặp',
      summary: 'Quy trình thẳng thắn 4 chặng, giải đáp 6 câu hỏi phổ biến và chương trình Cộng tác viên giới thiệu dự án.',
      timeline: [
        { period: 'Chặng 1 · Ngày 1', title: 'Lắng nghe & chốt phạm vi', org: 'Phản hồi trong vòng 1 ngày làm việc', note: 'Gửi hướng triển khai, thời gian thực tế và báo giá cố định trước khi bắt đầu.' },
        { period: 'Chặng 2 · 50% đầu', title: 'Dựng bản chạy sớm (Early Build)', org: 'Làm sớm, cải tiến nhanh', note: 'Đặt 50% khi bắt đầu; bản chạy thật giúp nhìn ra ngay điểm cần tinh chỉnh.' },
        { period: 'Chặng 3 · Hoàn thiện', title: 'Rõ ràng trước trang trí', org: 'Tối ưu trải nghiệm người dùng cuối', note: 'Kiểm tra kỹ trên điện thoại, máy tính và các luồng thao tác chính.' },
        { period: 'Chặng 4 · Bàn giao', title: '50% còn lại & Bảo hành 30 ngày', org: 'Hỗ trợ sửa lỗi miễn phí 30 ngày', note: 'Kèm khu quản trị (nếu phù hợp) và buổi hướng dẫn tự cập nhật nội dung.' },
      ],
      faqs: [
        {
          q: 'Vì sao giá hiển thị theo khoảng?',
          a: 'Giá phụ thuộc số trang, tính năng và mức độ thiết kế riêng. Sau khi xem yêu cầu, tôi gửi báo giá cố định trước khi bắt đầu.',
        },
        {
          q: 'Bao lâu tôi nhận được phản hồi?',
          a: 'Trong vòng một ngày làm việc sau khi bạn gửi yêu cầu hoặc nhắn Zalo.',
        },
        {
          q: 'Thanh toán như thế nào?',
          a: 'Thường chia hai đợt: 50% khi bắt đầu và 50% khi bàn giao. Dự án lớn có thể chia theo từng mốc.',
        },
        {
          q: 'Tôi tự sửa nội dung sau khi chạy được không?',
          a: 'Được. Khi phù hợp, bạn có khu quản trị để sửa chữ và ảnh, kèm buổi hướng dẫn bàn giao.',
        },
        {
          q: 'Có hỗ trợ sau bàn giao không?',
          a: 'Có. Sửa lỗi miễn phí trong 30 ngày, các cải tiến thêm được tính riêng theo nhu cầu.',
        },
        {
          q: 'Nếu tôi chưa có nội dung hay hình ảnh?',
          a: 'Không sao. Tôi dựng cấu trúc nội dung và dùng hình tạm cho tới khi bạn có tài nguyên chính thức.',
        },
      ],
      links: [{ label: 'Chương trình Cộng tác viên (Hoa hồng / Trao đổi 1-1)', url: 'https://portfoliodqh.brand.io.vn/tham-gia' }],
    },
    {
      id: 'contact',
      kind: 'postoffice',
      section: 'contact',
      name: 'Bưu Điện Hoàng',
      title: 'Trao đổi ý tưởng cùng Dương Quốc Hoàng',
      summary: 'Bạn muốn xây dựng điều gì? Mô tả ngắn gọn ý tưởng hoặc quét mã Zalo để nhận hướng triển khai, thời gian và chi phí dự kiến trong 1 ngày làm việc.',
      contacts: [
        { label: 'Zalo / SĐT', value: '0567 893 499', url: 'https://zalo.me/0567893499' },
        { label: 'Portfolio gốc', value: 'portfoliodqh.brand.io.vn', url: 'https://portfoliodqh.brand.io.vn/' },
        { label: 'Câu chuyện', value: 'portfoliodqh.brand.io.vn/gioi-thieu', url: 'https://portfoliodqh.brand.io.vn/gioi-thieu' },
        { label: 'Cộng tác viên', value: 'portfoliodqh.brand.io.vn/tham-gia', url: 'https://portfoliodqh.brand.io.vn/tham-gia' },
      ],
    },
  ],
};
