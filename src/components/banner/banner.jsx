'use client'
import imageUrl from '../../utils/image-url';
import { useState, useEffect, useRef } from 'react';
import styles from './banner.module.css'



export default function Banner({ movies })
{


  const [slideIndex, setSlideIndex] = useState(0);
  const touchStartX = useRef(null);

  const slides = movies?.data?.items ?? []
  const totalSlides = slides.length

  useEffect(() =>
  {
    if (totalSlides === 0) return;
    //Tự động chuyển slide sau mỗi 5 giây
    const interval = setInterval(() =>
    {
      setSlideIndex((index) => (index + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(interval);
  }, [slideIndex, totalSlides]);
  const nextSlide = () =>
  {
    if (totalSlides === 0) return;
    setSlideIndex((slideIndex + 1) % totalSlides);
  };

  const prevSlide = () =>
  {
    if (totalSlides === 0) return;
    setSlideIndex((slideIndex - 1 + totalSlides) % totalSlides);
  };
  const handleCardClick = (movie) =>
  {
    window.location.replace(`/xem-phim/${movie.slug}`);
  };
  // Vuốt trái phải trên điện thoại để đổi slide
  const onTouchStart = (e) =>
  {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) =>
  {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) nextSlide();
    else prevSlide();
  };
  return <div className={styles['banner-container']} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
    <div className={styles["banner-slides"]} style={{ transform: `translateX(${-slideIndex * 100}%)` }}>
      {slides.map((slide, index) =>
      {
        return <div key={index} className={styles["banner-slide"]} onClick={() => handleCardClick(slide)}>
          <img src={imageUrl(slide.thumb_url)} alt={slide.name} loading={index === 0 ? 'eager' : 'lazy'} />
          <div className={styles.caption}>
            <h3>{slide.name}</h3>
            <p>{[slide.origin_name, slide.year].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      }
      )}

    </div>

    {totalSlides > 1 && (
      <div className={styles.dots}>
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Slide ${index + 1}`}
            className={index === slideIndex ? styles.activeDot : ''}
            onClick={() => setSlideIndex(index)}
          />
        ))}
      </div>
    )}
    <button className={styles["prev-btn"]} onClick={prevSlide} aria-label="Slide trước"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.2 288 416 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-306.7 0L214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z" /></svg></button>
    <button className={styles["next-btn"]} onClick={nextSlide} aria-label="Slide sau"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path d="M438.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L338.8 224 32 224c-17.7 0-32 14.3-32 32s14.3 32 32 32l306.7 0L233.4 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z" /></svg></button>
  </div>
}