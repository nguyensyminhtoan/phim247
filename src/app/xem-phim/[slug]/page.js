import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import VideoPlayer from '../../../components/video-player/reactplayer'
import EpisodeList from '../../../components/episode-list/episode-list'
import styles from './page.module.css'
import NewMoviesCard from '@/components/movie-card/new-movies-card';

// Load FacebookComments component dynamically
const FacebookComments = dynamic(() => import('../../../components/FBcomments/fbcomment'), {
  ssr: false
});

async function fetchNewMovies()
{
  try
  {
    const fetchOptions = {
      headers: {
        'Cache-Control': 'no-store',
      },
      next: { revalidate: 3600 }
    };
    const request = await fetch('https://phimapi.com/danh-sach/phim-moi-cap-nhat?page=1', fetchOptions)
    const newMovies = await request.json()
    return newMovies
  } catch (error)
  {
    console.error('Fetch lỗi:', error.message);
    return []
  }
}
async function fetchMovie(movieName)
{
  try
  {
    const fetchOptions = {
      headers: {
        'Cache-Control': 'no-store',
      },
      next: { revalidate: 3600 }
    };
    const request = await fetch(`https://phimapi.com/phim/${movieName}`, fetchOptions)
    const movie = await request.json()
    return movie
  } catch (error)
  {
    console.error('Fetch lỗi:', error.message);
    return []
  }
}

export default async function Movie({ params, searchParams })
{
  const newMovies = await fetchNewMovies()
  const movie = await fetchMovie(params.slug)
  if (!movie || !movie.movie)
  {
    notFound()
  }
  if (!movie.episodes?.[0]?.server_data?.length)
  {
    movie.episodes = [{ server_data: [{ name: '', link_m3u8: '' }] }]
  }

  const description = movie.movie.content
  const totalEpisodes = movie.episodes[0].server_data.length;
  let tap = searchParams.tap
  let parsedTap = Math.floor(Number(tap))
  let movieUrl
  let tapPhim
  if (isNaN(parsedTap))
  {
    parsedTap = 1;
  }

  if (movie.movie.episode_total === '1')
  {


    parsedTap = 1
    movieUrl = movie.episodes[0].server_data[0].link_m3u8
    tapPhim = movie.episodes[0].server_data[0].name
  }
  else
  {

    if (parsedTap > totalEpisodes || parsedTap < 1)
    {
      tap = 1
      parsedTap = 1
      movieUrl = movie.episodes[0].server_data[0].link_m3u8
      tapPhim = movie.episodes[0].server_data[0].name
    } else
    {

      movieUrl = movie.episodes[0].server_data[parsedTap - 1].link_m3u8
      tapPhim = movie.episodes[0].server_data[parsedTap - 1].name
    }

  }
  const movieName = `Xem phim ${movie.movie.name} ${tapPhim} (${movie.movie.year})  - ${movie.movie.origin_name} ${tapPhim}(${movie.movie.year}) Vietsub fullHD`
  return <>

    <title>{movieName}</title>
    <meta name='description' content={description}></meta>
    <meta name="keywords" content={`xem phim ${movie.movie.name} ${tapPhim}, xem phim ${movie.movie.origin_name} ${tapPhim}`} />
    <link rel="canonical" href={`https://phim247.top/xem-phim/${params.slug}`} />
    <meta property="og:type" content="website" />
    <meta property="og:title" content={movieName} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={movie.movie.thumb_url} />
    <meta property="og:url" content={`https://phim247.top/xem-phim/${params.slug}`} />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={movieName} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={movie.movie.thumb_url} />
    <meta name="twitter:site" content="@phim247" />

    <meta name="revisit-after" content="1 days"></meta>
    <meta name="ROBOTS" content="index,follow"></meta>
    <meta name="googlebot" content="index,follow"></meta>
    <meta name="BingBOT" content="index,follow"></meta>
    <meta name="yahooBOT" content="index,follow"></meta>
    <meta name="slurp" content="index,follow"></meta>
    <meta name="msnbot" content="index,follow"></meta>
    <script type="application/ld+json">
      {JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        "name": movie.movie.name,
        "description": description,
        "thumbnailUrl": movie.movie.thumb_url,
        "contentUrl": movieUrl,
        "embedUrl": `https://phim247.top/xem-phim/${params.slug}`,
        "uploadDate": movie.movie.created?.time,
        "duration": "PT1H30M",
        "publisher": {
          "@type": "Organization",
          "name": "Phim247",
          "logo": {
            "@type": "ImageObject",
            "url": "https://phim247.top/phim247.vn.png"
          }
        },
        "interactionCount": "71354"
      })}
    </script>
    <main className={styles.main}>
      <div className={styles['container-player-episode']}>
        <div className={styles.playerWrapper}>
          <VideoPlayer movieUrl={movieUrl} shortcuts nextHref={parsedTap < totalEpisodes ? `/xem-phim/${params.slug}?tap=${parsedTap + 1}` : null} />
        </div>
        <EpisodeList totalEpisodes={totalEpisodes} parsedTap={parsedTap} slug={params.slug} movie={movie} />
      </div>

      <div className={styles.info}>
        <h2>{movie.movie.name}</h2>
        <div className={styles.detail}>
          <img src={movie.movie.poster_url} alt={movie.movie.name} loading="lazy"  ></img>
          <div className={styles.content}>

            <span>Thể loại:</span>{(movie.movie.category ?? []).map((category, index) =>
            {
              return <span key={index}>{category.name}</span>
            })}
            {movie.movie.tmdb?.vote_average ? <p>Điểm IMDB: <span className={styles.imdb}>{movie.movie.tmdb.vote_average}</span></p> : null}
            <p>Thời lượng: {movie.movie.time}</p>
            <p>Đạo diễn: {movie.movie.director}</p>
            <p>Diễn viên: {(movie.movie.actor ?? []).join(', ')}</p>
            <p>Quốc gia: {movie.movie.country?.[0]?.name}</p>
            <p>Năm: {movie.movie.year}</p>
            <p>{movie.movie.content}</p>
          </div>
        </div>
        {movie.movie.trailer_url ? <div id="trailer" className={styles.trailer}><VideoPlayer movieUrl={movie.movie.trailer_url}></VideoPlayer></div> : null}
      </div>
      <FacebookComments slug={params.slug} />
      <div className={styles['today']}>
        <h2>HÔM NAY XEM GÌ</h2>
        <div className={styles['new-movies']}>
          {newMovies && newMovies.items ? (
            newMovies.items.map((movie) => (
              <NewMoviesCard key={movie._id} movie={movie} />
            ))
          ) : (
            <p>Đang update</p>
          )}
        </div>
      </div>
    </main >
  </>

}