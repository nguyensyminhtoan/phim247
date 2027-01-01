'use client'
import styles from './episode-list.module.css'
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
export default function EpisodeList({ totalEpisodes, parsedTap, slug, movie })
{

  const router = useRouter();

  const [inputEpisode, setInputEpisode] = useState(parsedTap);
  useEffect(() =>
  {
    setInputEpisode(parsedTap);
  }, [parsedTap]);
  // Hàm cuộn đến trailer
  const scrollToTrailer = () =>
  {
    const trailerElement = document.querySelector('#trailer');
    if (trailerElement)
    {
      const trailerPosition = trailerElement.getBoundingClientRect().top + window.scrollY;
      const offset = -100; // Điều chỉnh vị trí cuộn lên cao hơn một chút
      const targetPosition = trailerPosition + offset;
      const currentPosition = window.scrollY;
      const distance = targetPosition - currentPosition;
      const duration = 500; // Tổng thời gian cuộn (2 giây)
      const steps = 100; // Số bước cuộn
      const stepTime = duration / steps; // Thời gian cho mỗi bước
      let currentStep = 0;

      const scrollInterval = setInterval(() =>
      {
        currentStep++;
        const newPosition = currentPosition + (distance * (currentStep / steps));
        window.scrollTo(0, newPosition);

        if (currentStep >= steps)
        {
          clearInterval(scrollInterval);
        }
      }, stepTime);
    }
  };
  const handleSvgClick = () =>
  {

    const episode = !inputEpisode || inputEpisode < 1 || inputEpisode > totalEpisodes ? 1 : inputEpisode;
    router.push(`/xem-phim/${slug}?tap=${episode}`);

  };
  const handleEpisodeClick = (episode) =>
  {
    setInputEpisode(episode)
    router.push(`/xem-phim/${slug}?tap=${episode}`);
  };
  return <div className={styles['episode-list']}>
    <h4>Danh sách tập</h4>
    <div className={styles['choose-episode']}>
      <p>Tổng số tập: {totalEpisodes}</p>
      <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
        <p>Tập</p>
        <input
          type='number'
          value={Number.isNaN(inputEpisode) ? '' : inputEpisode}
          min='1'
          max={totalEpisodes}
          onChange={(e) => setInputEpisode(parseInt(e.target.value, 10))}
        ></input>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" onClick={handleSvgClick}><path d="M73 39c-14.8-9.1-33.4-9.4-48.5-.9S0 62.6 0 80V432c0 17.4 9.4 33.4 24.5 41.9s33.7 8.1 48.5-.9L361 297c14.3-8.7 23-24.2 23-41s-8.7-32.2-23-41L73 39z" /></svg>
      </div>
    </div>
    <div className={styles.episodes}>
      {movie?.movie?.trailer_url ? <button onClick={scrollToTrailer}>Xem Trailer</button> : null}
      {movie?.episodes?.[0]?.server_data?.map((episode, index) => (
        <span
          key={index}
          onClick={() => handleEpisodeClick(index + 1)}
          className={index + 1 === parsedTap ? styles.currentEpisode : ''}
        >
          {episode.name}
        </span>
      ))}
    </div>
  </div>
}