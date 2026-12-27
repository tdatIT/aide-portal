# AIDE Portal

Trang quản trị của AIDE, hệ thống mô phỏng bệnh nhân ảo cho đào tạo y nha khoa. Chỉ tài khoản có `ROLE_ADMIN` đăng nhập được.

Chức năng: thống kê, danh mục khám và xét nghiệm, ca bệnh, lượt kiểm tra (xem điểm, xuất Excel), người dùng và phân quyền.

Công nghệ: Vue 3, TypeScript, Vite, Ant Design Vue, Pinia, vue-i18n, Playwright.

## Chạy dự án

Cần Node.js 22 trở lên. Dự án chỉ dùng npm.

```bash
npm ci
npm run dev        # http://localhost:5173
```

> `.env.development` trỏ tới API thật ở `*.aide-edu.space`. Muốn dùng backend trên máy, tạo `.env.development.local` và ghi đè các biến bên dưới.

| Biến | Ý nghĩa |
|---|---|
| `VITE_USER_API_URL` | Địa chỉ user-service |
| `VITE_PATIENT_API_URL` | Địa chỉ patient-service |
| `VITE_EXAM_API_URL` | Địa chỉ exam-service |
| `VITE_GOOGLE_CLIENT_ID` | Client ID đăng nhập Google |

## Lệnh

| Lệnh | Việc làm |
|---|---|
| `npm run build` | Kiểm tra kiểu rồi build ra `dist/` |
| `npm run type-check` | Chỉ kiểm tra kiểu |
| `npm run test:e2e` | Chạy toàn bộ e2e |
| `npm run test:e2e -- cases` | Chạy một file e2e |
| `docker compose up aide-portal-dev` | Chạy bản dev trong Docker |
| `docker compose up aide-portal-prod` | Chạy bản production bằng nginx, cổng 80 |

Lần đầu chạy e2e cần cài trình duyệt: `npx playwright install chromium`. E2e dùng API giả lập trong `e2e/support`, không chạm tới dữ liệu thật.

## Triển khai

Vercel build bằng `npm run build:prod` với các biến trong `.env.production`. `vercel.json` chuyển mọi đường dẫn về `index.html`.
