'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import styles from './reactplayer.module.css';

const SEEK_STEP = 10; // giây

export default function HlsPlayer({ movieUrl })
{
  const videoRef = useRef(null);
  const wrapperRef = useRef(null);
  const hlsRef = useRef(null);
  // loading | ready | error
  const [status, setStatus] = useState('loading');
  const [retryKey, setRetryKey] = useState(0);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  // Nạp nguồn HLS (m3u8) mỗi khi đổi tập hoặc bấm thử lại
  useEffect(() =>
  {
    const video = videoRef.current;
    if (!video || !movieUrl) return;
    let cancelled = false;
    setStatus('loading');

    const isHls = /\.m3u8(\?|$)/i.test(movieUrl);
    const canPlayNative = video.canPlayType('application/vnd.apple.mpegurl');

    if (isHls && !canPlayNative)
    {
      import('hls.js').then(({ default: Hls }) =>
      {
        if (cancelled) return;
        if (!Hls.isSupported())
        {
          setStatus('error');
          return;
        }
        const hls = new Hls({ enableWorker: true });
        hlsRef.current = hls;
        hls.on(Hls.Events.ERROR, (_event, data) =>
        {
          if (!data.fatal) return;
          // Thử tự phục hồi một lần cho lỗi mạng hoặc lỗi giải mã
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
          else
          {
            console.error('Lỗi phát video:', data);
            setStatus('error');
          }
        });
        hls.loadSource(movieUrl);
        hls.attachMedia(video);
      }).catch(() => setStatus('error'));
    } else
    {
      // Safari và iOS phát m3u8 trực tiếp, mp4 cũng phát trực tiếp
      video.src = movieUrl;
    }

    return () =>
    {
      cancelled = true;
      if (hlsRef.current)
      {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      video.removeAttribute('src');
      video.load();
    };
  }, [movieUrl, retryKey]);

  const showToast = (text) =>
  {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 700);
  };

  const seekBy = useCallback((seconds) =>
  {
    const video = videoRef.current;
    if (!video || Number.isNaN(video.duration)) return;
    const end = Number.isFinite(video.duration) ? video.duration : Infinity;
    video.currentTime = Math.min(Math.max(video.currentTime + seconds, 0), end);
    showToast(seconds > 0 ? `+${seconds}s` : `${seconds}s`);
  }, []);

  const togglePlay = useCallback(() =>
  {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => { });
    else video.pause();
  }, []);

  // Phím tắt: ← lùi 10s, → tới 10s, Space/K phát hoặc dừng, F toàn màn hình, M tắt tiếng
  useEffect(() =>
  {
    const onKeyDown = (e) =>
    {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const video = videoRef.current;
      if (!video) return;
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
          video.muted = !video.muted; break;
        default:
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [seekBy, togglePlay]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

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
      <video
        ref={videoRef}
        className={styles.video}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={() => setStatus('ready')}
        onCanPlay={() => setStatus('ready')}
        onWaiting={() => setStatus((s) => (s === 'error' ? s : 'loading'))}
        onPlaying={() => setStatus('ready')}
        onError={() => { if (!hlsRef.current) setStatus('error'); }}
      />
      {status === 'ready' && (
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
          <button onClick={() => setRetryKey((k) => k + 1)}>Thử lại</button>
        </div>
      )}
    </div>
  );
}
