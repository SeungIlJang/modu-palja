// 한자와 한글 읽기를 글자마다 짝짓는다. 한자에만 읽기를 하나씩 붙이고, 문장부호와 띄어쓰기는 읽기 없이 둔다.
// 예: ('甲木參天，', '갑목참천') → [['甲','갑'],['木','목'],['參','참'],['天','천'],['，','']]
const isHanja = char => /\p{Script=Han}/u.test(char)

export function hanjaPairs(text, reading) {
  const sounds = [...reading].filter(char => /[가-힣]/.test(char))
  let next = 0
  return [...text].map(char => [char, isHanja(char) ? sounds[next++] ?? '' : ''])
}

// 한자 수와 읽기 글자 수가 같아야 위에 붙인 읽기가 밀리지 않는다.
export const pairsMatch = (text, reading) => [...text].filter(isHanja).length === [...reading].filter(char => /[가-힣]/.test(char)).length
