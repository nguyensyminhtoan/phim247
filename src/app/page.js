
import ListFilm from '../components/movie-type/list-film';
import styles from './page.module.css';
import Banner from '@/components/banner/banner';
import Sponsors from '@/components/sponsors/sponsors';
import NewMoviesCard from '../components/movie-card/new-movies-card';
import Link from 'next/link';



async function fetchAllMovies()
{
  try
  {
    const fetchOptions = {
      headers: {
        'Cache-Control': 'no-store',
      },
      next: { revalidate: 3600 }
    };

    const [newMovies, featureMovies, moviesSeries, moviesAnimation, tvShows] = await Promise.all([
      fetch('https://phimapi.com/danh-sach/phim-moi-cap-nhat', fetchOptions).then(res => res.json()),
      fetch('https://phimapi.com/v1/api/danh-sach/phim-le', fetchOptions).then(res => res.json()),
      fetch('https://phimapi.com/v1/api/danh-sach/phim-bo', fetchOptions).then(res => res.json()),
      fetch('https://phimapi.com/v1/api/danh-sach/hoat-hinh', fetchOptions).then(res => res.json()),
      fetch('https://phimapi.com/v1/api/danh-sach/tv-shows', fetchOptions).then(res => res.json()),
    ]);

    return { newMovies, featureMovies, moviesSeries, moviesAnimation, tvShows };
  } catch (error)
  {
    console.error('Fetch lỗi:', error.message);
    return {
      newMovies: [],
      featureMovies: [],
      moviesSeries: [],
      moviesAnimation: [],
      tvShows: [],
    };
  }
}



export default async function Home()
{
  const { newMovies, featureMovies, moviesSeries, moviesAnimation, tvShows } = await fetchAllMovies();

  return (<>
    <title>Xem Phim Online - Phim247.vn</title>
    <meta name='description' content="Xem phim online miễn phí, phim mới cập nhật, phim bom tấn và nhiều thể loại phim khác."></meta>
    <meta name="keywords" content="xem phim, phim online, phim mới, phim bom tấn,phim 247,phim chiếu rạp,xem phim full HD" />
    <main className={styles.main}>
      <Banner movies={featureMovies} />
      <Sponsors />
      <section>
        <div className={styles.sectionHead}>
          <h2>Phim Mới Cập Nhật</h2>
          <Link href="/phim-moi-cap-nhat" className={styles.more}>Xem thêm →</Link>
        </div>
        <div className={styles['new-movies']}>
          {newMovies?.items ? (
            newMovies.items.map((movie) => <NewMoviesCard key={movie._id} movie={movie} />)
          ) : (
            <p>Đang update</p>
          )}
        </div>
      </section>
      <section>
        <div className={styles.sectionHead}>
          <h2>Phim Lẻ</h2>
          <Link href="/phim-le" className={styles.more}>Xem thêm →</Link>
        </div>
        <ListFilm movies={featureMovies} />
      </section>
      <section>
        <div className={styles.sectionHead}>
          <h2>Phim Bộ</h2>
          <Link href="/phim-bo" className={styles.more}>Xem thêm →</Link>
        </div>
        <ListFilm movies={moviesSeries} />
      </section>
      <section>
        <div className={styles.sectionHead}>
          <h2>Phim Hoạt Hình</h2>
          <Link href="/phim-hoat-hinh" className={styles.more}>Xem thêm →</Link>
        </div>
        <ListFilm movies={moviesAnimation} />
      </section>
      <section>
        <div className={styles.sectionHead}>
          <h2>TV Shows</h2>
          <Link href="/tv-shows" className={styles.more}>Xem thêm →</Link>
        </div>
        <ListFilm movies={tvShows} />
      </section>
    </main>
  </>
  );
}
