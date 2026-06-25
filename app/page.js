'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { searchMovies } from './data/movies'

export default function HomePage() {
  const [query, setQuery] = useState('')
  const results = useMemo(() => searchMovies(query), [query])

  return (
    <div className="container">
      <header className="hero">
        <h1 className="hero-title">经典电影院</h1>
        <p className="hero-subtitle">影史经典，一次看够</p>
      </header>

      <div className="search-wrapper">
        <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          className="search-input"
          type="text"
          placeholder="搜索片名、导演、类型……"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')}>
            ✕
          </button>
        )}
      </div>

      <div className="stats">
        {query
          ? `找到 ${results.length} 部影片`
          : `共 ${results.length} 部经典影片`}
      </div>

      {results.length > 0 ? (
        <div className="movie-grid">
          {results.map(movie => (
            <Link key={movie.id} href={`/movie/${movie.id}`} className="movie-card">
              <div className="movie-card-poster">
                {movie.poster.startsWith('http') ? (
                  <img src={movie.poster} alt={`${movie.title} 海报`} loading="lazy" />
                ) : (
                  <div className="poster-fallback" style={{ background: movie.poster }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="20" rx="2" />
                      <circle cx="8.5" cy="8.5" r="2" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                  </div>
                )}
                <span className="movie-card-rating">{movie.rating}</span>
              </div>
              <div className="movie-card-body">
                <h2 className="movie-title">{movie.title}</h2>
                <div className="movie-meta">
                  <span className="movie-year">{movie.year}</span>
                  <span className="movie-sep">·</span>
                  <span className="movie-genre">{movie.genre.join(' / ')}</span>
                </div>
                <div className="movie-director">{movie.director.name}</div>
              </div>
              <div className="movie-card-accent" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>未找到匹配的电影</p>
          <button className="empty-reset" onClick={() => setQuery('')}>清除搜索</button>
        </div>
      )}
    </div>
  )
}
