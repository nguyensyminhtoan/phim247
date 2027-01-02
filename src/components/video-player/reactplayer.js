'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import styles from './reactplayer.module.css';
import {
  PlayIcon, PauseIcon, VolumeIcon, MuteIcon, Back10Icon, Forward10Icon,
  NextIcon, GearIcon, PipIcon, FullscreenIcon, ExitFullscreenIcon,
} from './icons';

// react-player chỉ chạy trên trình duyệt, tắt render phía server để tránh lỗi hydration
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

// react-player mặc định tải hls.js 1.1.4 (rất cũ), chỉ định bản mới hơn
const HLS_VERSION = '1.7.5';
const SEEK_STEP = 10; // giây
const HIDE_AFTER = 3000; // ẩn thanh điều khiển sau 3 giây không đụng chuột
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds)
{
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const s = Math.floor(seconds % 60);
  const m = Math.floor(seconds / 60) % 60;
  const h = Math.floor(seconds / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// shortcuts: thanh điều khiển riêng, nút tua 10 giây và phím tắt (dùng cho phim).
// Không có shortcuts (trailer YouTube): dùng thanh điều khiển có sẵn.
// nextHref: đường dẫn tập tiếp theo, có thì hiện nút tập tiếp.
const VideoPlayer = ({ movieUrl, shortcuts = false, nextHref = null }) =>
{
  const router = useRouter();
  // loading | ready | error
  const [status, setStatus] = useState('loading');
  const [retryKey, setRetryKey] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [played, setPlayed] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState('');
  const [seeking, setSeeking] = useState(false);
  const [pipSupported, setPipSupported] = useState(false);

  const playerRef = useRef(null);
  const wrapperRef = useRef(null);
  const toastTimer = useRef(null);
  const hideTimer = useRef(null);

  // Đổi tập thì về trạng thái ban đầu
  useEffect(() =>
  {
    setStatus('loading');
    setRetryKey(0);
    setPlayed(0);
    setLoaded(0);
    setDuration(0);
    setPlaying(false);
  }, [movieUrl]);

  useEffect(() => () =>
  {
    clearTimeout(toastTimer.current);
    clearTimeout(hideTimer.current);
  }, []);

  useEffect(() =>
  {
    setPipSupported(Boolean(document.pictureInPictureEnabled));
  }, []);

  useEffect(() =>
  {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Hiện thanh điều khiển, rồi tự ẩn khi đang phát
  const poke = useCallback(() =>
  {
    setControlsVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setControlsVisible(false), HIDE_AFTER);
  }, []);

  useEffect(() =>
  {
    if (!playing || settingsOpen)
    {
      clearTimeout(hideTimer.current);
      setControlsVisible(true);
    } else
    {
      poke();
    }
  }, [playing, settingsOpen, poke]);

  const handleError = (error, data) =>
  {
    // hls.js báo cả lỗi nhỏ tự phục hồi được, chỉ báo lỗi khi không phát tiếp được
    if (data && data.fatal === false) return;
    console.error('Lỗi phát video:', error, data);
    setStatus('error');
    setPlaying(false);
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

  const seekTo = useCallback((seconds) =>
  {
    const player = playerRef.current;
    if (!player) return;
    const total = player.getDuration();
    let target = Math.max(seconds, 0);
    if (Number.isFinite(total) && total > 0) target = Math.min(target, total);
    player.seekTo(target, 'seconds');
    setPlayed(target);
  }, []);

  const seekBy = useCallback((seconds) =>
  {
    const player = playerRef.current;
    if (!player) return;
    seekTo((player.getCurrentTime() || 0) + seconds);
    showToast(seconds > 0 ? `+${seconds}s` : `${seconds}s`);
    poke();
  }, [seekTo, poke]);

  const togglePlay = useCallback(() =>
  {
    setPlaying((p) => !p);
    poke();
  }, [poke]);

  const toggleMute = useCallback(() =>
  {
    setMuted((m) => !m);
    poke();
  }, [poke]);

  const toggleFullscreen = useCallback(() =>
  {
    const wrapper = wrapperRef.current;
    if (document.fullscreenElement)
    {
      document.exitFullscreen().catch(() => { });
    } else if (wrapper?.requestFullscreen)
    {
      wrapper.requestFullscreen().catch(() => { });
    } else
    {
      // iPhone không cho toàn màn hình một khung div, dùng toàn màn hình của video
      const video = playerRef.current?.getInternalPlayer();
      video?.webkitEnterFullscreen?.();
    }
  }, []);

  const togglePip = useCallback(async () =>
  {
    const video = playerRef.current?.getInternalPlayer();
    if (!video) return;
    try
    {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (video.requestPictureInPicture) await video.requestPictureInPicture();
    } catch (error)
    {
      console.error('Không mở được chế độ hình trong hình:', error);
    }
  }, []);

  const goNext = useCallback(() =>
  {
    if (nextHref) router.push(nextHref);
  }, [nextHref, router]);

  // Phím tắt: ← lùi 10s, → tới 10s, Space/K phát hoặc dừng, F toàn màn hình, M tắt tiếng
  useEffect(() =>
  {
    if (!shortcuts) return;
    const onKeyDown = (e) =>
    {
      const tag = (e.target.tagName || '').toLowerCase();
      if ((tag === 'input' && e.target.type !== 'range') || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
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
          e.preventDefault(); toggleFullscreen(); break;
        case 'm':
        case 'M':
          toggleMute(); break;
        default:
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcuts, seekBy, togglePlay, toggleFullscreen, toggleMute]);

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

  // Trailer: giữ thanh điều khiển có sẵn
  if (!shortcuts)
  {
    return (
      <div className={styles.wrapper}>
        <ReactPlayer
          className={styles.player}
          url={movieUrl}
          controls
          playsinline
          width="100%"
          height="100%"
          onError={handleError}
        />
      </div>
    );
  }

  const showSpinner = status === 'loading' || (buffering && status !== 'error');

  return (
    <div
      className={`${styles.wrapper} ${controlsVisible ? '' : styles.hideCursor}`}
      ref={wrapperRef}
      onMouseMove={poke}
      onTouchStart={poke}
    >
      <ReactPlayer
        key={`${movieUrl}-${retryKey}`}
        className={styles.player}
        url={movieUrl}
        playing={playing}
        muted={muted}
        volume={volume}
        playbackRate={rate}
        controls={false}
        playsinline
        width="100%"
        height="100%"
        progressInterval={250}
        onReady={(player) =>
        {
          playerRef.current = player;
          setStatus('ready');
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onBuffer={() => setBuffering(true)}
        onBufferEnd={() => setBuffering(false)}
        onDuration={setDuration}
        onProgress={({ playedSeconds, loadedSeconds }) =>
        {
          if (!seeking) setPlayed(playedSeconds);
          setLoaded(loadedSeconds);
        }}
        onEnded={() => setPlaying(false)}
        onError={handleError}
        config={{ file: { hlsVersion: HLS_VERSION, attributes: { preload: 'metadata' } } }}
      />

      {/* Bấm vào hình để phát hoặc dừng, bấm đúp để toàn màn hình */}
      <div
        className={styles.clickLayer}
        onClick={() =>
        {
          if (settingsOpen) { setSettingsOpen(false); return; }
          togglePlay();
        }}
        onDoubleClick={toggleFullscreen}
      />

      {toast && <div className={styles.toast}>{toast}</div>}

      {showSpinner && (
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

      {status !== 'error' && (
        <div className={`${styles.controls} ${controlsVisible ? '' : styles.controlsHidden}`}>
          <input
            type="range"
            className={styles.progress}
            min={0}
            max={duration || 0}
            step="0.1"
            value={Math.min(played, duration || 0)}
            style={{
              '--played': `${duration ? (played / duration) * 100 : 0}%`,
              '--loaded': `${duration ? (loaded / duration) * 100 : 0}%`,
            }}
            onMouseDown={() => setSeeking(true)}
            onTouchStart={() => setSeeking(true)}
            onChange={(e) => setPlayed(Number(e.target.value))}
            onMouseUp={(e) => { setSeeking(false); seekTo(Number(e.target.value)); }}
            onTouchEnd={(e) => { setSeeking(false); seekTo(Number(e.target.value)); }}
            onKeyDown={(e) => e.preventDefault()}
            aria-label="Thanh thời gian"
          />
          <div className={styles.bar}>
            <div className={styles.group}>
              <button type="button" className={styles.iconBtn} onClick={togglePlay} aria-label={playing ? 'Dừng' : 'Phát'}>
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
              <div className={styles.volume}>
                <button type="button" className={styles.iconBtn} onClick={toggleMute} aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}>
                  {muted || volume === 0 ? <MuteIcon /> : <VolumeIcon />}
                </button>
                <input
                  type="range"
                  className={styles.volumeSlider}
                  min={0}
                  max={1}
                  step="0.05"
                  value={muted ? 0 : volume}
                  style={{ '--played': `${(muted ? 0 : volume) * 100}%` }}
                  onChange={(e) =>
                  {
                    const v = Number(e.target.value);
                    setVolume(v);
                    setMuted(v === 0);
                  }}
                  onKeyDown={(e) => e.preventDefault()}
                  aria-label="Âm lượng"
                />
              </div>
              <span className={styles.time}>{formatTime(played)} / {formatTime(duration)}</span>
            </div>

            <div className={styles.group}>
              <button type="button" className={styles.iconBtn} onClick={() => seekBy(-SEEK_STEP)} aria-label="Lùi 10 giây" title="Lùi 10 giây (←)">
                <Back10Icon />
              </button>
              <button type="button" className={styles.iconBtn} onClick={() => seekBy(SEEK_STEP)} aria-label="Tới 10 giây" title="Tới 10 giây (→)">
                <Forward10Icon />
              </button>
              {nextHref && (
                <button type="button" className={styles.iconBtn} onClick={goNext} aria-label="Tập tiếp theo" title="Tập tiếp theo">
                  <NextIcon />
                </button>
              )}
              <div className={styles.settingsWrap}>
                <button type="button" className={styles.iconBtn} onClick={() => setSettingsOpen((o) => !o)} aria-label="Cài đặt" title="Tốc độ phát">
                  <GearIcon />
                </button>
                {settingsOpen && (
                  <div className={styles.settingsMenu}>
                    <p>Tốc độ</p>
                    {SPEEDS.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className={s === rate ? styles.activeSpeed : ''}
                        onClick={() => { setRate(s); setSettingsOpen(false); showToast(`${s}x`); }}
                      >
                        {s === 1 ? 'Bình thường' : `${s}x`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {pipSupported && (
                <button type="button" className={`${styles.iconBtn} ${styles.hideOnSmall}`} onClick={togglePip} aria-label="Hình trong hình" title="Hình trong hình">
                  <PipIcon />
                </button>
              )}
              <button type="button" className={styles.iconBtn} onClick={toggleFullscreen} aria-label="Toàn màn hình" title="Toàn màn hình (F)">
                {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
