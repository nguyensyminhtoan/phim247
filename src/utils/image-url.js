// API phimapi.com trả ảnh dạng đường dẫn tương đối (upload/vod/...) ở các danh sách v1,
// và dạng đầy đủ (https://phimimg.com/...) ở phim mới cập nhật và chi tiết phim.
// Máy chủ ảnh của API là phimimg.com (APP_DOMAIN_CDN_IMAGE).
const IMAGE_CDN = 'https://phimimg.com';

export default function imageUrl(path)
{
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return `${IMAGE_CDN}/${path.replace(/^\/+/, '')}`;
}
