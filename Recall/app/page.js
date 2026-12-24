import {controls,header,view,example} from '../out/app/view.mjs'
import {prepare} from '../out/app/service.mjs'
const el=id=>document.getElementById(id)
const {books,rules}=JSON.parse(el('archive').textContent)
el('head').innerHTML=header()+controls()
const docs=Object.fromEntries(Object.entries(books).map(([b,raw])=>[b,prepare(raw)]))
let state,tab='all'
function render(target='',focus=false){
 const book=el('book').value,version=+el('edition').value
 state=view(books[book],docs[book],book,version,el('starter').value,el('reply').value,el('gap').value,tab,target)
 const pos=target?el('list').scrollTop:0,scroll=target?el('list').scrollLeft:0
 el('list').innerHTML=state.list
 el('list').scrollTop=pos
 el('list').scrollLeft=scroll
 el('summary').innerHTML=state.summary
 el('detail').innerHTML=state.detail
 el('detail').scrollTop=0
 el('rule').textContent=rules[version-1]
 if(focus)el('list').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
}
el('head').onchange=()=>{tab='all';render()}
el('summary').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;render();el('summary').querySelector('[aria-pressed=true]').focus({preventScroll:true})}}
el('list').onclick=e=>{const p=e.target.closest('[data-pair]');if(p)render(p.dataset.pair,true)}
el('download').onclick=()=>{
 const u=URL.createObjectURL(new Blob(['\uFEFF',state.exportText],{type:'text/tab-separated-values;charset=utf-8'}))
 const a=document.createElement('a');a.href=u;a.download='西游记-'+el('book').value+'-v'+el('edition').value+'-'+tab+'.tsv';a.click()
 setTimeout(()=>URL.revokeObjectURL(u),2000)
}
render()
function showProbe(){
 const b=el('book').value
 if(el('probe').open)el('example').innerHTML=example(books[b],docs[b])
}
el('probe').ontoggle=showProbe
el('book').onchange=showProbe
