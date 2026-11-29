/**
 * Dữ liệu portfolio song ngữ (VI / EN) của Dương Quốc Hoàng (DQH),
 * trích xuất đầy đủ từ https://portfoliodqh.brand.io.vn/ và phân loại rõ 24 sản phẩm đang chạy thật vs 24 prototype nội bộ.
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
  labelEn?: string;
  url: string;
}

export interface CatalogItem {
  title: string;
  year?: string;
  category?: string;
  categoryEn?: string;
  status: 'live' | 'prototype';
  summary: string;
  summaryEn: string;
  tags?: string[];
  url?: string;
}

export interface ServicePackage {
  name: string;
  nameEn: string;
  price: string;
  priceEn: string;
  timeline: string;
  timelineEn: string;
  summary: string;
  summaryEn: string;
  features: string[];
  featuresEn: string[];
}

export interface FaqItem {
  q: string;
  qEn: string;
  a: string;
  aEn: string;
}

export interface Place {
  id: string;
  kind: LandmarkKind;
  section: Section;
  name: string;
  nameEn: string;
  title: string;
  titleEn: string;
  year?: string;
  role?: string;
  roleEn?: string;
  summary: string;
  summaryEn: string;
  quote?: string;
  quoteEn?: string;
  image?: string;
  imageCaption?: string;
  imageCaptionEn?: string;
  body?: string[];
  bodyEn?: string[];
  highlights?: string[];
  highlightsEn?: string[];
  tags?: string[];
  links?: Link[];
  catalog?: CatalogItem[];
  packages?: ServicePackage[];
  skills?: { group: string; groupEn: string; items: string[] }[];
  timeline?: { period: string; periodEn: string; title: string; titleEn: string; org: string; orgEn: string; note?: string; noteEn?: string }[];
  faqs?: FaqItem[];
  contacts?: { label: string; labelEn?: string; value: string; url?: string }[];
}

export interface Portfolio {
  owner: {
    name: string;
    initials: string;
    role: string;
    roleEn: string;
    tagline: string;
    taglineEn: string;
    quote?: string;
    quoteEn?: string;
    location: string;
    locationEn: string;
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
    roleEn: 'Web & product developer',
    tagline: 'Lập trình sản phẩm số — biến ý tưởng thành website hoàn chỉnh, sẵn sàng vận hành cho người dùng thật.',
    taglineEn: 'Digital product developer turning ideas into polished, production-ready web experiences built for real people.',
    quote: '“Lắng nghe, mỉm cười, đồng ý — rồi làm điều đằng nào cũng phải làm.”',
    quoteEn: '“Listen, smile, agree — then do what needed to be done all along.”',
    location: 'Việt Nam',
    locationEn: 'Vietnam',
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
      nameEn: 'Hoàng’s Cottage',
      title: 'Xin chào, mình là Dương Quốc Hoàng',
      titleEn: 'About Dương Quốc Hoàng',
      role: 'Web & product developer · Phản hồi trong 1 ngày làm việc',
      roleEn: 'Digital Product Developer · Response within one business day',
      summary:
        'Mình xây dựng các sản phẩm số: website doanh nghiệp, trang bán hàng, ứng dụng quản lý nội bộ và công cụ AI — sẵn sàng cho người dùng thật vận hành.',
      summaryEn:
        'I turn ideas into useful digital products — business websites, sales landing pages, internal tools, and AI assistants built for the web and ready for real people.',
      quote: '“Lắng nghe, mỉm cười, đồng ý — rồi làm điều đằng nào cũng phải làm.”',
      quoteEn: '“Listen, smile, agree — then do what needed to be done all along.”',
      body: [
        'Mọi người thường tìm đến mình khi đã có một ý tưởng rõ ràng nhưng cần người biến nó thành sản phẩm thực tế — hoặc khi sản phẩm hiện tại trở nên rối và khó dùng.',
        'Khoảng cách lớn nhất giữa một ý tưởng hay và một sản phẩm chạy thật hiếm khi nằm ở công nghệ, mà ở việc có người chịu ngồi xuống giải quyết từng chi tiết nhỏ và đi tới cùng. Quy trình của mình gọn gàng: lắng nghe kỹ, chốt phạm vi, làm và bàn giao.',
      ],
      bodyEn: [
        'People usually reach out when they have a clear idea but need someone to shape it into a practical product — or when an existing product has become difficult to use.',
        'I learned that the largest gap between a promising idea and a real product is rarely the technology. It is having someone willing to sit down, solve the details, and finish the work. I value a straightforward process: listen carefully, define the scope, build, and deliver.',
      ],
      highlights: [
        'Bắt đầu từ người dùng cuối: họ mở trang này để hiểu gì trong 10 giây đầu?',
        'Làm sớm, cải tiến nhanh: bản chạy thật luôn dạy ta nhiều hơn bản hoàn hảo trên giấy.',
        'Rõ ràng trước trang trí: giao diện đẹp mà khó dùng là chưa đạt.',
        'Trung thực về thời gian: cam kết mốc thực tế, báo sớm khi có rủi ro.',
      ],
      highlightsEn: [
        'Start with the end user: what do they need to understand in the first ten seconds?',
        'Build early, improve quickly: a working version teaches us more than an imagined perfect one.',
        'Clarity before decoration: a beautiful interface that is difficult to use has missed its purpose.',
        'Be honest about time: commit to realistic dates and communicate uncertainty early.',
      ],
      links: [
        { label: 'Câu chuyện chi tiết', labelEn: 'Full story', url: 'https://portfoliodqh.brand.io.vn/gioi-thieu' },
        { label: 'Portfolio chính', labelEn: 'Main portfolio', url: 'https://portfoliodqh.brand.io.vn/' },
      ],
    },
    {
      id: 'ai-studio',
      kind: 'workshop',
      section: 'project',
      name: 'Xưởng AI & Nội Dung',
      nameEn: 'AI & Content Workshop',
      title: 'Content Weaver & 12 sản phẩm AI',
      titleEn: 'Content Weaver & 12 AI Products',
      year: '2026',
      role: '5 sản phẩm đang chạy thật · 8 prototype nội bộ',
      roleEn: '5 live production apps · 8 internal prototypes',
      summary:
        'Content Weaver (Threads Content Studio) là nền tảng AI giúp nhà sáng lập và freelancer biến một ý tưởng cốt lõi thành bản tóm tắt chiến dịch, cây nội dung và lịch đăng 7 ngày trên Threads.',
      summaryEn:
        'Content Weaver (Threads Content Studio) helps founders and creators turn one core idea into a campaign brief, topic-to-post content tree, and a full 7-day Threads schedule.',
      image: './dqh/content-weaver.png',
      imageCaption: 'Content Weaver — tự động hóa từ ý tưởng cốt lõi tới lịch đăng Threads 7 ngày.',
      imageCaptionEn: 'Content Weaver — automated campaign briefs, content trees, and 7-day Threads calendars.',
      body: [
        'Điểm nổi bật của Content Weaver là quy trình "gieo hạt" thông minh, cho phép tùy chỉnh theo đối tượng mục tiêu, CTA và giọng điệu thương hiệu.',
        'Danh mục bên dưới tách rõ 4 sản phẩm AI đang chạy công khai (bấm mở trực tiếp) và 8 bản prototype nội bộ trong cùng nhóm:',
      ],
      bodyEn: [
        'Its smart seeding workflow adapts each content branch to your target audience, call-to-action, and brand tone.',
        'Below, live production apps are separated cleanly from internal prototypes so visitors always reach working links:',
      ],
      highlights: [
        'Tự động triển khai từ 1 ý tưởng → Campaign Brief → Lịch đăng 7 ngày',
        'Tùy biến linh hoạt giọng điệu, CTA và tệp người đọc',
        'Cùng các trợ lý phân tích yêu cầu khách hàng, viết bài & tư vấn SaaS đang chạy thật',
      ],
      highlightsEn: [
        'Automated pipeline from 1 seed idea → Campaign Brief → 7-day Threads schedule',
        'Flexible customization by target audience, CTA, and brand voice',
        'Paired with live AI assistants for client briefs, writing, and SaaS strategy',
      ],
      tags: ['AI Writer', 'AI Copilot', 'Chatbot', 'Content Automation'],
      links: [{ label: 'Mở Content Weaver ↗', labelEn: 'Open Content Weaver ↗', url: 'https://content-weaver-15.lovable.app' }],
      catalog: [
        {
          title: 'Dimy Brand (Soulscript Studio)',
          year: '2026',
          category: 'AI Writer',
          categoryEn: 'AI Writer',
          status: 'live',
          summary: 'Công cụ AI sáng tạo bài viết về tâm lý và chiêm tinh cho Medium, Substack và YouTube theo giọng văn tùy biến.',
          summaryEn: 'AI writing studio tailored for psychology and astrology creators on Medium, Substack, and YouTube.',
          tags: ['Content Creator', 'Psychology', 'Astrology'],
          url: 'https://dimy.brand.io.vn',
        },
        {
          title: 'Request Analyzer Tool',
          year: '2026',
          category: 'AI Assistant',
          categoryEn: 'AI Assistant',
          status: 'live',
          summary: 'Trợ lý AI tiếng Việt đọc văn bản, PDF, ảnh chụp và Excel để tóm tắt yêu cầu khách hàng, đặt câu hỏi làm rõ và xuất đề xuất PDF 1 chạm.',
          summaryEn: 'Vietnamese AI intake assistant parsing text, PDF, screenshots, and Excel into clear scopes, follow-up questions, and 1-click PDF proposals.',
          tags: ['Yêu cầu khách hàng', 'Xuất PDF', 'Tư vấn tự động'],
          url: 'https://request-analyzer-tool.lovable.app',
        },
        {
          title: 'No-Code Web Maker (Harness Copilot)',
          year: '2026',
          category: 'Harness Copilot',
          categoryEn: 'Harness Copilot',
          status: 'live',
          summary: 'Trợ lý giải thích AI Agent, DeepSeek Harness và cách kết hợp Lovable theo phương pháp Feynman, chạy local-first.',
          summaryEn: 'Local-first Feynman-style copilot explaining AI Agents, DeepSeek Harness, and Lovable workflows step by step.',
          tags: ['AI Agent', 'DeepSeek', 'Feynman Method'],
          url: 'https://no-code-web-maker.lovable.app',
        },
        {
          title: 'SaaS Strategy Scribe (SaaS Copilot)',
          year: '2026',
          category: 'SaaS Copilot',
          categoryEn: 'SaaS Copilot',
          status: 'live',
          summary: 'Trợ lý AI tư vấn chiến lược xây dựng sản phẩm SaaS và bóc tách transcript thành các mảnh tri thức tái sử dụng.',
          summaryEn: 'AI copilot for revenue-focused SaaS strategy and extracting reusable insights from long transcripts.',
          tags: ['Prompt Strategy', 'Transcript Extractor', 'Chatbot'],
          url: 'https://saas-strategy-scribe.lovable.app',
        },
        {
          title: 'Charm Ads Plus (Neon Board)',
          year: '2026',
          category: 'Ads & Monetization',
          categoryEn: 'Ads & Monetization',
          status: 'prototype',
          summary: 'Phân tích và chấm điểm phương án tài trợ/kiếm tiền cho app, kèm bộ số liệu, email chào hàng mẫu và khung đặt quảng cáo.',
          summaryEn: 'Monetization scorer evaluating sponsorship, affiliate, and ad models with ready-made pitch templates.',
          tags: ['Sponsor', 'Monetization', 'AI Assistant'],
        },
        {
          title: 'Script Weaver AI',
          year: '2026',
          category: 'Script Weaver',
          categoryEn: 'Script Weaver',
          status: 'prototype',
          summary: 'Công cụ chuyển vài dòng ý tưởng ngắn thành kịch bản video và storyboard hoàn chỉnh cho người làm nội dung.',
          summaryEn: 'Turns brief prompts into structured video scripts and visual storyboards.',
          tags: ['Video Script', 'Storyboard', 'Content Creation'],
        },
        {
          title: 'Muscle Navigator AI',
          year: '2026',
          category: 'Fitness 3D',
          categoryEn: 'Fitness 3D',
          status: 'prototype',
          summary: 'Trợ lý hướng dẫn tập luyện và điều hướng nhóm cơ 3D cá nhân hóa từ mô tả ngắn.',
          summaryEn: 'Interactive 3D muscle-group navigator and personalized workout coach.',
          tags: ['Muscle Coach', 'Workout AI'],
        },
        {
          title: 'Business Chat AI',
          year: '2026',
          category: 'Business Canvas',
          categoryEn: 'Business Canvas',
          status: 'prototype',
          summary: 'Trò chuyện với AI để phác thảo mô hình kinh doanh Business Canvas và xuất file PDF.',
          summaryEn: 'Conversational AI assistant to draft Business Model Canvases and export PDFs.',
          tags: ['Business Model', 'Xuất PDF', 'AI Chat'],
        },
        {
          title: 'All-Encompassing Hub (Kira AI)',
          year: '2026',
          category: 'Career Simulator',
          categoryEn: 'Career Simulator',
          status: 'prototype',
          summary: 'Trợ lý Kira AI mô phỏng và định hướng lộ trình nghề nghiệp theo ngữ cảnh người dùng.',
          summaryEn: 'Kira AI career path simulator and contextual growth planner.',
          tags: ['Kira AI', 'Career Path'],
        },
        {
          title: 'Phòng The AI Tutor',
          year: '2026',
          category: 'AI Tutor',
          categoryEn: 'AI Tutor',
          status: 'prototype',
          summary: 'Trợ lý AI giáo dục và tư vấn lối sống tương tác theo tình huống thực tế.',
          summaryEn: 'Interactive educational and lifestyle AI tutor for scenario-based guidance.',
          tags: ['Education', 'Lifestyle'],
        },
        {
          title: 'AI Game Tutor',
          year: '2026',
          category: 'Game Tutor',
          categoryEn: 'Game Tutor',
          status: 'prototype',
          summary: 'Huấn luyện viên AI hướng dẫn luật chơi và chiến thuật cho các trò chơi như Cờ vua, UNO.',
          summaryEn: 'AI game coach teaching rules and strategy for Chess, UNO, and tabletop games.',
          tags: ['Chess', 'UNO', 'AI Coach'],
        },
        {
          title: 'Your 3D Helper',
          year: '2026',
          category: '3D Web',
          categoryEn: '3D Web',
          status: 'prototype',
          summary: 'Trợ lý AI tương tác trên không gian web 3D, giảm thao tác lặp lại cho người dùng.',
          summaryEn: 'Interactive 3D web assistant automating repetitive interface tasks.',
          tags: ['Interactive 3D', 'AI Helper'],
        },
      ],
    },
    {
      id: 'ops-hub',
      kind: 'observatory',
      section: 'project',
      name: 'Đài Vận Hành & Tài Chính',
      nameEn: 'Operations & Finance Observatory',
      title: 'Depot Report Hub & 11 công cụ vận hành',
      titleEn: 'Depot Report Hub & 11 Ops Tools',
      year: '2026',
      role: '7 sản phẩm đang chạy thật · 5 prototype nội bộ',
      roleEn: '7 live production apps · 5 internal prototypes',
      summary:
        'Depot Report Hub (Ý Uyên) tự động tiếp nhận, làm sạch và hợp nhất báo cáo container hằng ngày từ nhiều định dạng (.xlsx, .xls, .csv, .zip) thành 1 file Excel chuẩn trực tiếp trên máy người dùng.',
      summaryEn:
        'Depot Report Hub (Ý Uyên) ingests, cleans, and merges daily container reports (.xlsx, .xls, .csv, .zip) into one unified Excel workbook directly in the browser.',
      image: './dqh/depot-report.png',
      imageCaption: 'Y Uyên App (Depot Report Hub) — xử lý & hợp nhất báo cáo container local-first.',
      imageCaptionEn: 'Y Uyên App (Depot Report Hub) — local-first container report merging.',
      body: [
        'Hệ thống tự nhận diện mẫu báo cáo, ánh xạ cột, khử trùng lặp và phân loại nhanh Gate in, Gate out hay Tồn bãi mà không cần đưa dữ liệu nội bộ lên máy chủ ngoài.',
        'Khu Đài Vận Hành quy tụ 6 sản phẩm vận hành/tài chính khác đang chạy thật cùng 5 prototype nội bộ:',
      ],
      bodyEn: [
        'All column mapping, deduplication, and Gate-in/Gate-out classification run locally in the browser to keep internal logistics data private.',
        'Also featuring 6 additional live ops/finance tools and 5 internal prototypes:',
      ],
      highlights: [
        'Xử lý đa định dạng Excel/CSV/ZIP trực tiếp trên trình duyệt để bảo mật dữ liệu',
        'Tự động ánh xạ cột, khử trùng và phân nhóm trạng thái container',
        'Cùng nhóm giải pháp F&B CostLab, tài chính cá nhân 50/30/20 và kiến trúc Logic Wrap',
      ],
      highlightsEn: [
        'Browser-local Excel/CSV/ZIP processing with zero external data upload',
        'Automatic template detection, column mapping, and status breakdown',
        'Paired with CostLab F&B calculators, 50/30/20 cashflow, and Logic Wrap architecture',
      ],
      tags: ['Logistics', 'Excel Merge', 'Local-first', 'Finance'],
      links: [{ label: 'Mở Ý Uyên App ↗', labelEn: 'Open Ý Uyên App ↗', url: 'https://yuyen.brand.io.vn/app' }],
      catalog: [
        {
          title: 'Logic Wrap Magic',
          year: '2026',
          category: 'Developer Tool',
          categoryEn: 'Developer Tool',
          status: 'live',
          summary: 'Quy trình tách biệt 100% logic nghiệp vụ vào file TypeScript thuần độc lập với React/DOM để dễ unit test và tái sử dụng đa nền tảng.',
          summaryEn: 'Clean architecture workflow separating 100% pure TypeScript business logic from React/DOM UI layers for effortless testing and reuse.',
          tags: ['Architecture', 'TypeScript', 'Pure Logic'],
          url: 'https://logic-wrap-magic.lovable.app',
        },
        {
          title: 'Flowforge Studio 46 (Blueprint Tài chính)',
          year: '2026',
          category: 'Personal Finance',
          categoryEn: 'Personal Finance',
          status: 'live',
          summary: 'Quản lý dòng tiền theo mô hình 50/30/20 và bảng cân đối Kiyosaki, nhập liệu ngôn ngữ tự nhiên dưới 3 giây, lưu local-first.',
          summaryEn: 'Real-time personal cashflow & Kiyosaki balance sheet using 50/30/20 rules and <3s natural-language entry, stored local-first.',
          tags: ['Cashflow', 'Kiyosaki', 'Budgeting'],
          url: 'https://flowforge-studio-46.lovable.app',
        },
        {
          title: 'Spark Potential Unleashed (Project Whisperer)',
          year: '2026',
          category: 'Lovable Tool',
          categoryEn: 'Lovable Tool',
          status: 'live',
          summary: 'Đọc file .zip export từ Lovable thành bảng tri thức kiểu Notion, hỗ trợ semantic search, chat AI theo từng dự án và so sánh project.',
          summaryEn: 'Converts Lovable .zip exports into Notion-style knowledge cards with semantic search, per-project AI chat, and diffs.',
          tags: ['Knowledge Base', 'AI Chat', 'Semantic Search'],
          url: 'https://spark-potential-unleashed.lovable.app',
        },
        {
          title: 'ChickenGains Builder (CostLab)',
          year: '2026',
          category: 'F&B Tool',
          categoryEn: 'F&B Tool',
          status: 'live',
          summary: 'Tính giá vốn từng chai (COGS), hao hụt, bao bì, biên lợi nhuận và điểm hòa vốn thời gian thực cho kinh doanh sinh tố ức gà.',
          summaryEn: 'Live unit-economics & COGS calculator covering ingredients, shrinkage, packaging, break-even, and scaling for F&B.',
          tags: ['Cost Calculator', 'Business Tool', 'Fitness Food'],
          url: 'https://chickengains-builder.lovable.app',
        },
        {
          title: 'Bena Brand',
          year: '2026',
          category: 'Bookmark & Hub',
          categoryEn: 'Bookmark & Hub',
          status: 'live',
          summary: 'Không gian lưu trữ tập trung ghi chú, liên kết, hình ảnh và video gọn gàng, thẩm mỹ ("Your mind, beautifully kept").',
          summaryEn: 'Visual personal bookmark and digital resource vault designed for calm organization ("Your mind, beautifully kept").',
          tags: ['Note Taking', 'Knowledge Hub', 'Personal Branding'],
          url: 'https://bena.brand.io.vn',
        },
        {
          title: 'App Revamp Quest (F.R.I.D.A.Y)',
          year: '2026',
          category: 'Kanban',
          categoryEn: 'Kanban',
          status: 'live',
          summary: 'Công cụ quản lý công việc và năng suất dạng bảng Kanban giúp tập trung mọi đầu việc quan trọng vào một góc nhìn.',
          summaryEn: 'Focused Kanban task and productivity workspace keeping priorities clear in one view.',
          tags: ['F.R.I.D.A.Y', 'Task Management', 'Productivity'],
          url: 'https://app-revamp-quest.lovable.app',
        },
        {
          title: 'Couple Finance Journey',
          year: '2026',
          category: 'Couple Finance',
          categoryEn: 'Couple Finance',
          status: 'prototype',
          summary: 'Ứng dụng theo dõi thu chi chung và cảnh báo rủi ro tài chính bằng AI cho các cặp đôi.',
          summaryEn: 'Shared income/expense tracker with AI financial risk alerts for couples.',
          tags: ['Financial Planning', 'AI Risk Alert'],
        },
        {
          title: 'shefly (Knowledge Vault)',
          year: '2026',
          category: 'PDF AI',
          categoryEn: 'PDF AI',
          status: 'prototype',
          summary: 'Kho tri thức tài liệu PDF tích hợp RAG có trích dẫn nguồn rõ ràng.',
          summaryEn: 'PDF knowledge vault with citation-backed RAG search.',
          tags: ['Knowledge Vault', 'RAG Citation'],
        },
        {
          title: 'MÁY POS BÁN BÁNH MÌ (Ý Uyên)',
          year: '2026',
          category: 'F&B POS',
          categoryEn: 'F&B POS',
          status: 'prototype',
          summary: 'Giải pháp tính tiền và quản lý bán hàng gọn nhẹ từ bếp tới màn hình khách cho tiệm và xe bánh mì.',
          summaryEn: 'Lightweight POS & kitchen-to-customer order screen tailored for banh mi shops.',
          tags: ['F&B POS', 'Quản lý bán hàng', 'Ý Uyên'],
        },
        {
          title: 'Hệ thống thống kê & xuất PDF dự án',
          year: '2026',
          category: 'Project Management',
          categoryEn: 'Project Management',
          status: 'prototype',
          summary: 'Công cụ tổng hợp kế hoạch toàn diện nhiều dự án kèm chatbot hỗ trợ và xuất báo cáo PDF.',
          summaryEn: 'Multi-project planning dashboard with built-in AI assistant and PDF report export.',
          tags: ['Xuất PDF', 'Chatbot'],
        },
        {
          title: 'Freelance Insight',
          year: '2026',
          category: 'Freelance',
          categoryEn: 'Freelance',
          status: 'prototype',
          summary: 'Phân tích thị trường và tổng hợp góc nhìn cho người làm tự do, hỗ trợ xuất báo cáo PDF.',
          summaryEn: 'Market insight analyzer and PDF brief generator for independent freelancers.',
          tags: ['Market Insight', 'Xuất PDF'],
        },
      ],
    },
    {
      id: 'ui-lab',
      kind: 'windmill',
      section: 'project',
      name: 'Cối Xay Giao Diện',
      nameEn: 'Interface Windmill',
      title: 'Time Scribe Palette & 6 dự án UI/Trải nghiệm',
      titleEn: 'Time Scribe Palette & 6 UI Projects',
      year: '2026',
      role: '3 sản phẩm đang chạy thật · 4 prototype nội bộ',
      roleEn: '3 live production apps · 4 internal prototypes',
      summary:
        'Time Scribe Palette (Neon Lab) là phòng thí nghiệm giao diện cho phép xem trước, tinh chỉnh chuyển động (animation) và chạy lại kịch bản thao tác cho 5 tiện ích web/extension trước khi lập trình.',
      summaryEn:
        'Time Scribe Palette (Neon Lab) is an interactive UI lab for tweaking animations and replaying flows across 5 widgets: Pomodoro Mini, Radial Menu, Quick Note, Clipboard Stack, and Command Bar.',
      image: './dqh/time-scribe.png',
      imageCaption: 'Time Scribe Palette — thử nghiệm Pomodoro Mini, Menu Pizza, Quick Note, Clipboard & Command Bar.',
      imageCaptionEn: 'Time Scribe Palette — live motion tuning and JSON/checklist export.',
      body: [
        'Công cụ cho phép xuất trạng thái phiên thành JSON và tự sinh prompt + checklist triển khai mã nguồn.',
        'Đi cùng là Guide Me Menu & thư viện 108+ Prompt đang chạy thật, cùng 4 bản thử nghiệm giao diện khác:',
      ],
      bodyEn: [
        'Sessions export cleanly as JSON alongside implementation prompts and checklists.',
        'Includes the live Guide Me Menu playbook and 108+ UI prompt library, plus 4 internal prototypes:',
      ],
      highlights: [
        'Thử nghiệm animation trực tiếp cho 5 tiện ích cốt lõi kèm Replay kịch bản',
        'Xuất JSON trạng thái & checklist triển khai ngay từ phòng lab',
        'Gồm thêm Guide Me Menu (14 loại menu) và 108+ Lovable UI Prompts',
      ],
      highlightsEn: [
        'Real-time motion tuning and user-flow replay across 5 core micro-widgets',
        'One-click JSON state & engineering checklist export',
        'Includes Guide Me Menu (14 menu patterns) and 108+ UI prompts',
      ],
      tags: ['UI Lab', 'Animation', 'Chrome Extension', 'Design'],
      links: [{ label: 'Mở Time Scribe Palette ↗', labelEn: 'Open Time Scribe Palette ↗', url: 'https://time-scribe-palette.lovable.app' }],
      catalog: [
        {
          title: 'Guide Me Menu (Menu Playbook)',
          year: '2026',
          category: 'Menu Playbook',
          categoryEn: 'Menu Playbook',
          status: 'live',
          summary: 'Cẩm nang 14 thể loại menu UI kèm giải phẫu cấu trúc, checklist khả năng tiếp cận (a11y), demo chỉnh animation và trợ lý AI tiếng Việt.',
          summaryEn: 'Interactive UI/UX field guide covering 14 menu patterns, anatomy, accessibility checklists, live motion demos, and AI Q&A.',
          tags: ['UI/UX Design', 'Interactive Demo', 'A11y'],
          url: 'https://guide-me-menu.lovable.app',
        },
        {
          title: 'Kinetic Portfolio 20 (Prompt Library)',
          year: '2026',
          category: 'Prompt Library',
          categoryEn: 'Prompt Library',
          status: 'live',
          summary: 'Thư viện hơn 108 prompt thiết kế website hoàn chỉnh (SaaS, Landing Page, Portfolio 3D, Hero) để dùng ngay trên Lovable.',
          summaryEn: 'Curated library of 108+ production-ready web UI prompts across SaaS, Landing Pages, 3D Portfolios, and Hero layouts.',
          tags: ['108+ Prompts', 'UI Templates', 'Landing Page'],
          url: 'https://kinetic-portfolio-20.lovable.app',
        },
        {
          title: 'Guide The Globe — Walk with Linh',
          year: '2026',
          category: 'Walk With Linh',
          categoryEn: 'Walk With Linh',
          status: 'prototype',
          summary: 'Website giới thiệu tour đi bộ khám phá hẻm ẩm thực và đời sống Sài Gòn bằng tiếng Anh miễn phí (tip tùy tâm), thân thiện LGBTQ+ & neurodivergent.',
          summaryEn: 'Tip-based English walking food tours through Saigon alleys, built to be welcoming for LGBTQ+ and neurodivergent travelers.',
          tags: ['Saigon Walking Tour', 'Local Host', 'Food Culture'],
        },
        {
          title: 'Color Harmony Explorer',
          year: '2026',
          category: 'Color Palette',
          categoryEn: 'Color Palette',
          status: 'prototype',
          summary: 'Công cụ khám phá và phối bảng màu hài hòa cho giao diện web và thương hiệu.',
          summaryEn: 'Interactive palette explorer for balanced brand and UI color harmony.',
          tags: ['UI Design', 'Color Harmony'],
        },
        {
          title: 'Setup điều khiển cử chỉ',
          year: '2026',
          category: 'Gesture Control',
          categoryEn: 'Gesture Control',
          status: 'prototype',
          summary: 'Bản thử nghiệm giao diện tương tác bằng cử chỉ trên trình duyệt.',
          summaryEn: 'Browser experiment exploring camera/hand-gesture interface controls.',
          tags: ['Interactive UI', 'API Demo'],
        },
        {
          title: 'Drone Show Muse',
          year: '2026',
          category: 'Events',
          categoryEn: 'Events',
          status: 'prototype',
          summary: 'Công cụ lên ý tưởng kịch bản trình diễn drone và sự kiện sáng tạo.',
          summaryEn: 'AI ideation tool for creative drone light shows and live events.',
          tags: ['AI Ideation', 'Creative Event'],
        },
      ],
    },
    {
      id: 'focus-lighthouse',
      kind: 'lighthouse',
      section: 'project',
      name: 'Ngọn Hải Đăng Tập Trung',
      nameEn: 'Focus Lighthouse',
      title: 'Focus Flow Guide & 5 công cụ ADHD/Thói quen',
      titleEn: 'Focus Flow Guide & 5 ADHD/Habit Tools',
      year: '2026',
      role: '4 sản phẩm đang chạy thật · 2 prototype nội bộ',
      roleEn: '4 live production apps · 2 internal prototypes',
      summary:
        'Focus Flow Guide (ADHD Community OS) là sổ tay tương tác giúp người có hội chứng ADHD lập kế hoạch buổi sáng (Daily Reset), chia nhỏ đầu việc kèm thời gian và giữ nhịp tập trung không quá tải.',
      summaryEn:
        'Focus Flow Guide (ADHD Community OS) is a calm, low-clutter interactive planner for ADHD brains: Daily Reset, time-estimated task breakdown, and single-task focus rituals.',
      image: './dqh/focus-flow.png',
      imageCaption: 'Focus Flow Guide — giao diện ít chữ, mỗi màn hình chỉ tập trung đúng một tác vụ.',
      imageCaptionEn: 'Focus Flow Guide — single-task screens designed to prevent overwhelm.',
      body: [
        'Mọi sản phẩm ở khu Ngọn Hải Đăng đều ưu tiên cơ chế local-first: mở ra là dùng ngay, dữ liệu lưu ngay trên trình duyệt mà không ép đăng nhập.',
        'Đi cùng là MindCanvas, Timebender Bot (Nhịp) và HABITQ đang chạy thật, cùng 2 prototype bổ trợ:',
      ],
      bodyEn: [
        'Every product here follows a local-first philosophy: open and use immediately with browser storage and zero forced sign-up.',
        'Joined by live apps MindCanvas, Timebender Bot (Nhịp), and HABITQ, plus 2 internal prototypes:',
      ],
      highlights: [
        'Thiết kế thân thiện não bộ ADHD: ít chữ, chia nhỏ từng hành động',
        'Cơ chế local-first chạy ngay không cần tài khoản',
        'Kết hợp sơ đồ bảng thám tử MindCanvas, Timebender Bot & HABITQ',
      ],
      highlightsEn: [
        'Neurodivergent-friendly UI with minimal copy and bite-sized steps',
        'Local-first persistence with zero login friction',
        'Includes MindCanvas detective board, Timebender Bot, and HABITQ',
      ],
      tags: ['ADHD', 'Local-first', 'Habit Tracker', 'Focus'],
      links: [{ label: 'Mở Focus Flow Guide ↗', labelEn: 'Open Focus Flow Guide ↗', url: 'https://focus-flow-guide-06.lovable.app' }],
      catalog: [
        {
          title: 'Mindscape Map Maker (MindCanvas)',
          year: '2026',
          category: 'Mindmap',
          categoryEn: 'Mindmap',
          status: 'live',
          summary: 'Bản đồ tư duy kiểu "bảng thám tử" dành cho não ADHD/2e: thay nút chữ bằng sticker AI nối chỉ neon, backlink như Obsidian, lưu local-first.',
          summaryEn: 'Detective-board mindmapper for ADHD/2e visual thinkers: AI stickers, neon string links, Obsidian-style backlinks, local-first.',
          tags: ['ADHD', 'Local-first', 'Canvas'],
          url: 'https://mindscape-map-maker.lovable.app',
        },
        {
          title: 'Timebender Bot (Nhịp)',
          year: '2026',
          category: 'ADHD Time-blocking',
          categoryEn: 'ADHD Time-blocking',
          status: 'live',
          summary: 'Quản lý thời gian theo phương pháp time-blocking kết hợp trợ lý AI, giao diện dark neon, lưu hoàn toàn trên trình duyệt.',
          summaryEn: 'AI-assisted time-blocking planner for ADHD minds with a crisp dark-neon UI and local-first storage.',
          tags: ['Time Blocking', 'Productivity', 'Local-first'],
          url: 'https://timebender-bot.lovable.app',
        },
        {
          title: 'Belief Baker (HABITQ)',
          year: '2026',
          category: 'Habit Tracker',
          categoryEn: 'Habit Tracker',
          status: 'live',
          summary: 'Huấn luyện hành vi bằng AI theo quy trình 4 bước: nhận diện kích hoạt, phân tích hành vi, kế hoạch 48h và tái cấu trúc niềm tin.',
          summaryEn: 'AI behavior coach guiding a 4-step loop: trigger detection, pattern analysis, 48-hour action plan, and belief reframing.',
          tags: ['Behavior Coach', 'Self Improvement', 'AI Coach'],
          url: 'https://belief-baker.lovable.app',
        },
        {
          title: 'Habit Harmony',
          year: '2026',
          category: 'Habit Tracker',
          categoryEn: 'Habit Tracker',
          status: 'prototype',
          summary: 'Theo dõi tiến độ thói quen trực quan giúp duy trì nhịp độ đều đặn mỗi ngày.',
          summaryEn: 'Visual habit consistency tracker making daily progress tangible.',
          tags: ['Behavior Coach', 'Self Improvement'],
        },
        {
          title: 'Brain Reboot Protocol',
          year: '2026',
          category: 'Wellness',
          categoryEn: 'Wellness',
          status: 'prototype',
          summary: 'Bộ nghi thức ngắn mỗi ngày giúp khôi phục sự tập trung và cân bằng tinh thần.',
          summaryEn: 'Daily focus-reset protocol for mental clarity and sustainable energy.',
          tags: ['Focus', 'Habit Protocol', 'Wellness'],
        },
      ],
    },
    {
      id: 'edtech-library',
      kind: 'library',
      section: 'project',
      name: 'Thư Viện Học Tập',
      nameEn: 'Learning Library',
      title: 'ArcMake SaaS Lab & 9 sản phẩm EdTech',
      titleEn: 'ArcMake SaaS Lab & 9 EdTech Products',
      year: '2026',
      role: '5 sản phẩm đang chạy thật · 5 prototype nội bộ',
      roleEn: '5 live production apps · 5 internal prototypes',
      summary:
        'ArcMake Brand (SaaS Lab) là nền tảng học và xây dựng sản phẩm SaaS từ ý tưởng tới khách hàng trả phí bằng công cụ AI no-code cho người sáng lập không chuyên kỹ thuật tại Việt Nam.',
      summaryEn:
        'ArcMake Brand (SaaS Lab) teaches non-technical founders in Vietnam how to build and launch paying SaaS products with AI no-code tools.',
      image: './dqh/arcmake.jpg',
      imageCaption: 'ArcMake SaaS Lab — 22 case studies thực tế, lộ trình học, công cụ báo giá & AI tư vấn.',
      imageCaptionEn: 'ArcMake SaaS Lab — 22 real case studies, roadmap, pricing estimator, and UI demos.',
      body: [
        'Dự án đi kèm 22 case studies thực tế, lộ trình từng bước, công cụ tính toán báo giá và các bản demo UI/UX.',
        'Bên dưới là 4 sản phẩm EdTech/Second Brain đang chạy thật cùng 5 prototype nội bộ:',
      ],
      bodyEn: [
        'Includes 22 real-world case studies, a step-by-step curriculum, pricing calculator, and interactive UI/UX demos.',
        'Explore 4 more live EdTech & Second Brain tools plus 5 internal prototypes below:',
      ],
      highlights: [
        '22 case studies thực tế xây dựng SaaS bằng AI no-code cho non-tech founder',
        'Tích hợp ReflexEN luyện phản xạ tiếng Anh & Biz Blueprint 44 thí nghiệm khởi nghiệp',
        'Áp dụng Active Recall, lặp lại ngắt quãng và sơ đồ hóa tri thức',
      ],
      highlightsEn: [
        '22 real case studies building SaaS with AI no-code for non-tech founders',
        'Paired with ReflexEN English reflex trainer & Biz Blueprint’s 44 startup experiments',
        'Applies Active Recall, Spaced Repetition, and visual knowledge mapping',
      ],
      tags: ['SaaS Lab', 'EdTech', 'Second Brain', 'No-code'],
      links: [{ label: 'Mở ArcMake SaaS Lab ↗', labelEn: 'Open ArcMake SaaS Lab ↗', url: 'https://arcmake.brand.io.vn' }],
      catalog: [
        {
          title: 'English Reflex Companion (ReflexEN)',
          year: '2026',
          category: 'English',
          categoryEn: 'English',
          status: 'live',
          summary: 'Luyện phản xạ chuyển suy nghĩ tiếng Việt sang câu tiếng Anh tự nhiên theo ngữ cảnh phỏng vấn dev, daily standup; xuất CSV/PDF.',
          summaryEn: 'English speaking reflex trainer converting Vietnamese thoughts into natural English for dev interviews and daily standups; CSV/PDF export.',
          tags: ['Reflex', 'AI Tutor', 'EdTech'],
          url: 'https://english-reflex-companion.lovable.app',
        },
        {
          title: 'Biz Blueprint Builder 63',
          year: '2026',
          category: 'Testing Business Ideas',
          categoryEn: 'Testing Business Ideas',
          status: 'live',
          summary: 'Học và kiểm chứng ý tưởng kinh doanh với 44 thí nghiệm theo sách Testing Business Ideas, vẽ Business Model Canvas kèm AI Copilot.',
          summaryEn: 'Validate startup ideas with 44 Testing Business Ideas experiments and a drag-and-drop Business Model Canvas with AI Copilot.',
          tags: ['Business Model Canvas', '44 Experiments', 'Startup'],
          url: 'https://biz-blueprint-builder-63.lovable.app',
        },
        {
          title: 'Learn Map Achieve (Phase.OS)',
          year: '2026',
          category: 'EdTech · PM/BA',
          categoryEn: 'EdTech · PM/BA',
          status: 'live',
          summary: 'Rèn luyện kiến thức quản lý dự án theo từng giai đoạn bằng Active Recall và lặp lại ngắt quãng (Spaced Repetition), lưu local-first.',
          summaryEn: 'Master project management by phase (Initiation, Planning, etc.) using Active Recall and Spaced Repetition, stored local-first.',
          tags: ['Project Management', 'Business Analyst', 'Spaced Repetition'],
          url: 'https://learn-map-achieve.lovable.app',
        },
        {
          title: 'Buddy Project Plan (Second Brain Canvas)',
          year: '2026',
          category: 'Second Brain',
          categoryEn: 'Second Brain',
          status: 'live',
          summary: 'Dùng AI tự động tóm tắt, phân loại và liên kết các mẩu kiến thức thành bản đồ tri thức cá nhân trực quan.',
          summaryEn: 'AI-powered personal knowledge canvas that summarizes, categorizes, and links ideas into a visual map.',
          tags: ['Knowledge Map', 'Mindmap', 'AI Assistant'],
          url: 'https://buddy-project-plan.lovable.app',
        },
        {
          title: 'Second Brain Clone',
          year: '2026',
          category: 'Second Brain',
          categoryEn: 'Second Brain',
          status: 'prototype',
          summary: 'Không gian tổ chức ghi chú và kết nối tri thức cá nhân gọn nhẹ trên web.',
          summaryEn: 'Lightweight web workspace for personal notes and connected knowledge.',
          tags: ['Knowledge Hub', 'Notes'],
        },
        {
          title: 'Mind Map Mentor',
          year: '2026',
          category: 'Mindmap',
          categoryEn: 'Mindmap',
          status: 'prototype',
          summary: 'Hệ thống học theo sơ đồ tư duy và trí nhớ trực quan tối ưu cho người học ADHD.',
          summaryEn: 'Visual mind-mapping and memory companion tailored for ADHD learners.',
          tags: ['ADHD Learning', 'Visual Memory'],
        },
        {
          title: 'Piece by Piece Learning',
          year: '2026',
          category: 'Micro Learning',
          categoryEn: 'Micro Learning',
          status: 'prototype',
          summary: 'Chia kiến thức rời rạc thành từng bài học nhỏ theo lộ trình mạch lạc mỗi ngày.',
          summaryEn: 'Shapes scattered knowledge into bite-sized daily learning paths.',
          tags: ['AI Education', 'EdTech'],
        },
        {
          title: 'Chess Mentor AI',
          year: '2026',
          category: 'Chess',
          categoryEn: 'Chess',
          status: 'prototype',
          summary: 'Trợ lý AI đồng hành luyện tư duy chiến thuật và nước đi cờ vua.',
          summaryEn: 'AI chess companion for practicing tactics and positional thinking.',
          tags: ['AI Mentor', 'Game Strategy'],
        },
        {
          title: 'TechLearn',
          year: '2026',
          category: 'TechLearn',
          categoryEn: 'TechLearn',
          status: 'prototype',
          summary: 'Không gian học công nghệ cá nhân hóa với các bài học nhỏ hằng ngày.',
          summaryEn: 'Personalized tech micro-learning space with daily study prompts.',
          tags: ['AI Learning', 'EdTech', 'Personal Study'],
        },
      ],
    },
    {
      id: 'services',
      kind: 'market',
      section: 'skills',
      name: 'Chợ Dịch Vụ & Bảng Giá',
      nameEn: 'Services & Pricing Market',
      title: 'Dịch vụ, Bảng giá tham khảo & Năng lực',
      titleEn: 'Services, Indicative Pricing & Capabilities',
      summary: 'Mức giá tham khảo trước khi trao đổi. Bạn luôn nhận báo giá cố định, rõ ràng sau khi mình hiểu rõ phạm vi công việc.',
      summaryEn: 'A practical starting point before we talk. You will always receive a clear, fixed quote once I understand the scope.',
      packages: [
        {
          name: 'Website một trang',
          nameEn: 'Single-page website',
          price: '3–6 triệu ₫',
          priceEn: 'VND 3–6M',
          timeline: '3–5 ngày',
          timelineEn: '3–5 days',
          summary: 'Một trang cuộn gọn gàng cho câu chuyện thương hiệu, dịch vụ và thu thập khách hàng tiềm năng.',
          summaryEn: 'A focused scrolling page for your story, services, and lead capture.',
          features: ['Định hướng thương hiệu riêng', 'Tối ưu cho điện thoại', 'Form nhận yêu cầu + Zalo', 'Tối ưu tìm kiếm cơ bản'],
          featuresEn: ['Custom brand direction', 'Mobile-first experience', 'Lead form + Zalo', 'Essential search optimisation'],
        },
        {
          name: 'Website nhiều trang',
          nameEn: 'Multi-page website',
          price: '6–15 triệu ₫',
          priceEn: 'VND 6–15M',
          timeline: '1–2 tuần',
          timelineEn: '1–2 weeks',
          summary: 'Nhiều trang nội dung, danh mục sản phẩm hoặc dự án và hệ thống bài viết.',
          summaryEn: 'Multiple content pages, product or project collections, and editorial content.',
          features: ['Toàn bộ mục gói một trang', 'Quản lý nội dung (CMS)', 'Danh mục và tìm kiếm', 'Cài đặt tên miền riêng'],
          featuresEn: ['Everything above', 'Content management', 'Collections and search', 'Custom domain setup'],
        },
        {
          name: 'Ứng dụng web',
          nameEn: 'Web application',
          price: 'Từ 15 triệu ₫',
          priceEn: 'From VND 15M',
          timeline: '2–6 tuần',
          timelineEn: '2–6 weeks',
          summary: 'Đăng nhập phân quyền, dữ liệu riêng, quy trình nội bộ, bảng điều khiển hoặc trợ lý AI.',
          summaryEn: 'Authentication, private data, internal workflows, dashboards, or AI assistants.',
          features: ['Đăng nhập và phân quyền', 'Cơ sở dữ liệu riêng', 'Báo cáo và thống kê', 'Hỗ trợ sau bàn giao'],
          featuresEn: ['Authentication and roles', 'Private database', 'Reports and analytics', 'Post-launch support'],
        },
      ],
      skills: [
        { group: 'AI & Tự động hóa', groupEn: 'AI & Automation', items: ['AI Agents & Copilots', 'RAG & Semantic Search', 'AI Workflow Automation', 'DeepSeek / Lovable'] },
        { group: 'Frontend & Đồ họa', groupEn: 'Frontend & Interactive UI', items: ['TypeScript', 'React', 'Tailwind CSS', 'Vite', '3D Web / Animation'] },
        { group: 'Dữ liệu & Nghiệp vụ', groupEn: 'Data & Operations', items: ['Supabase', 'Local-first Storage', 'PDF / Excel / CSV / ZIP', 'Chrome Extensions'] },
        { group: 'Sản phẩm & Tư vấn', groupEn: 'Product & Strategy', items: ['MVP Strategy', 'End-to-end Web Builds', 'Product Improvements', 'Guided Handover'] },
      ],
    },
    {
      id: 'process-faq',
      kind: 'milestones',
      section: 'experience',
      name: 'Đường Quy Trình & FAQ',
      nameEn: 'Process & FAQ Road',
      title: 'Quy trình làm việc & Câu hỏi thường gặp',
      titleEn: 'How We Work & Frequently Asked Questions',
      summary: 'Quy trình thẳng thắn 4 chặng, giải đáp 6 câu hỏi phổ biến và chương trình Cộng tác viên giới thiệu dự án.',
      summaryEn: 'A straightforward 4-stage delivery process, answers to 6 common questions, and our Referral Partner programme.',
      timeline: [
        {
          period: 'Chặng 1 · Ngày 1',
          periodEn: 'Stage 1 · Day 1',
          title: 'Lắng nghe & chốt phạm vi',
          titleEn: 'Listen & define fixed scope',
          org: 'Phản hồi trong vòng 1 ngày làm việc',
          orgEn: 'Response within one business day',
          note: 'Gửi hướng triển khai, thời gian thực tế và báo giá cố định trước khi bắt đầu.',
          noteEn: 'You receive a practical approach, realistic timeline, and fixed quote before work begins.',
        },
        {
          period: 'Chặng 2 · 50% đầu',
          periodEn: 'Stage 2 · 50% deposit',
          title: 'Dựng bản chạy sớm (Early Build)',
          titleEn: 'Build early, improve quickly',
          org: 'Đặt 50% khi bắt đầu',
          orgEn: '50% upfront to begin',
          note: 'Bản chạy thật giúp nhìn ra ngay điểm cần tinh chỉnh trước khi hoàn thiện chi tiết.',
          noteEn: 'A working version reveals what should improve next far faster than mockups alone.',
        },
        {
          period: 'Chặng 3 · Hoàn thiện',
          periodEn: 'Stage 3 · Polish',
          title: 'Rõ ràng trước trang trí',
          titleEn: 'Clarity before decoration',
          org: 'Tối ưu trải nghiệm người dùng cuối',
          orgEn: 'Built for real end users',
          note: 'Kiểm tra kỹ trên điện thoại, máy tính và các luồng thao tác chính.',
          noteEn: 'Tested across mobile, desktop, and every core user flow.',
        },
        {
          period: 'Chặng 4 · Bàn giao',
          periodEn: 'Stage 4 · Handover',
          title: '50% còn lại & Bảo hành 30 ngày',
          titleEn: '50% on handover & 30-day support',
          org: 'Hỗ trợ sửa lỗi miễn phí 30 ngày',
          orgEn: '30 days of free bug fixes',
          note: 'Kèm khu quản trị (nếu phù hợp) và buổi hướng dẫn tự cập nhật nội dung.',
          noteEn: 'Includes a content management area where appropriate plus a guided handover.',
        },
      ],
      faqs: [
        {
          q: 'Vì sao giá hiển thị theo khoảng?',
          qEn: 'Why is pricing shown as a range?',
          a: 'Giá phụ thuộc số trang, tính năng và mức độ thiết kế riêng. Sau khi xem yêu cầu, tôi gửi báo giá cố định trước khi bắt đầu.',
          aEn: 'Pricing depends on the number of pages, features, and level of custom design. After reviewing your brief, I provide a fixed quote before work begins.',
        },
        {
          q: 'Bao lâu tôi nhận được phản hồi?',
          qEn: 'How quickly will I hear back?',
          a: 'Trong vòng một ngày làm việc sau khi bạn gửi yêu cầu hoặc nhắn Zalo.',
          aEn: 'Within one business day after you submit a request or message me on Zalo.',
        },
        {
          q: 'Thanh toán như thế nào?',
          qEn: 'How does payment work?',
          a: 'Thường chia hai đợt: 50% khi bắt đầu và 50% khi bàn giao. Dự án lớn có thể chia theo từng mốc.',
          aEn: 'Projects are usually split into two payments: 50% to begin and 50% at handover. Larger engagements can be divided into milestones.',
        },
        {
          q: 'Tôi tự sửa nội dung sau khi chạy được không?',
          qEn: 'Can I update the content after launch?',
          a: 'Được. Khi phù hợp, bạn có khu quản trị để sửa chữ và ảnh, kèm buổi hướng dẫn bàn giao.',
          aEn: 'Yes. Where appropriate, you receive a management area for updating text and images, plus a guided handover.',
        },
        {
          q: 'Có hỗ trợ sau bàn giao không?',
          qEn: 'Is support included after handover?',
          a: 'Có. Sửa lỗi miễn phí trong 30 ngày, các cải tiến thêm được tính riêng theo nhu cầu.',
          aEn: 'Yes. Bug fixes are included for 30 days, with further improvements available as needed.',
        },
        {
          q: 'Nếu tôi chưa có nội dung hay hình ảnh?',
          qEn: 'What if I do not have copy or images yet?',
          a: 'Không sao. Tôi dựng cấu trúc nội dung và dùng hình tạm cho tới khi bạn có tài nguyên chính thức.',
          aEn: 'That is fine. I can shape the content structure and use temporary visuals until your final assets are ready.',
        },
      ],
      links: [{ label: 'Chương trình Cộng tác viên (Hoa hồng / Trao đổi 1-1) ↗', labelEn: 'Partner Programme (Commission / 1-to-1 Value) ↗', url: 'https://portfoliodqh.brand.io.vn/tham-gia' }],
    },
    {
      id: 'contact',
      kind: 'postoffice',
      section: 'contact',
      name: 'Bưu Điện Hoàng',
      nameEn: 'Hoàng’s Post Office',
      title: 'Trao đổi ý tưởng cùng Dương Quốc Hoàng',
      titleEn: 'What would you like to build?',
      summary:
        'Bạn muốn xây dựng điều gì? Mô tả ngắn gọn ý tưởng hoặc quét mã Zalo để nhận hướng triển khai, thời gian và chi phí dự kiến trong 1 ngày làm việc.',
      summaryEn:
        'Share a brief idea or scan Zalo QR to receive a suggested approach, timeline, and cost estimate within one business day.',
      contacts: [
        { label: 'Zalo / SĐT', labelEn: 'Zalo / Phone', value: '0567 893 499', url: 'https://zalo.me/0567893499' },
        { label: 'Portfolio gốc', labelEn: 'Main Portfolio', value: 'portfoliodqh.brand.io.vn', url: 'https://portfoliodqh.brand.io.vn/' },
        { label: 'Câu chuyện', labelEn: 'My Story', value: 'portfoliodqh.brand.io.vn/gioi-thieu', url: 'https://portfoliodqh.brand.io.vn/gioi-thieu' },
        { label: 'Cộng tác viên', labelEn: 'Partner Programme', value: 'portfoliodqh.brand.io.vn/tham-gia', url: 'https://portfoliodqh.brand.io.vn/tham-gia' },
      ],
    },
  ],
};
