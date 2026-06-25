import raw from './movies.json'
import posters from './posters.json'
import reviews from './reviews.json'

export const movies = raw.movies

function hashString(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash = hash & hash
  }
  return Math.abs(hash)
}

export function getMoviePoster(title, index) {
  if (posters[index]) return posters[index]

  const hue = hashString(title) % 360
  const sat = 35 + (hashString(title + 's') % 25)
  const lit = 18 + (hashString(title + 'l') % 12)
  const hue2 = (hue + 45 + (hashString(title + 'h') % 30)) % 360
  return `linear-gradient(135deg, hsl(${hue},${sat}%,${lit}%), hsl(${hue2},${sat + 10}%,${lit - 6}%))`
}

function enrich(m, i) {
  return { ...m, id: i, poster: getMoviePoster(m.title, i) }
}

export function getMovieById(id) {
  const index = parseInt(id, 10)
  if (isNaN(index) || index < 0 || index >= movies.length) return null
  return enrich(movies[index], index)
}

export function getAllGenres() {
  const set = new Set()
  movies.forEach(m => m.genre.forEach(g => set.add(g)))
  return Array.from(set).sort()
}

export function getMovieReviews(id) {
  const index = parseInt(id, 10)
  if (isNaN(index) || index < 0 || index >= movies.length) return []
  return reviews[index] || []
}

export function searchMovies(query) {
  if (!query || !query.trim()) return movies.map((m, i) => enrich(m, i))
  const q = query.trim().toLowerCase()
  return movies
    .map((m, i) => enrich(m, i))
    .filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.director.name.toLowerCase().includes(q) ||
      m.genre.some(g => g.toLowerCase().includes(q))
    )
}
