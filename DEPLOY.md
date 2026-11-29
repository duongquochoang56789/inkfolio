# Hướng dẫn thay dữ liệu cá nhân & Deploy Inkfolio

## 1. Thay nội dung thành Portfolio của anh
Mở duy nhất file `src/content/portfolio.ts` và sửa:
- `owner`: tên, chữ cái viết tắt (`initials`), vai trò, mô tả ngắn, `email`, `cvUrl` (đặt file `cv.pdf` vào thư mục `public/` rồi điền `'./cv.pdf'`), và `formEndpoint` (tùy chọn, ví dụ endpoint từ Formspree/Web3Forms nếu muốn nhận tin nhắn trực tiếp không cần mở app email).
- `places`: mảng các công trình/dự án trên đảo. Mỗi dự án có thể gắn `image: './previews/ten-anh.png'` (đặt ảnh vào `public/previews/`).

## 2. Build kiểm tra cục bộ
```bash
npm run build
npm run preview
```
Thư mục `dist/` sau khi build là web tĩnh 100%, không cần backend.

## 3. Deploy công khai (chọn 1 trong 3 cách)

### Cách A: Cloudflare Pages (nhanh nhất, miễn phí)
```bash
npx wrangler pages deploy dist --project-name inkfolio
```

### Cách B: Vercel
```bash
npx vercel --prod
```

### Cách C: GitHub Pages
1. Đẩy thư mục dự án lên repo GitHub của anh.
2. Cài `gh-pages` hoặc chạy:
   ```bash
   npx gh-pages -d dist
   ```
3. Bật GitHub Pages trỏ vào nhánh `gh-pages`.
