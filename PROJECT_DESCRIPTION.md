# Mô Tả Dự Án: NNPTUD-C4-20260328

## 1. Tổng Quan
Dự án **NNPTUD-C4-20260328** là một hệ thống Backend API cho ứng dụng thương mại điện tử (e-commerce), được xây dựng trên nền tảng Node.js và Express. Hệ thống cung cấp các dịch vụ cốt lõi để quản lý người dùng, sản phẩm, giỏ hàng và các quy trình liên quan đến bán hàng.

## 2. Công Nghệ Sử Dụng
Hệ thống sử dụng các công nghệ hiện đại trong hệ sinh thái JavaScript:
- **Backend Framework:** Node.js & Express.js
- **Cơ Sở Dữ Liệu:** MongoDB (sử dụng Mongoose làm ODM).
- **Xác Thực & Bảo Mật:** 
  - Token-based Authentication (JWT - JSON Web Token).
  - Băm mật khẩu với Bcrypt.
- **Quản Lý Tệp Tin:** Multer (để xử lý upload hình ảnh/tài liệu).
- **Template Engine:** Handlebars (HBS) - thường dùng cho các trang render phía server hoặc email template.
- **Tiện Ích Khác:**
  - `exceljs`: Xuất/nhập dữ liệu Excel.
  - `nodemailer`: Gửi email thông báo.
  - `express-validator`: Xác thực dữ liệu đầu vào.
  - `slugify`: Tạo đường dẫn thân thiện (SEO).

## 3. Cấu Trúc Thư Mục
- `/bin`: Chứa file khởi chạy server (`www`).
- `/controllers`: Chứa logic xử lý của các API.
- `/routes`: Định nghĩa các endpoint (v1) cho ứng dụng.
- `/schemas`: Định nghĩa các Mongoose model (Cấu trúc dữ liệu trong MongoDB).
- `/utils`: Các hàm tiện ích dùng chung.
- `/uploads`: Thư mục lưu trữ các tệp tin được tải lên.
- `/public`: Chứa các tài nguyên tĩnh (CSS, JS, hình ảnh cho frontend nếu có).

## 4. Các Tính Năng Chính
Hệ thống được tổ chức theo cấu trúc API version 1 (`/api/v1/...`):
- **Xác thực (Auth):** Đăng ký, đăng nhập, quản lý token.
- **Người dùng (Users):** Quản lý thông tin tài khoản, hồ sơ cá nhân.
- **Phân quyền (Roles):** Hệ thống phân quyền dựa trên vai trò (Admin, User, v.v.).
- **Sản phẩm (Products):** Quản lý danh mục sản phẩm, thuộc tính, giá cả.
- **Danh mục (Categories):** Phân loại sản phẩm theo nhóm.
- **Giỏ hàng (Carts):** Thêm/xóa sản phẩm, cập nhật số lượng và tính toán tổng tiền.
- **Kho hàng (Inventories):** Theo dõi số lượng tồn kho.
- **Thanh toán & Đặt chỗ (Payments & Reservations):** Xử lý quy trình mua hàng và giữ hàng.

## 5. Điểm Nổi Bật
- Hệ thống được thiết kế theo mô hình RESTful API.
- Cấu trúc thư mục phân lớp rõ ràng (Routes - Controllers - Schemas), giúp dễ dàng bảo trì và mở rộng.
- Tích hợp sẵn các tính năng bảo mật như xác thực JWT và kiểm tra dữ liệu đầu vào.
