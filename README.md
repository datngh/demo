
# React + krpano + ThreeJS Sphere Project

## Mô tả
Dự án này sử dụng React, Vite, krpano để hiển thị không gian sphere, cho phép vẽ lên sphere, tạo hotspot và tích hợp plugin threeJS cho hiệu ứng 3D.

## Khởi động dự án
```bash
npm run dev
```

## Tính năng dự kiến
- Hiển thị panorama sphere bằng krpano
- Vẽ trực tiếp lên sphere
- Tạo hotspot tương tác
- Tích hợp plugin threeJS cho hiệu ứng 3D

## Hướng dẫn tích hợp
- Thêm krpano vào public/index.html hoặc import qua npm nếu có
- Thêm threeJS: `npm install three`
- Tích hợp hotspot và vẽ bằng API của krpano và threeJS

## Thông tin thêm
- File `.github/copilot-instructions.md` chứa hướng dẫn cho AI
- File `.vscode/tasks.json` hỗ trợ chạy dev server
