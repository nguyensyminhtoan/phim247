# App Android phim247

App bọc web https://phim247.vercel.app thành file APK.

- Mở web toàn màn hình, nút quay lại của điện thoại đi lùi trong trang.
- Video xem được toàn màn hình, tự xoay ngang.
- Link sang web khác (quảng cáo, affiliate) mở bằng trình duyệt của điện thoại.

## Tải file APK

Bản chính thức nằm ở trang **Releases** của repo, tải thẳng file `phim247.apk`.

Để ra bản mới: vào **Releases** > **Draft a new release**, đặt tag mới (ví dụ `v1.0.1`),
chọn nhánh `android-app` ở ô Target, rồi bấm **Publish release**. Khoảng 2 phút sau,
GitHub Actions tự build và gắn file `phim247.apk` vào Release đó.

Mỗi lần đẩy code lên nhánh `android-app`, GitHub Actions cũng tự build bản thử. Vào tab **Actions**,
mở lần chạy mới nhất của "Build Android APK", tải `phim247-apk` ở mục Artifacts.

## Build trên máy

Cần Android Studio (hoặc Android SDK), Java 17 trở lên và Gradle 8.9 trở lên:

```
cd android-app
gradle assembleDebug
```

File APK nằm ở `android-app/app/build/outputs/apk/debug/app-debug.apk`.

## Đổi địa chỉ web

Sửa `SITE_URL` và `SITE_HOST` trong `app/build.gradle`.
