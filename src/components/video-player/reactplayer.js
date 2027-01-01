'use client';
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import styles from './reactplayer.module.css';

// react-player chỉ chạy trên trình duyệt, tắt render phía server để tránh lỗi hydration
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

const VideoPlayer = ({ movieUrl }) =>
{
  // loading | ready | error
  const [status, setStatus] = useState('loading');
  const [retryKey, setRetryKey] = useState(0);

  // Đổi tập thì hiện lại trạng thái đang tải
  useEffect(() =>
  {
    setStatus('loading');
    setRetryKey(0);
  }, [movieUrl]);

  const handleError = (error, data) =>
  {
    // hls.js báo cả lỗi nhỏ tự phục hồi được, chỉ báo lỗi khi không phát tiếp được
    if (data && data.fatal === false) return;
    console.error('Lỗi phát video:', error);
    setStatus('error');
  };

  const handleRetry = () =>
  {
    setStatus('loading');
    setRetryKey((key) => key + 1);
  };

  if (!movieUrl)
  {
    return (
      <div className={styles.wrapper}>
        <div className={styles.overlay}>
          <p>Phim đang được cập nhật. Vui lòng quay lại sau 30 phút!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <ReactPlayer
        key={`${movieUrl}-${retryKey}`}
        className={styles.player}
        url={movieUrl}
        controls
        playsinline
        width="100%"
        height="100%"
        onReady={() => setStatus('ready')}
        onStart={() => setStatus('ready')}
        onError={handleError}
        config={{ file: { attributes: { preload: 'metadata' } } }}
      />
      {status === 'loading' && (
        <div className={`${styles.overlay} ${styles.passThrough}`}>
          <div className={styles.spinner}></div>
        </div>
      )}
      {status === 'error' && (
        <div className={styles.overlay}>
          <p>Không phát được tập này. Bạn thử lại hoặc chọn tập khác nhé.</p>
          <button onClick={handleRetry}>Thử lại</button>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
