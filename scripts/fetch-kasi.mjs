// Saves KASI (한국천문연구원) lunar dates and solar term times as test fixtures, so that
// tests/calendar.test.js can check the app's tables against the official data.
// Usage: KASI_SERVICE_KEY=<data.go.kr 일반 인증키(Decoding)> node scripts/fetch-kasi.mjs [fromYear] [toYear]
// Default range 1900–2050. One call per month per API; a data.go.kr development key allows 10,000 a day.
// The key is read from the environment only and is never written anywhere.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'

const key = process.env.KASI_SERVICE_KEY
if (!key) {
  console.error('KASI_SERVICE_KEY 환경 변수에 data.go.kr 인증키를 넣어 주세요.')
  process.exit(1)
}
const [from = 1900, to = 2050] = process.argv.slice(2).map(Number)
const BASE = 'https://apis.data.go.kr/B090041/openapi/service'
const TERMS = '소한 대한 입춘 우수 경칩 춘분 청명 곡우 입하 소만 망종 하지 소서 대서 입추 처서 백로 추분 한로 상강 입동 소설 대설 동지'.split(' ')
const dir = new URL('../tests/fixtures/kasi/', import.meta.url)
mkdirSync(dir, { recursive: true })
const two = n => String(n).padStart(2, '0')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

async function items(path, params) {
  const query = new URLSearchParams({ ...params, ServiceKey: key, _type: 'json', numOfRows: '50' })
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(`${BASE}/${path}?${query}`)
      const body = await response.json()
      const list = body?.response?.body?.items?.item
      return list ? [].concat(list) : []
    } catch (error) {
      if (attempt >= 3) throw error
      await wait(1000 * attempt)
    }
  }
}

for (let year = from; year <= to; year++) {
  const lunarFile = new URL(`lunar-${year}.json`, dir), termFile = new URL(`terms-${year}.json`, dir)
  if (existsSync(lunarFile) && existsSync(termFile)) continue
  const lunar = [], terms = []
  for (let month = 1; month <= 12; month++) {
    for (const item of await items('LrsrCldInfoService/getLunCalInfo', { solYear: String(year), solMonth: two(month) })) {
      lunar.push({
        solar: `${item.solYear}-${two(item.solMonth)}-${two(item.solDay)}`,
        lunar: { year: Number(item.lunYear), month: Number(item.lunMonth), day: Number(item.lunDay), leap: item.lunLeapmonth === '윤' }
      })
    }
    for (const item of await items('SpcdeInfoService/get24DivisionsInfo', { solYear: String(year), solMonth: two(month) })) {
      const index = TERMS.indexOf(String(item.dateName).trim())
      const hm = String(item.kst ?? '').trim()
      if (index < 0 || !/^\d{4}$/.test(hm)) continue
      const date = String(item.locdate)
      // "2400" means midnight at the end of that date.
      const at = new Date(Date.parse(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}T00:00:00Z`) + (Number(hm.slice(0, 2)) * 60 + Number(hm.slice(2))) * 60000)
      terms.push({ year, index, time: `${at.toISOString().slice(0, 10)} ${at.toISOString().slice(11, 16)}` })
    }
  }
  writeFileSync(lunarFile, JSON.stringify(lunar) + '\n')
  writeFileSync(termFile, JSON.stringify(terms) + '\n')
  console.log(year, `lunar ${lunar.length} days, terms ${terms.length}`)
}
