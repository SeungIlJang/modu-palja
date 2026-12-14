// 볼 해 고르기. 12월부터는 다가오는 해(신년)를 먼저 보여 준다.
// 화면 전환은 양력 1월 1일 기준이고, 실제 계산 경계(사주는 입춘, 토정비결은 음력 설)는 계산 쪽이 따로 지킨다.
export const defaultFortuneYear = (now = new Date()) => now.getFullYear() + (now.getMonth() === 11 ? 1 : 0)

// 고를 수 있는 해: 올해와 내년.
export const fortuneYears = (now = new Date()) => [now.getFullYear(), now.getFullYear() + 1]

// 12월의 내년과 1월의 올해는 '신년'이라고 부른다.
export function yearName(year, now = new Date()) {
  const current = now.getFullYear(), month = now.getMonth() + 1
  if (year === current) return month === 1 ? '신년' : '올해'
  if (year === current + 1) return month === 12 ? '신년' : '내년'
  return `${year}년`
}

// 문장 속 '올해'를 보는 해에 맞춘다. 달력상 올해를 볼 때는 그대로 둔다.
export function sayYear(text, year, now = new Date()) {
  if (!text || year === now.getFullYear()) return text
  return text.replace(/올해(는)?/g, (_, topic) => `${year}년${topic ? '은' : ''}`)
}
