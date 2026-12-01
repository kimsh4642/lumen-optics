import { useEffect, useState, type CSSProperties } from 'react'
import './App.css'

type Quote = {
  symbol: string
  name: string
  c: number
  d: number
  dp: number
  h: number
  l: number
  o: number
  pc: number
}

type Product = {
  name: string
  icon: string
  desc: string
  price: string
  detail: string
  features: string[]
  colors: [string, string]
}

const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY as string | undefined
const STOCKS = [
  { symbol: 'AAPL', name: 'Apple' },
  { symbol: 'MSFT', name: 'Microsoft' },
]

const products: Product[] = [
  {
    name: 'Lumen Ticker',
    icon: '📈',
    desc: '렌즈 위로 실시간 주가가 흐르는 AI 안경',
    price: '₩590,000',
    detail: '관심 종목을 등록하면 렌즈 가장자리에 실시간 시세가 전광판처럼 흘러갑니다. 출퇴근길에도 휴대폰을 꺼내지 않고 시장 흐름을 확인할 수 있어요.',
    features: ['관심 종목 최대 20개 등록', '상승은 초록, 하락은 빨강으로 표시', '장 시작·마감 알림'],
    colors: ['#22d3ee', '#3b82f6'],
  },
  {
    name: 'Lumen Brief',
    icon: '📰',
    desc: '기업 로고를 바라보면 AI가 뉴스를 요약',
    price: '₩490,000',
    detail: '간판이나 제품 로고를 바라보면 AI가 기업을 인식해 오늘의 주요 뉴스와 주가 변동을 3줄로 요약해 음성으로 알려줍니다.',
    features: ['로고·간판 자동 인식', '뉴스 3줄 요약 음성 안내', '관련 종목 시세 함께 표시'],
    colors: ['#f472b6', '#a855f7'],
  },
  {
    name: 'Lumen Alert',
    icon: '🔔',
    desc: '목표가에 도달하면 불빛으로 알려주는 안경',
    price: '₩390,000',
    detail: '설정한 목표가나 손절가에 도달하면 안경테의 LED 불빛과 미세한 진동으로 조용히 알려줍니다. 회의 중에도 놓치지 않아요.',
    features: ['목표가·손절가 설정', 'LED + 진동 알림', '스마트폰 앱 연동'],
    colors: ['#fbbf24', '#f97316'],
  },
  {
    name: 'Lumen Chart',
    icon: '📊',
    desc: '"애플 차트 보여줘" 한마디면 눈앞에 AR 차트',
    price: '₩690,000',
    detail: '음성으로 종목 이름을 말하면 눈앞 허공에 AR 차트가 펼쳐집니다. 손짓으로 기간을 바꾸고 확대할 수 있어요.',
    features: ['음성 명령 지원', '일·주·월 차트 전환', '손 제스처로 확대·축소'],
    colors: ['#34d399', '#14b8a6'],
  },
]

const colorVars = (p: Product) => ({ '--c1': p.colors[0], '--c2': p.colors[1] }) as CSSProperties

function App() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [error, setError] = useState('')
  const [showCollection, setShowCollection] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)

  useEffect(() => {
    if (!API_KEY) {
      setError('API 키가 없습니다. .env.local을 확인하세요.')
      return
    }
    Promise.all(
      STOCKS.map(async ({ symbol, name }) => {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        return {
          symbol,
          name,
          c: data.c ?? 0,
          d: data.d ?? 0,
          dp: data.dp ?? 0,
          h: data.h ?? 0,
          l: data.l ?? 0,
          o: data.o ?? 0,
          pc: data.pc ?? 0,
        }
      })
    )
      .then(setQuotes)
      .catch((e: Error) => setError(`시세를 불러오지 못했습니다 (${e.message})`))
  }, [])

  useEffect(() => {
    if (showCollection) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [showCollection])

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">AI SMART EYEWEAR FOR INVESTORS</p>
        <h1>LUMEN Optics</h1>
        <p className="tagline">시장을 보는 눈, AI 안경으로 완성하다</p>
        <button className="cta" onClick={() => setShowCollection((v) => !v)}>
          {showCollection ? '컬렉션 접기 ▲' : '👓 눌러서 AI 안경 종류 보기'}
        </button>
        {!showCollection && (
          <p className="hint">👆 버튼을 눌러 투자자를 위한 AI 안경 4종을 만나보세요!</p>
        )}
      </header>

      {showCollection && (
        <section id="products" className="collection fade-in">
          <h2>Signature Collection</h2>
          <p className="sub">카드를 눌러 상세 설명을 확인하세요</p>
          <div className="grid">
            {products.map((p) => (
              <article className="card" key={p.name} style={colorVars(p)} onClick={() => setSelected(p)}>
                <div className="icon">{p.icon}</div>
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <span className="price">{p.price}</span>
                <span className="more">자세히 보기 →</span>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <h2>Market Today</h2>
        <p className="note">※ 미국 장이 열리지 않은 시간에는 마지막 거래 가격이 표시됩니다</p>
        {error && <p className="error">{error}</p>}
        <div className="stocks">
          {quotes.map((q) => {
            const up = q.d >= 0
            const range = q.h - q.l
            const pos = range > 0 ? ((q.c - q.l) / range) * 100 : 50
            return (
              <div className={`stock ${up ? 'is-up' : 'is-down'}`} key={q.symbol}>
                <div className="stock-head">
                  <div>
                    <span className="symbol">{q.symbol}</span>
                    <span className="company">{q.name}</span>
                  </div>
                  <span className={`badge ${up ? 'up' : 'down'}`}>
                    {up ? '▲' : '▼'} {Math.abs(q.dp).toFixed(2)}%
                  </span>
                </div>
                <div className="now">${q.c.toFixed(2)}</div>
                <div className={`change ${up ? 'up' : 'down'}`}>
                  전일 대비 {up ? '+' : '-'}${Math.abs(q.d).toFixed(2)}
                </div>
                <div className="range">
                  <div className="range-labels">
                    <span>오늘 저가 ${q.l.toFixed(2)}</span>
                    <span>오늘 고가 ${q.h.toFixed(2)}</span>
                  </div>
                  <div className="range-bar">
                    <div className="range-dot" style={{ left: `${pos}%` }} />
                  </div>
                </div>
                <div className="stats">
                  <div><span>시가</span><b>${q.o.toFixed(2)}</b></div>
                  <div><span>고가</span><b>${q.h.toFixed(2)}</b></div>
                  <div><span>저가</span><b>${q.l.toFixed(2)}</b></div>
                  <div><span>전일 종가</span><b>${q.pc.toFixed(2)}</b></div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={colorVars(selected)} onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>✕</button>
            <div className="icon">{selected.icon}</div>
            <h3>{selected.name}</h3>
            <p className="modal-desc">{selected.detail}</p>
            <ul>
              {selected.features.map((f) => (
                <li key={f}>✔ {f}</li>
              ))}
            </ul>
            <span className="price">{selected.price}</span>
          </div>
        </div>
      )}

      <footer>© 2026 LUMEN Optics · 투자자를 위한 AI 안경 · 본 상품은 수업용 가상 상품입니다</footer>
    </div>
  )
}

export default App