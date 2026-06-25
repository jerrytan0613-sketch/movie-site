import https from 'https'

const searchTerm = process.argv[2] || '肖申克的救赎'
const url = `https://www.goldposter.com/?s=${encodeURIComponent(searchTerm)}&post_type=post&cat=0`

https.get(url, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  timeout: 10000,
}, (res) => {
  let d = ''
  res.on('data', c => d += c)
  res.on('end', () => {
    const linkRegex = /<a[^>]*href="([^"]+)"[^>]*>/gi
    let match
    const links = []
    while ((match = linkRegex.exec(d)) !== null) {
      links.push(match[1])
    }
    const movieLinks = links.filter(l => l.includes('/zh/movie/'))
    console.log('Search:', searchTerm)
    console.log('Found movie links:', movieLinks.length)
    movieLinks.forEach(l => console.log(' ', l))
    if (movieLinks.length === 0) {
      console.log('Page length:', d.length)
    }
  })
}).on('error', e => console.log('Error:', e.message))
