import Link from 'next/link'
import { getMovieById, getMovieReviews } from '@/app/data/movies'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }) {
  const { id } = await params
  const movie = getMovieById(id)
  if (!movie) return { title: '未找到影片' }
  return {
    title: `${movie.title} - 经典电影院`,
    description: movie.summary,
  }
}

function PosterImage({ poster, title }) {
  if (poster.startsWith('http')) {
    return <img src={poster} alt={`${title} 海报`} loading="lazy" />
  }
  return (
    <div className="poster-fallback" style={{ background: poster }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="20" rx="2" />
        <circle cx="8.5" cy="8.5" r="2" />
        <path d="M21 15l-5-5L5 21" />
      </svg>
    </div>
  )
}

function StarRating({ rating }) {
  const stars = []
  for (let i = 0; i < 5; i++) {
    const fill = i < rating / 2 ? 'var(--accent)' : 'none'
    stars.push(
      <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={fill} stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    )
  }
  return <div className="review-stars">{stars}</div>
}

export default async function MovieDetailPage({ params }) {
  const { id } = await params
  const movie = getMovieById(id)
  if (!movie) notFound()

  const reviews = getMovieReviews(id)
  const { title, director, year, genre, rating, duration, region, summary, poster } = movie

  return (
    <div className="detail-page">
      <div className="detail-topbar">
        <Link href="/" className="detail-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          返回列表
        </Link>
      </div>

      <main className="detail-container">
        <div className="detail-layout">
          <div className="detail-poster-wrap">
            <PosterImage poster={poster} title={title} />
          </div>

          <div className="detail-info">
            <div className="detail-hero">
              <div className="detail-rating-badge">{rating}</div>
              <h1 className="detail-title">{title}</h1>
              <p className="detail-director">{director.name} · {director.region}</p>
            </div>

            <div className="detail-metabar">
              <div className="meta-item">
                <span className="meta-label">年份</span>
                <span className="meta-value">{year}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">片长</span>
                <span className="meta-value">{duration} 分钟</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">评分</span>
                <span className="meta-value meta-rating">{rating}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">地区</span>
                <span className="meta-value">{region.join(' / ')}</span>
              </div>
            </div>

            <div className="detail-genres">
              {genre.map(g => (
                <span key={g} className="genre-tag">{g}</span>
              ))}
            </div>

            <p className="detail-summary">{summary}</p>
          </div>
        </div>

        <section className="reviews-section">
          <div className="reviews-header">
            <div className="reviews-title-wrap">
              <h2 className="reviews-title">观众评论</h2>
              <span className="reviews-count">{reviews.length} 条</span>
            </div>
          </div>

          <div className="reviews-list">
            {reviews.map(r => (
              <div key={r.id} className="review-card">
                <div className="review-avatar">
                  {r.user.charAt(0)}
                </div>
                <div className="review-body">
                  <div className="review-top">
                    <span className="review-user">{r.user}</span>
                    <span className="review-date">{r.date}</span>
                  </div>
                  <StarRating rating={r.rating} />
                  <p className="review-text">{r.content}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
