import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const raw = JSON.parse(readFileSync(join(root, 'app', 'data', 'movies.json'), 'utf-8'))
const movies = raw.movies

const usernames = [
  '电影爱好者', '银幕独行者', '胶片记忆', '午夜场常客', '光影随行',
  '豆瓣老用户', '影评人小C', '迷影青年', '第八艺术', '镜头背后',
  '故事猎人', '帧帧入心', '银幕拾光人', '映画之眼', '黑暗中的观众',
  '影迷阿杰', '文艺中年', '电影考古学家', '银幕旅人', '视听盛宴'
]

const sentiments = [
  '经典', '感动', '震撼', '深刻', '值得二刷',
  '年度最佳', '满分推荐', '意犹未尽', '后劲很大', '绝了'
]

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

function generateReview(movie, idx) {
  const { title, year, rating, genre, summary } = movie

  const reviews = []

  const templates = [
    [
      `${pick(sentiments)}之作。《${title}》${pick(['看完久久不能平复', '值得反复品味', '每一帧都是经典', '不愧是评分' + rating + '的神作', '这才叫电影'])}。`,
      pick(['导演的叙事功力令人折服', '演员的表现堪称教科书级别', '剧本的打磨令人惊叹', '配乐与画面完美融合', '故事本身就有千钧之力']),
      `${pick(['强烈推荐', '不看可惜', '五星满分', '列入人生片单', '值得收藏蓝光'])}。`
    ],
    [
      `二刷${title}，${pick(['依然泪流满面', '发现了更多细节', '比第一次更震撼', '经典果然经得起时间考验', '依旧被深深打动'])}。`,
      `${pick(['十年前看和十年后看完全是两部电影', '随着年龄增长理解更深刻了', '每次看都有新的感悟', '好电影就是常看常新', '时代的眼泪'])}。`
    ],
    [
      `${pick(['终于看了', '拖到现在才看', '被安利了很久'])}《${title}》(${year})，${pick(['相见恨晚', '没有早点看是我的损失', '果然名不虚传', '超出预期', '确实配得上这个评分'])}。`,
      `${pick(['剧情层层递进', '节奏控制得恰到好处', '每个角色都立体鲜活', '画面美到窒息', '台词字字珠玑'])}，${pick(['推荐给所有喜欢好故事的人', '值得花时间慢慢品味', '这部的确配得上经典二字', '看完只想给导演鼓掌'])}。`
    ]
  ]

  for (let i = 0; i < 3; i++) {
    const lines = templates[i] || templates[0]
    const content = typeof lines === 'string' ? lines : lines.join(' ')
    const ratingVal = Math.max(7, Math.min(10, Math.round(rating - 0.5 + Math.random() * 1.5)))

    reviews.push({
      id: idx * 3 + i + 1,
      user: pick(usernames),
      rating: ratingVal,
      date: `${2015 + Math.floor(Math.random() * 10)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      content
    })
  }

  return reviews
}

const result = {}
movies.forEach((m, i) => {
  result[i] = generateReview(m, i)
})

writeFileSync(join(root, 'app', 'data', 'reviews.json'), JSON.stringify(result, null, 2), 'utf-8')
console.log(`Generated reviews for ${movies.length} movies -> app/data/reviews.json`)
