import './globals.css'

export const metadata = {
  title: '经典电影院',
  description: '浏览影史经典电影',
}

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
