import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '..', 'app', 'data')

const movies = JSON.parse(readFileSync(join(DATA_DIR, 'movies.json'), 'utf-8')).movies

const UA = 'MovieSite/1.0 (poster-fetcher)'
const COMMONS_BASE = 'https://commons.wikimedia.org/w/api.php'

async function fetchJSON(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  return res.json()
}

async function findPoster(title, year) {
  const queries = [
    `${title} ${year} film`,
    `${title} ${year} movie`,
    `${title} film`,
    title
  ]

  for (const q of queries) {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=3`
    const searchData = await fetchJSON(searchUrl)
    const pages = searchData?.query?.search
    if (!pages || pages.length === 0) continue

    for (const page of pages) {
      const pageTitle = page.title
      const imagesUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=images&format=json`
      const imagesData = await fetchJSON(imagesUrl)
      const imgPages = imagesData?.query?.pages
      if (!imgPages) continue

      const images = Object.values(imgPages)[0]?.images || []
      const posterFile = images.find(i =>
        /poster/i.test(i.title) || /cover/i.test(i.title) || /movie.?poster/i.test(i.title)
      ) || images.find(i => /\.(jpg|jpeg|png)$/i.test(i.title) && !/icon/i.test(i.title))

      if (!posterFile) continue

      const infoUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(posterFile.title)}&prop=imageinfo&iiprop=url&format=json`
      const infoData = await fetchJSON(infoUrl)
      const infoPages = infoData?.query?.pages
      const url = Object.values(infoPages || {})[0]?.imageinfo?.[0]?.url

      if (url) return url
    }
  }
  return null
}

async function main() {
  const existing = JSON.parse(readFileSync(join(DATA_DIR, 'posters.json'), 'utf-8') || '{}')
  const posters = { ...existing }
  let found = 0

  for (let i = 0; i < movies.length; i++) {
    if (posters[i]) { found++; continue }
    const m = movies[i]
    process.stdout.write(`[${i + 1}/${movies.length}] ${m.title}... `)
    const url = await findPoster(m.title, m.year)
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
}

main()
