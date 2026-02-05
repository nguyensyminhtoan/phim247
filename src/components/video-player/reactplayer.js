'use client';
import React from 'react';
import { useState, useEffect, useMemo } from 'react';
import ReactPlayer from 'react-player';
const VideoPlayer = ({ movieUrl }) =>
{
  const [url, setUrl] = useState(movieUrl);

  const [playerHeight, setPlayerHeight] = useState('420px')
  useEffect(() =>
  {
    const updateHeight = () =>
    {
      if (window.innerWidth <= 430)
      {
        setPlayerHeight('220px');
      } else if (window.innerWidth <= 768)
      {
        setPlayerHeight('350px')
      }
      else if (window.innerWidth <= 1200)
      {
        setPlayerHeight('420px')
      }
    };

    window.addEventListener('resize', updateHeight);
    updateHeight(); // Cập nhật chiều cao khi component mount
    return () => window.removeEventListener('resize', updateHeight);
  }, [])
  const memoizedMovieUrl = useMemo(() => movieUrl, [movieUrl]);
  useEffect(() =>
  {
    setUrl(memoizedMovieUrl);
  }, [memoizedMovieUrl]);
  return (
    <ReactPlayer
      key={memoizedMovieUrl}
      url={url}
      controls={true}
      width="100%"
      height={playerHeight}
      playsinline={true}
    />
  );
};

export default VideoPlayer;