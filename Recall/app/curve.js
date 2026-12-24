import {display} from '../out/chart.mjs'
const el=s=>document.getElementById(s)
const lines=el('data').textContent.trim().split('\n')
const mode=el('mode'),k=el('k'),n=el('n')
function update(){
 el('chart').innerHTML=display(lines,mode.value,k.value,+n.value)
 el('note').textContent=mode.selectedOptions[0].dataset.note
}
function reset(){
 n.max=lines.filter(l=>l.startsWith(mode.value+'\t'+k.value+'\t')).length-1
 n.value=n.max
 update()
}
mode.onchange=reset
k.onchange=update
n.oninput=update
reset()
