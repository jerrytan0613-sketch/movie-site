import https from 'https'
import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '..', 'app', 'data')

const movies = JSON.parse(readFileSync(join(DATA_DIR, 'movies.json'), 'utf-8')).movies

// Chinese -> English title mapping for movies that failed Chinese search
const englishTitles = {
  '指环王2：双塔奇兵': 'The Lord of the Rings The Two Towers',
  '指环王1：护戒使者': 'The Lord of the Rings The Fellowship of the Ring',
  '教父2': 'The Godfather Part II',
  '天空之城': 'Castle in the Sky',
  '沉默的羔羊': 'The Silence of the Lambs',
  '拯救大兵瑞恩': 'Saving Private Ryan',
  '素媛': 'Hope',
  '死亡诗社': 'Dead Poets Society',
  '黑客帝国': 'The Matrix',
  '饮食男女': 'Eat Drink Man Woman',
  '疯狂动物城': 'Zootopia',
  '罗马假日': 'Roman Holiday',
  '哈尔的移动城堡': "Howl's Moving Castle",
  '我不是药神': 'Dying to Survive',
  '看不见的客人': 'The Invisible Guest',
  '猫鼠游戏': 'Catch Me If You Can',
  '心灵捕手': 'Good Will Hunting',
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 15000,
    }, (res) => {
      let d = ''
      res.on('data', c => d += c)
      res.on('end', () => resolve(d))
    }).on('error', reject).on('timeout', function() { this.destroy(); reject(new Error('timeout')) })
  })
}

function extractPosterUrl(html) {
  const idx = html.indexOf('poster-container">')
  if (idx === -1) return null
  const snippet = html.substring(idx, idx + 1200)
  const imgMatch = snippet.match(/<img[^>]+src="([^"?]+)/)
  if (!imgMatch) return null
  let url = imgMatch[1]
  if (url.startsWith('//')) url = 'https:' + url
  return url
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }

async function searchWithTitle(movieTitle) {
  const searchUrl = `https://www.goldposter.com/search-goldposter/?search=${encodeURIComponent(movieTitle)}&cat=movie`
  const html = await fetchText(searchUrl)
  return extractPosterUrl(html)
}

async function main() {
  const existing = JSON.parse(readFileSync(join(DATA_DIR, 'posters.json'), 'utf-8') || '{}')
  const posters = {}
  Object.entries(existing).forEach(([k, v]) => { if (v && v.startsWith('http')) posters[k] = v })

  let found = Object.keys(posters).length

  for (let i = 0; i < movies.length; i++) {
    if (posters[i] && posters[i].startsWith('http')) continue

    const m = movies[i]
    process.stdout.write(`[${i + 1}/${movies.length}] ${m.title}... `)

    try {
      let url = await searchWithTitle(m.title)

      // Fallback: try English title
      if (!url && englishTitles[m.title]) {
        process.stdout.write(`(trying EN: ${englishTitles[m.title]})... `)
        url = await searchWithTitle(englishTitles[m.title])
      }

      if (url) {
        posters[i] = url
        found++
        process.stdout.write('✓\n')
      } else {
        process.stdout.write('✗\n')
      }
    } catch (e) {
      process.stdout.write(`err:${e.message}\n`)
    }

    await delay(2000 + Math.random() * 1000)
  }

  writeFileSync(join(DATA_DIR, 'posters.json'), JSON.stringify(posters, null, 2))
  console.log(`\nDone. Posters: ${found}/${movies.length}`)
}

main()
