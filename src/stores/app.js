import { reactive, watch } from 'vue'
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
export const state = reactive({
  input: read('palja-input', { calendar:'solar', leap:false, year:'1988', month:'8', day:'18', hour:'', minute:'0', timeBranch:'unknown', gender:'female', nickname:'' }),
  people: read('palja-people', []), activeId: read('palja-active', null),
  settings: read('palja-settings', { size:'normal', theme:'light', reducedMotion:false, trueSolar:false, lateZi:false })
})
watch(() => state.input, v => localStorage.setItem('palja-input', JSON.stringify(v)), { deep:true })
watch(() => state.people, v => localStorage.setItem('palja-people', JSON.stringify(v)), { deep:true })
watch(() => state.activeId, v => localStorage.setItem('palja-active', JSON.stringify(v)))
watch(() => state.settings, v => { localStorage.setItem('palja-settings', JSON.stringify(v)); applySettings() }, { deep:true })
export function applySettings() { const root=document.documentElement; root.dataset.theme=state.settings.theme==='system' ? (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light') : state.settings.theme; root.dataset.size=state.settings.size; root.dataset.reduceMotion=state.settings.reducedMotion?'yes':'no' }
applySettings()
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.settings.theme === 'system') applySettings() })
export function savePerson() { const person={...state.input,id:crypto.randomUUID(),nickname:state.input.nickname.trim()||'이름 없는 사람'};state.people.push(person);state.activeId=person.id;return person }
export function selectPerson(id) { const person=state.people.find(p=>p.id===id);if(person){const {id:_,...input}=person;state.input=input;state.activeId=id} }
