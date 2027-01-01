'use client'
import imageUrl from '../../../utils/image-url';

import styles from './page.module.css'
import { useEffect, useState } from 'react'
import Pagination from '../../../components/pagination/pagination'


export default function PhimTheLoai({ params })
{
  const [dataMovies, setDataMovies] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [title2, setTitle2] = useState('')

  // Lấy số trang từ đường dẫn (?page=3) để chia sẻ được link
  useEffect(() =>
  {
    const page = parseInt(new URLSearchParams(window.location.search).get('page'), 10)
    setCurrentPage(page > 0 ? page : 1)
  }, [])

  useEffect(() =>
  {
    if (currentPage === null) return
    async function fetchMovies(page)
    {
      const response = await fetch(`https://phimapi.com/v1/api/the-loai/${params.slug}?page=${page}`)
      if (!response.ok)
      {
        throw new Error('Fetch lỗi');
      }
      const data = await response.json()
      setDataMovies(data.data.items)
      setTotalPages(data.data.params.pagination.totalPages)
      setTitle(data.data.seoOnPage.titleHead)
      setDescription(data.data.seoOnPage.descriptionHead)
      setTitle2(data.data.titlePage)
    }
    fetchMovies(currentPage).catch((error) => console.error('Fetch lỗi:', error.message))
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
    , [currentPage])
  const goToPage = (page) =>
  {
    const url = new URL(window.location.href)
    if (page === 1) url.searchParams.delete('page')
    else url.searchParams.set('page', page)
    window.history.pushState(null, '', url)
    setCurrentPage(page)
  }
  // Nút quay lại của trình duyệt cũng đổi trang
  useEffect(() =>
  {
    const onPop = () =>
    {
      const page = parseInt(new URLSearchParams(window.location.search).get('page'), 10)
      setCurrentPage(page > 0 ? page : 1)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const handleCardClick = (slug) =>
  {
    window.location.replace(`/xem-phim/${slug}`);
  };

  return <>
    <title>{title}</title>
    <meta name='description' content={description}></meta>
    <meta name='keywords' content={`Phim ${params.slug}`}></meta>
    <link rel="canonical" href={`https://phim247.vn/the-loai/${params.slug}`} />
    <meta name="revisit-after" content="1 days"></meta>
    <meta name="ROBOTS" content="index,follow"></meta>
    <meta name="googlebot" content="index,follow"></meta>
    <meta name="BingBOT" content="index,follow"></meta>
    <meta name="yahooBOT" content="index,follow"></meta>
    <meta name="slurp" content="index,follow"></meta>
    <meta name="msnbot" content="index,follow"></meta>
    <main className={styles.phimle}>
      <h1 className={styles.heading}> Phim {title2} </h1>
      <Pagination currentPage={currentPage} totalPages={totalPages} onChange={goToPage} />
      <div className={styles.container}>
        {dataMovies && dataMovies.map((movie, index) =>
        {
          return <div className={styles.card} key={index} onClick={() => handleCardClick(movie.slug)}>
            <img src={imageUrl(movie.poster_url)} alt={movie.name} ></img>
            <h2 className={styles['vn-name']}>{movie.name}</h2>
            <h3 className={styles['origin-name']}>{`${movie['origin_name']} (${movie.year})`}</h3>
          </div>
        })}
        <Pagination currentPage={currentPage} totalPages={totalPages} onChange={goToPage} />
      </div>
    </main>
  </>
}