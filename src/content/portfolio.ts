/**
 * ĐÂY LÀ FILE DUY NHẤT ANH CẦN SỬA ĐỂ ĐỔI NỘI DUNG.
 * Mỗi "place" là một địa danh trên đảo. `kind` quyết định hình dáng công trình,
 * `section` quyết định cách trình bày nội dung trong thẻ.
 * Toàn bộ nội dung dưới đây là DỮ LIỆU MẪU, hãy thay bằng thông tin thật.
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
  image?: string;
  imageCaption?: string;
  body?: string[];
  highlights?: string[];
  tags?: string[];
  links?: Link[];
  skills?: { group: string; items: string[] }[];
  timeline?: { period: string; title: string; org: string; note?: string }[];
  contacts?: { label: string; value: string; url?: string }[];
}

export interface Portfolio {
  owner: {
    name: string;
    initials: string;
    role: string;
    tagline: string;
    location: string;
    email?: string;
    cvUrl?: string;
    formEndpoint?: string;
  };
  places: Place[];
}

export const portfolio: Portfolio = {
  owner: {
    name: 'Minh An',
    initials: 'MA',
    role: 'Creative developer',
    tagline: 'Một hòn đảo nhỏ vẽ bằng bút mực. Mỗi ngôi nhà là một dự án.',
    location: 'Hà Nội, Việt Nam',
    email: 'hello@example.com',
    cvUrl: '',
    formEndpoint: '',
  },
  places: [
    {
      id: 'about',
      kind: 'cottage',
      section: 'about',
      name: 'Nhà Mực',
      title: 'Xin chào, mình là Minh An',
      role: 'Creative developer, Hà Nội',
      summary:
        'Mình làm những sản phẩm web có cảm giác "được làm ra bằng tay": giao diện ấm, chuyển động có chủ đích và đồ hoạ chạy ngay trên trình duyệt.',
      body: [
        'Mình thích nơi giao nhau giữa thiết kế và kỹ thuật: viết shader, dựng hệ thống thiết kế, rồi mài từng chi tiết tương tác cho tới khi nó "đúng tay".',
        'Hòn đảo này chính là portfolio của mình. Hãy đi dạo, ghé từng công trình để đọc về dự án, hoặc mở Nhật ký để xem nhanh mọi thứ.',
      ],
      highlights: [
        'Đồ hoạ thời gian thực trên web (WebGL, shader)',
        'Thiết kế giao diện và hệ thống thiết kế',
        'Sản phẩm nhỏ, làm kỹ, dùng được lâu',
      ],
    },
    {
      id: 'brush-engine',
      kind: 'workshop',
      section: 'project',
      name: 'Xưởng Shader',
      title: 'Brush Engine',
      year: '2026',
      role: 'Tác giả, kỹ sư đồ hoạ',
      summary:
        'Bộ render biến cảnh 3D thành tranh bút mực và chì màu, chạy trọn trên trình duyệt. Chính hòn đảo anh đang đứng được vẽ bằng nó.',
      image: './previews/brush-engine.svg',
      imageCaption: 'Pipeline hai lượt: Color/Light pass → Depth/Normal edge & crosshatching.',
      body: [
        'Pipeline hai lượt: một lượt ghi màu và ánh sáng, một lượt ghi pháp tuyến và độ sâu. Shader hậu kỳ dò cạnh để vẽ nét mực, rồi dùng độ sáng để quyết định số lớp gạch chéo.',
        'Nét chì "rung" ở 6 khung hình mỗi giây để giống phim hoạt hình vẽ tay, có thể tắt trong Cài đặt.',
      ],
      highlights: [
        'Nét viền mực từ độ sâu, pháp tuyến và màu',
        'Ba lớp gạch chéo theo cường độ sáng',
        'Mẫu nét neo theo thế giới, không trôi khi camera chạy',
      ],
      tags: ['WebGL2', 'GLSL', 'Three.js', 'TypeScript'],
      links: [
        { label: 'Bản demo', url: '#' },
        { label: 'Mã nguồn', url: '#' },
      ],
    },
    {
      id: 'skyline',
      kind: 'observatory',
      section: 'project',
      name: 'Đài Thiên Văn',
      title: 'Skyline Dashboard',
      year: '2025',
      role: 'Thiết kế và frontend',
      summary:
        'Bảng điều khiển dữ liệu thời gian thực cho đội vận hành: đọc nhanh trạng thái, phát hiện bất thường, đi sâu khi cần.',
      image: './previews/skyline.svg',
      imageCaption: 'Màn hình giám sát telemetry với biểu đồ phác thảo và chế độ ca đêm.',
      body: [
        'Bắt đầu từ việc ngồi cạnh đội vận hành một tuần để xem họ thực sự nhìn vào đâu. Kết quả là một màn hình ít biểu đồ hơn nhưng trả lời đúng câu hỏi hơn.',
      ],
      highlights: ['Hệ thống biểu đồ dùng chung', 'Chế độ tối cho ca đêm', 'Bàn phím điều hướng toàn bộ'],
      tags: ['React', 'D3', 'Design system'],
      links: [{ label: 'Case study', url: '#' }],
    },
    {
      id: 'mua-gat',
      kind: 'windmill',
      section: 'project',
      name: 'Cối Xay Gió',
      title: 'Mùa Gặt',
      year: '2025',
      role: 'Nhận diện thương hiệu và website',
      summary:
        'Thương hiệu và cửa hàng trực tuyến cho một hợp tác xã nông sản: kể chuyện người trồng, bán theo mùa vụ.',
      body: [
        'Bảng màu lấy từ đất và rơm, ảnh chụp tại ruộng. Website ưu tiên tải nhanh trên mạng di động yếu ở vùng nông thôn.',
      ],
      highlights: ['Bộ nhận diện và bao bì', 'Cửa hàng theo mùa vụ', 'Tối ưu cho mạng 3G'],
      tags: ['Branding', 'Astro', 'E-commerce'],
      links: [{ label: 'Xem website', url: '#' }],
    },
    {
      id: 'hai-dang',
      kind: 'lighthouse',
      section: 'project',
      name: 'Ngọn Hải Đăng',
      title: 'Hải Đăng',
      year: '2024',
      role: 'Sản phẩm cá nhân',
      summary: 'Ứng dụng nhắc việc nhẹ nhàng cho người làm tự do: một ngọn đèn cho ngày làm việc, không phải một bảng việc khổng lồ.',
      body: ['Mỗi sáng chỉ chọn ba việc. Ứng dụng nhắc lại đúng lúc, rồi im lặng phần còn lại của ngày.'],
      highlights: ['Hoạt động ngoại tuyến', 'Đồng bộ đầu cuối được mã hoá', 'Widget màn hình khoá'],
      tags: ['React Native', 'SQLite', 'Product'],
      links: [{ label: 'Trang giới thiệu', url: '#' }],
    },
    {
      id: 'so-tay',
      kind: 'library',
      section: 'project',
      name: 'Thư Viện Cổ',
      title: 'Sổ Tay Mở',
      year: '2023 đến nay',
      role: 'Tác giả',
      summary: 'Loạt bài viết về thiết kế giao diện, shader cho người mới và những điều học được khi làm sản phẩm nhỏ.',
      highlights: ['Shader cho người mới bắt đầu', 'Thiết kế chuyển động có chủ đích', 'Ghi chép làm sản phẩm một mình'],
      tags: ['Writing', 'Teaching'],
      links: [{ label: 'Đọc blog', url: '#' }],
    },
    {
      id: 'skills',
      kind: 'market',
      section: 'skills',
      name: 'Chợ Kỹ Năng',
      title: 'Những thứ mình mang theo',
      summary: 'Mỗi sạp là một nhóm kỹ năng mình dùng hằng ngày.',
      skills: [
        { group: 'Đồ hoạ', items: ['WebGL2', 'GLSL', 'Three.js', 'Canvas 2D'] },
        { group: 'Frontend', items: ['TypeScript', 'React', 'Astro', 'Vite', 'CSS hiện đại'] },
        { group: 'Thiết kế', items: ['Figma', 'Design system', 'Motion', 'Typography'] },
        { group: 'Cách làm', items: ['Phỏng vấn người dùng', 'Prototype nhanh', 'Viết tài liệu'] },
      ],
    },
    {
      id: 'journey',
      kind: 'milestones',
      section: 'experience',
      name: 'Đường Hành Trình',
      title: 'Những cột mốc trên đường',
      summary: 'Mỗi phiến đá là một chặng đường làm việc.',
      timeline: [
        { period: '2024 đến nay', title: 'Creative developer tự do', org: 'Làm việc độc lập', note: 'Website, công cụ nội bộ và đồ hoạ web cho các studio nhỏ.' },
        { period: '2021 – 2024', title: 'Frontend engineer', org: 'Một công ty sản phẩm (mẫu)', note: 'Xây hệ thống thiết kế và bảng điều khiển dữ liệu.' },
        { period: '2019 – 2021', title: 'Designer kiêm developer', org: 'Một agency (mẫu)', note: 'Landing page, nhận diện và chuyển động.' },
        { period: '2015 – 2019', title: 'Cử nhân Công nghệ thông tin', org: 'Một trường đại học (mẫu)' },
      ],
    },
    {
      id: 'contact',
      kind: 'postoffice',
      section: 'contact',
      name: 'Bưu Điện',
      title: 'Gửi thư cho mình',
      summary: 'Mình đang nhận dự án mới. Một email ngắn kể về ý tưởng của anh là đủ để bắt đầu.',
      contacts: [
        { label: 'Email', value: 'hello@example.com', url: 'mailto:hello@example.com' },
        { label: 'GitHub', value: 'github.com/your-name', url: '#' },
        { label: 'LinkedIn', value: 'linkedin.com/in/your-name', url: '#' },
      ],
    },
  ],
};
