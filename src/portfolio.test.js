import {act} from 'react'
import {deep, accents, groups, words} from './data'

const q=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const click=el=>act(()=>{el.click()})
beforeAll(()=>{
 global.IS_REACT_ACT_ENVIRONMENT=true
 document.body.innerHTML='<div id="root"></div>'
 window.matchMedia=()=>({matches:true})
 window.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 window.HTMLDialogElement.prototype.close=function(){this.open=false}
 act(()=>{require('./index')})
})
test('All translations and languages',()=>{
 for(const v of Object.values(words))expect(v.filter(Boolean)).toHaveLength(4)
 for(const [i,code] of ['uz','ru','en','tg'].entries()){
  click(q('#language'));click(all('#popup button')[i])
  expect(document.documentElement.lang).toBe(code)
  expect(q('#skills h2').textContent).toBe(words.skillTitle[i])
  expect(localStorage.lang).toBe(String(i))
 }
})
test('All palettes and mode switching',()=>{
 for(let i=0;i<8;i++){
  click(q('#colors'));click(all('.swatches button')[i])
  expect(document.body.style.getPropertyValue('--deep')).toBe(deep[i])
  expect(document.body.style.getPropertyValue('--accent')).toBe(accents[i])
 }
 click(q('#theme'));expect(document.body.classList.contains('light')).toBe(true)
})
test('Services and skills',()=>{
 expect(all('#services article')).toHaveLength(8)
 expect(all('.skill')).toHaveLength(6)
 all('.skill button').forEach(click)
 expect(all('.skill li')).toHaveLength(60)
 expect(groups[3][1]).toEqual(expect.arrayContaining(['Figma','Canva','Miro']))
 all('.skill button').forEach(click)
 expect(all('.skill li')).toHaveLength(36)
})
test('CRM project list and modal',()=>{
 expect(all('.projects button')).toHaveLength(10)
 click(all('#work .filters button')[1])
 click(q('.oson').closest('button'))
 expect(q('#work dialog[open] h3').textContent).toBe('Oson Savdo CRM')
 expect(q('#work dialog img').getAttribute('src')).toBe('oson-savdo.svg')
})
