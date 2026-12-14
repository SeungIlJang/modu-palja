// 잠긴 풀이 카드가 말하는 것. 실제로 열리는 풀이만 세고 이름 붙인다(없는 풀이를 미끼로 쓰지 않는다).
// 모두의 인성측정의 wealthTeaser.js와 같은 원칙.

// sections: [{ label, count }] — 열면 실제로 보이는 묶음과 그 안의 풀이 수.
export function teaser(sections) {
  const shown = sections.filter(section => section.count > 0)
  return { rows: shown.map(({ label, count }) => ({ label, count })), total: shown.reduce((sum, section) => sum + section.count, 0) }
}

// 버튼은 하는 일과 보상을 그대로 말한다(보상형 광고 정책). "광고를 눌러 달라"는 말은 쓰지 않는다.
export function openLabel({ total, hasAds, unlocked }) {
  if (unlocked) return '풀이 다시 펼치기'
  return hasAds ? `광고 보고 풀이 ${total}가지 열기` : `풀이 ${total}가지 열기`
}
