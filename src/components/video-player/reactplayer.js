'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import styles from './reactplayer.module.css';

// react-player chỉ chạy trên trình duyệt, tắt render phía server để tránh lỗi hydration
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

const SEEK_STEP = 10; // giây

// shortcuts: bật nút tua 10 giây và phím tắt (dùng cho phim, không dùng cho trailer)
const VideoPlayer = ({ movieUrl, shortcuts = false }) =>
{
  // loading | ready | error
  const [status, setStatus] = useState('loading');
  const [retryKey, setRetryKey] = useState(0);
  const [toast, setToast] = useState('');
  const playerRef = useRef(null);
  const wrapperRef = useRef(null);
  const toastTimer = useRef(null);

  // Đổi tập thì hiện lại trạng thái đang tải
  useEffect(() =>
  {
    setStatus('loading');
    setRetryKey(0);
  }, [movieUrl]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const handleError = (error, data) =>
  {
    // hls.js báo cả lỗi nhỏ tự phục hồi được, chỉ báo lỗi khi không phát tiếp được
    if (data && data.fatal === false) return;
    console.error('Lỗi phát video:', error, data);
    setStatus('error');
  };

  const handleRetry = () =>
  {
    setStatus('loading');
    setRetryKey((key) => key + 1);
  };

  const showToast = (text) =>
  {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 700);
  };

  const seekBy = useCallback((seconds) =>
  {
    const player = playerRef.current;
    if (!player) return;
    const current = player.getCurrentTime() || 0;
    const duration = player.getDuration();
    let target = Math.max(current + seconds, 0);
    if (Number.isFinite(duration) && duration > 0) target = Math.min(target, duration);
    player.seekTo(target, 'seconds');
    showToast(seconds > 0 ? `+${seconds}s` : `${seconds}s`);
  }, []);

  const togglePlay = useCallback(() =>
  {
    const video = playerRef.current?.getInternalPlayer();
    if (!video || typeof video.play !== 'function') return;
    if (video.paused) video.play().catch(() => { });
    else video.pause();
  }, []);

  // Phím tắt: ← lùi 10s, → tới 10s, Space/K phát hoặc dừng, F toàn màn hình, M tắt tiếng
  useEffect(() =>
  {
    if (!shortcuts) return;
    const onKeyDown = (e) =>
    {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (!playerRef.current) return;
      switch (e.key)
      {
        case 'ArrowLeft':
          e.preventDefault(); seekBy(-SEEK_STEP); break;
        case 'ArrowRight':
          e.preventDefault(); seekBy(SEEK_STEP); break;
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault(); togglePlay(); break;
        case 'f':
        case 'F':
          e.preventDefault();
          if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
          else wrapperRef.current?.requestFullscreen?.().catch(() => { });
          break;
        case 'm':
        case 'M':
          {
            const video = playerRef.current.getInternalPlayer();
            if (video && 'muted' in video) video.muted = !video.muted;
          }
          break;
        default:
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcuts, seekBy, togglePlay]);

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
    <div className={styles.wrapper} ref={wrapperRef}>
      <ReactPlayer
        key={`${movieUrl}-${retryKey}`}
        className={styles.player}
        url={movieUrl}
        controls
        playsinline
        width="100%"
        height="100%"
        onReady={(player) =>
        {
          playerRef.current = player;
          setStatus('ready');
        }}
        onStart={() => setStatus('ready')}
        onError={handleError}
        config={{ file: { attributes: { preload: 'metadata' } } }}
      />
      {shortcuts && status === 'ready' && (
        <div className={styles.seekButtons}>
          <button type="button" onClick={() => seekBy(-SEEK_STEP)} aria-label="Lùi 10 giây">« 10s</button>
          <button type="button" onClick={() => seekBy(SEEK_STEP)} aria-label="Tới 10 giây">10s »</button>
        </div>
      )}
      {toast && <div className={styles.toast}>{toast}</div>}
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
