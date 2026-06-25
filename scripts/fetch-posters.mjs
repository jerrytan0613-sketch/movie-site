import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '..', 'app', 'data')

const movies = JSON.parse(readFileSync(join(DATA_DIR, 'movies.json'), 'utf-8')).movies

const TMDB_KEY = process.env.TMDB_KEY || ''
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'

async function searchPoster(title, year) {
  if (!TMDB_KEY) return null
  const query = encodeURIComponent(title)
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_KEY}&query=${query}&year=${year}&language=zh-CN`
  try {
    const res = await fetch(url)
    const data = await res.json()
    if (data.results && data.results.length > 0) {
      const path = data.results[0].poster_path
      if (path) return `${IMAGE_BASE}${path}`
    }
  } catch {}
  return null
}

async function main() {
  const existing = JSON.parse(readFileSync(join(DATA_DIR, 'posters.json'), 'utf-8') || '{}')
  const posters = { ...existing }
  let found = 0

  for (let i = 0; i < movies.length; i++) {
    if (posters[i]) {
      found++
      continue
    }
    const m = movies[i]
    process.stdout.write(`[${i + 1}/${movies.length}] ${m.title}... `)
    const url = await searchPoster(m.title, m.year)
    if (url) {
      posters[i] = url
      found++
      process.stdout.write('✓\n')
    } else {
      process.stdout.write('✗\n')
    }
  }

  writeFileSync(join(DATA_DIR, 'posters.json'), JSON.stringify(posters, null, 2))
  console.log(`\nDone. Found ${found}/${movies.length} posters.`)
  if (!TMDB_KEY) {
    console.log('Tip: Set TMDB_KEY env var to search for real poster URLs.')
  }
}

main()
