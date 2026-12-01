import { useEffect, useState } from 'react'
import './App.css'

type Quote = { symbol: string; c: number; d: number; dp: number }

const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY as string | undefined
const SYMBOLS = ['AAPL', 'MSFT']

const products = [
  { name: 'Lumen Vision', desc: '실시간 번역 자막이 렌즈에 떠오르는 AI 안경', price: '₩590,000' },
  { name: 'Lumen Lite', desc: '음성 비서가 내장된 가벼운 데일리 스마트 글라스', price: '₩390,000' },
  { name: 'Lumen Sun', desc: '빛에 따라 자동 조절되는 렌즈 + AR 길 안내 선글라스', price: '₩450,000' },
  { name: 'Lumen Fit', desc: 'AI 얼굴형 분석으로 나에게 꼭 맞춘 맞춤 프레임', price: '₩290,000' },
]

function App() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!API_KEY) {
      setError('API 키가 없습니다. .env.local을 확인하세요.')
      return
    }
    Promise.all(
      SYMBOLS.map(async (symbol) => {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        return { symbol, c: data.c ?? 0, d: data.d ?? 0, dp: data.dp ?? 0 }
      })
    )
      .then(setQuotes)
      .catch((e: Error) => setError(`시세를 불러오지 못했습니다 (${e.message})`))
  }, [])

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">AI SMART EYEWEAR</p>
        <h1>LUMEN Optics</h1>
        <p className="tagline">보는 순간, AI가 함께 봅니다</p>
        <a className="cta" href="#products">컬렉션 보기</a>
      </header>

      <section id="products" className="section">
        <h2>Signature Collection</h2>
        <div className="grid">
          {products.map((p) => (
            <article className="card" key={p.name}>
              <div className="icon">👓</div>
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
              <span className="price">{p.price}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Market Today</h2>
        {error && <p className="error">{error}</p>}
        <div className="stocks">
          {quotes.map((q) => {
            const up = q.d >= 0
            return (
              <div className="stock" key={q.symbol}>
                <span className="symbol">{q.symbol}</span>
                <span className="now">${q.c.toFixed(2)}</span>
                <span className={up ? 'up' : 'down'}>
                  {up ? '▲' : '▼'} {Math.abs(q.d).toFixed(2)} ({q.dp.toFixed(2)}%)
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <footer>© 2026 LUMEN Optics · 대전광역시 · AI가 고르는 나만의 안경</footer>
    </div>
  )
}

export default App