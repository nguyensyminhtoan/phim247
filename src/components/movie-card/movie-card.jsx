'use client'
import imageUrl from '../../utils/image-url';

import { useState, useEffect, useRef } from "react";
import styles from "./movie-card.module.css"

export default function MovieCard({ movie })
{
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const cardRef = useRef(null);
  const backgroundImage = `linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.3)), url(${imageUrl(movie.thumb_url)})`;
  const overlayColor = isHovered
    ? "linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(95, 250, 242, 0.3))"
    : "linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 1))"

  const handleCardClick = () =>
  {
    window.location.href = `/xem-phim/${movie.slug}`;
  };

  // Tạo hàm để theo dõi khi phần tử xuất hiện trong khung nhìn
  useEffect(() =>
  {
    const observer = new IntersectionObserver(
      ([entry]) =>
      {
        if (entry.isIntersecting)
        {
          setIsInView(true); // Cập nhật state khi phần tử trong khung nhìn
        }
      },
      { threshold: 0.1 } // Kích hoạt khi 10% phần tử xuất hiện trong viewport
    );

    if (cardRef.current)
    {
      observer.observe(cardRef.current);
    }

    return () =>
    {
      if (cardRef.current)
      {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);
  return <div
    ref={cardRef}
    className={styles.card}
    style={{
      backgroundImage: isInView
        ? `linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.3)), url(${imageUrl(movie.thumb_url)})`
        : "none", // Chỉ thêm backgroundImage khi phần tử vào khung nhìn
    }}
    onMouseEnter={() => setIsHovered(true)}
    onMouseLeave={() => setIsHovered(false)}
    onClick={handleCardClick}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: "100%",
        height: "50%",
        background: overlayColor,
        transition: "background 0.3s ease",
      }}
    ></div>
    <p>{movie.year}</p>
    <p>{movie.name}</p>
  </div>

}