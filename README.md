# Hệ thống giám sát điện gia đình - WebSocket Mock Server

## Mô tả
Dự án này bao gồm một WebSocket server giả lập để gửi dữ liệu điện áp và dòng điện cho hệ thống giám sát điện gia đình.

## Cài đặt và chạy

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Chạy WebSocket server
```bash
npm start
```

Server sẽ chạy trên `ws://localhost:81` và gửi dữ liệu giả lập mỗi 2 giây.

### 3. Mở ứng dụng web
Mở file `chart.html` trong trình duyệt để xem biểu đồ hiển thị dữ liệu real-time.

## Cấu trúc dữ liệu
Server gửi dữ liệu theo định dạng:
```json
{
  "d1": {"v": 219, "i": 0.23, "p": 0.44, "state": 1},
  "d2": {"v": 225, "i": 1.49, "p": 3.43, "state": 1},
  "d3": {"v": 221, "i": 0.49, "p": 1.07, "state": 1},
  "d4": {"v": 220, "i": 0.17, "p": 0.45, "state": 0}
}
```

Trong đó:
- `v`: Điện áp (V)
- `i`: Cường độ dòng điện (A) 
- `p`: Công suất (W)
- `state`: Trạng thái thiết bị (1: bật, 0: tắt)

## Tính năng
- Gửi dữ liệu giả lập real-time
- Hỗ trợ 4 thiết bị (d1, d2, d3, d4)
- Dữ liệu ngẫu nhiên trong khoảng hợp lý
- Tự động reconnect khi mất kết nối
