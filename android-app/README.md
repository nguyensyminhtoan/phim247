# App Android phim247

App bọc web https://phim247.vercel.app thành file APK.

- Mở web toàn màn hình, nút quay lại của điện thoại đi lùi trong trang.
- Video xem được toàn màn hình, tự xoay ngang.
- Link sang web khác (quảng cáo, affiliate) mở bằng trình duyệt của điện thoại.

## Tải file APK

Mỗi lần đẩy code lên nhánh `android-app`, GitHub Actions tự build. Vào tab **Actions**,
mở lần chạy mới nhất của "Build Android APK", tải file `phim247-apk` ở mục Artifacts.

## Build trên máy

Cần Android Studio (hoặc Android SDK), Java 17 trở lên và Gradle 8.9 trở lên:

```
cd android-app
gradle assembleDebug
```

File APK nằm ở `android-app/app/build/outputs/apk/debug/app-debug.apk`.

## Đổi địa chỉ web

Sửa `SITE_URL` và `SITE_HOST` trong `app/build.gradle`.
