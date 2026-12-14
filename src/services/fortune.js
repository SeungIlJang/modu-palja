import sajuMock from '../mock/saju.json'
import tojeongMock from '../mock/tojeong.json'
const clone = value => structuredClone(value)
export async function getSaju(input) {
  if (input.mockCase === 'error') throw new Error('임시 결과를 불러오지 못했습니다.')
  const result=clone(sajuMock.base)
  const key=input.mockCase || (input.timeBranch==='unknown'?'unknown':input.calendar==='lunar'&&input.leap?'leap':'base')
  Object.assign(result, clone(sajuMock.variants[key]||{}))
  if(input.timeBranch==='unknown') result.pillars[0]={label:'시주',stem:null,branch:null}
  result.nickname=input.nickname?.trim()||'나'
  result.mock=true
  return result
}
export async function getTojeong(input,year) { return {...clone(tojeongMock),year:Number(year),nickname:input.nickname?.trim()||'나',mock:true} }
// TODO: 실제 만세력/토정비결 어댑터는 이 두 함수의 구현만 교체하세요.
