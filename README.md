# ⚡ Võ Hoàng Tuấn — Neon Cyberpunk 3D Portfolio

A youthful, modern and highly-animated single-page portfolio built around a rigged
3D character (True Damage Ekko). Real-time WebGL hero, bloom lighting, particles,
smooth scroll and GSAP micro-interactions.

> Trang portfolio một trang, phong cách **neon cyberpunk**, xoay quanh một nhân vật
> 3D có xương + hoạt ảnh. Hero WebGL thời gian thực, hiệu ứng phát sáng (bloom),
> particle, cuộn mượt và rất nhiều animation.

---

## 🧰 Tech stack (đã chọn tối ưu cho web hoạt ảnh 3D)

| Layer            | Tool | Vì sao |
|------------------|------|--------|
| Build / dev      | **Vite** | Dev server cực nhanh, HMR, build tối ưu |
| 3D / WebGL       | **Three.js** | Chuẩn công nghiệp để render + animate model 3D |
| Post-processing  | **UnrealBloom** | Hiệu ứng phát sáng neon |
| Animation        | **GSAP + ScrollTrigger** | Timeline & animation theo cuộn mượt, mạnh |
| Smooth scroll    | **Lenis** | Cuộn mượt như các trang Awwwards |

Vanilla Three.js (không React) để bundle nhẹ, kiểm soát hoàn toàn và hiệu năng cao nhất.

---

## 🚀 Chạy dự án (Quick start)

Cần cài **Node.js 18+** (https://nodejs.org).

```bash
# 1. Cài dependencies
npm install

# 2. Chạy chế độ dev (mở http://localhost:5173)
npm run dev

# 3. Build bản production
npm run build

# 4. Xem thử bản build
npm run preview
```

Sau khi `npm run dev`, trình duyệt sẽ tự mở. Xong!

---

## 📁 Cấu trúc

```
vohoangtuan-portfolio/
├─ index.html              # Markup + các section
├─ public/
│  └─ models/
│     └─ true_damage_ekko.glb   # Model 3D (13MB)
├─ src/
│  ├─ main.js              # Khởi tạo: Lenis, scene, preloader, nav...
│  ├─ style.css            # Design system neon cyberpunk
│  ├─ three/
│  │  └─ scene.js          # Three.js: model, animation, bloom, particle
│  └─ modules/
│     ├─ cursor.js         # Con trỏ neon + hiệu ứng magnetic
│     └─ animations.js     # Tách chữ, reveal theo cuộn, đếm số
├─ vite.config.js
└─ package.json
```

---

## ✨ Tính năng animation

- **Preloader** với thanh tiến trình theo % tải model
- **Hero 3D**: nhân vật Ekko xoay theo chuột (parallax), tự xoay, animation "Respawn" lặp tại chỗ
- **Bloom** phát sáng vũ khí + tóc neon
- **Particle** trôi nhẹ + ánh sáng nền đổi màu
- **Cuộn mượt** (Lenis) + model xoay theo tiến trình cuộn
- **Con trỏ neon** tuỳ biến + nút magnetic
- **Tách chữ** reveal theo mask, đếm số liệu, marquee chạy chữ
- **Reveal theo cuộn** cho mọi section
- Nav ẩn/hiện thông minh, menu mobile, responsive đầy đủ

---

## 🎨 Tuỳ chỉnh nhanh

- **Đổi tên / nội dung**: sửa trực tiếp trong `index.html`
- **Đổi màu**: sửa biến CSS ở đầu `src/style.css` (`--purple`, `--cyan`, `--pink`, `--grad`...)
- **Đổi projects**: sửa các khối `.project` trong `index.html`
- **Đổi model 3D**: thay file trong `public/models/` và cập nhật tên file trong `src/three/scene.js` (`modelUrl`).
  Nếu model mới không phải rig của LoL, bạn có thể bỏ danh sách `FREEZE` trong `scene.js`.

---

## 📝 Ghi chú

- Model **True Damage Ekko** thuộc bản quyền của Riot Games — chỉ dùng cho mục đích
  học tập / portfolio cá nhân, không dùng thương mại.
- Font tải từ Google Fonts (cần internet lần đầu). Có thể tự host nếu muốn chạy offline hoàn toàn.

Made with ⚡ Three.js + GSAP + Lenis.
