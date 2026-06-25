import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import https from 'https'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, '..', 'app', 'data')

const movies = JSON.parse(readFileSync(join(DATA_DIR, 'movies.json'), 'utf-8')).movies

function fetchHTML(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
      },
      timeout: 15000,
    }, (res) => {
      let data = ''
      res.on('data', c => data += c)
      res.on('end', () => resolve(data))
    }).on('error', reject).on('timeout', function() { this.destroy(); reject(new Error('timeout')) })
  })
}

async function fetchPoster(title, year) {
  const url = `https://movie.douban.com/subject_search?search_text=${encodeURIComponent(title)}&cat=1002`
  try {
    const html = await fetchHTML(url)
    const m = html.match(/window\.__DATA__\s*=\s*({.+?});/)
    if (!m) return null
    const data = JSON.parse(m[1])
    if (data.error_info && data.error_info.includes('频繁')) return 'RATE_LIMITED'
    const items = data?.items || []
    if (items.length === 0) return null
    const item = items.find(i => {
      const t = i.title || ''
      return t.includes(String(year)) && !t.includes('纪录') && !t.includes('访谈') && !t.includes('回顾') && !t.includes('幕后')
    }) || items[0]
    return item?.cover_url || null
  } catch (e) {
    if (e.message === 'timeout') return 'TIMEOUT'
    return null
  }
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)) }

async function main() {
  const existing = JSON.parse(readFileSync(join(DATA_DIR, 'posters.json'), 'utf-8') || '{}')
  const posters = {}
  Object.entries(existing).forEach(([k, v]) => { if (v && v.startsWith('http')) posters[k] = v })

  let found = Object.keys(posters).length
  let consecutiveErrors = 0

  for (let i = 0; i < movies.length; i++) {
    if (posters[i] && posters[i].startsWith('http')) continue

    const m = movies[i]
    process.stdout.write(`[${i + 1}/${movies.length}] ${m.title}... `)
    
    const url = await fetchPoster(m.title, m.year)
    
    if (url === 'RATE_LIMITED') {
      consecutiveErrors++
      const wait = Math.min(consecutiveErrors * 10, 120)
      process.stdout.write(`⚠ rate limited, waiting ${wait}s\n`)
      await delay(wait * 1000)
      i--
      continue
    }
    
    if (url === 'TIMEOUT') {
      process.stdout.write(`⏱ timeout, retrying\n`)
      i--
      continue
    }

    consecutiveErrors = 0

    if (url && url.startsWith('http')) {
      posters[i] = url
      found++
      process.stdout.write('✓\n')
    } else {
      process.stdout.write('✗\n')
    }

    await delay(5000 + Math.random() * 3000)
  }

  writeFileSync(join(DATA_DIR, 'posters.json'), JSON.stringify(posters, null, 2))
  console.log(`\nDone. Posters found: ${found}/${movies.length} (${Object.keys(posters).length} in file)`)
}

main()
