import styles from "./list-film.module.css"
import MovieCard from "../movie-card/movie-card"

// Trang chủ: mỗi danh mục chỉ hiện 2 hàng (8 phim trên máy tính, 6 trên máy tính bảng, 4 trên điện thoại)
const MAX_ITEMS = 8

export default function ListFilm({ movies })
{
  const items = (movies?.data?.items ?? []).slice(0, MAX_ITEMS)
  return <div className={styles.movies}>
    {items.map((movie) => <MovieCard movie={movie} key={movie._id} />)}
  </div>
}
