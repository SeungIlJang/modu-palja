// 공유용 이미지(1080×1350). 칭호, 일간, 오행 막대, 한 해 줄만 그린다. 생년월일과 여덟 글자는 넣지 않는다.
// 모두의 인성측정 shareCard.js의 그리기 방식(캔버스, 둥근 상자, 파일 만들기)을 가져와 이 앱 모양으로 바꿨다.
const SERIF = "'Noto Serif KR','Apple SD Gothic Neo','Malgun Gothic',serif"
const SANS = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif"
const COLORS = { paper: '#F6F0E4', ink: '#242821', muted: '#60675B', accent: '#A43D32', track: '#E6DAC4' }
const ELEMENT_COLORS = { wood: '#4F7A4A', fire: '#B5462F', earth: '#A07A3B', metal: '#7B7F86', water: '#2F5E85' }

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath()
  context.moveTo(x + radius, y)
  context.arcTo(x + width, y, x + width, y + height, radius)
  context.arcTo(x + width, y + height, x, y + height, radius)
  context.arcTo(x, y + height, x, y, radius)
  context.arcTo(x, y, x + width, y, radius)
  context.closePath()
}

// card: { title, stem: { hanja, reading }, image, elements: [{ label, count }], total, yearLine, siteLabel }
export function drawShareCard(card) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const c = canvas.getContext('2d')
  c.fillStyle = COLORS.paper
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.strokeStyle = COLORS.accent
  c.lineWidth = 6
  roundedRect(c, 40, 40, 1000, 1270, 36)
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  c.fillStyle = COLORS.muted
  c.font = `700 40px ${SANS}`
  c.fillText('모두의 팔자 · 아이고내팔자야', 540, 120)

  c.fillStyle = COLORS.accent
  c.font = `800 220px ${SERIF}`
  c.fillText(card.stem.hanja, 540, 330)
  c.fillStyle = COLORS.muted
  c.font = `600 40px ${SANS}`
  c.fillText(`일간 ${card.stem.reading} · ${card.image}`, 540, 480)

  c.fillStyle = COLORS.ink
  c.font = `800 76px ${SERIF}`
  c.fillText(card.title, 540, 590)

  card.elements.forEach((item, i) => {
    const y = 700 + i * 82
    c.textAlign = 'left'
    c.fillStyle = COLORS.ink
    c.font = `700 40px ${SANS}`
    c.fillText(item.label, 150, y)
    roundedRect(c, 320, y - 18, 560, 36, 18)
    c.fillStyle = COLORS.track
    c.fill()
    if (item.count) {
      roundedRect(c, 320, y - 18, Math.max(36, 560 * item.count / card.total), 36, 18)
      c.fillStyle = ELEMENT_COLORS[item.key]
      c.fill()
    }
    c.textAlign = 'right'
    c.fillStyle = COLORS.ink
    c.fillText(String(item.count), 940, y)
  })

  c.textAlign = 'center'
  c.fillStyle = COLORS.ink
  c.font = `600 42px ${SANS}`
  c.fillText(card.yearLine, 540, 1150)
  c.fillStyle = COLORS.muted
  c.font = `500 30px ${SANS}`
  c.fillText('재미로 보는 운세예요 · ' + card.siteLabel, 540, 1250)
  return canvas
}

export async function shareCardFile(card) {
  if (document.fonts?.ready) await document.fonts.ready
  const blob = await new Promise(resolve => drawShareCard(card).toBlob(resolve, 'image/png'))
  return new File([blob], 'palja-result.png', { type: 'image/png' })
}

// 폭을 넘으면 말줄임.
function fitText(context, text, maxWidth) {
  if (context.measureText(text).width <= maxWidth) return text
  let cut = text
  while (cut.length > 1 && context.measureText(cut + '…').width > maxWidth) cut = cut.slice(0, -1)
  return cut + '…'
}

// 띄어쓰기 단위로 줄을 나눈다.
function wrapLines(context, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && context.measureText(next).width > maxWidth) { lines.push(line); line = word } else line = next
  }
  if (line) lines.push(line)
  return lines
}

// 궁합 공유 이미지. 두 사람의 별명과 일간, 관계, 단계, 한 줄 요약만 그린다. 생년월일과 여덟 글자는 넣지 않는다.
// card: { people: [{ name, hanja, label }], relation, levelName, level, summary, siteLabel }
export function drawCompatCard(card) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const c = canvas.getContext('2d')
  c.fillStyle = COLORS.paper
  c.fillRect(0, 0, canvas.width, canvas.height)
  c.strokeStyle = COLORS.accent
  c.lineWidth = 6
  roundedRect(c, 40, 40, 1000, 1270, 36)
  c.stroke()
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  c.fillStyle = COLORS.muted
  c.font = `700 40px ${SANS}`
  c.fillText('모두의 팔자 · 두 사람의 궁합', 540, 120)

  card.people.forEach((person, i) => {
    const x = i ? 790 : 290
    c.fillStyle = COLORS.accent
    c.font = `800 190px ${SERIF}`
    c.fillText(person.hanja, x, 320)
    c.fillStyle = COLORS.muted
    c.font = `600 38px ${SANS}`
    c.fillText(person.label, x, 455)
    c.fillStyle = COLORS.ink
    c.font = `800 50px ${SANS}`
    c.fillText(fitText(c, person.name, 400), x, 530)
  })
  c.fillStyle = COLORS.track
  c.font = `800 90px ${SERIF}`
  c.fillText('·', 540, 320)

  c.fillStyle = COLORS.accent
  c.font = `700 44px ${SANS}`
  c.fillText(`${card.relation} 궁합`, 540, 650)
  c.fillStyle = COLORS.ink
  c.font = `800 84px ${SERIF}`
  c.fillText(card.levelName, 540, 750)

  for (let n = 0; n < 5; n++) {
    roundedRect(c, 240 + n * 124, 830, 108, 24, 12)
    c.fillStyle = n < card.level ? COLORS.accent : COLORS.track
    c.fill()
  }

  c.fillStyle = COLORS.ink
  c.font = `500 42px ${SANS}`
  wrapLines(c, card.summary, 860).slice(0, 4).forEach((line, i) => c.fillText(line, 540, 960 + i * 66))

  c.fillStyle = COLORS.muted
  c.font = `500 30px ${SANS}`
  c.fillText('재미로 보는 궁합이에요 · ' + card.siteLabel, 540, 1250)
  return canvas
}

export async function compatCardFile(card) {
  if (document.fonts?.ready) await document.fonts.ready
  const blob = await new Promise(resolve => drawCompatCard(card).toBlob(resolve, 'image/png'))
  return new File([blob], 'palja-compat.png', { type: 'image/png' })
}
