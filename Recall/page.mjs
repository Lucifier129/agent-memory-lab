import {put,read,rules} from './io.mjs'
const archive=JSON.stringify({books:Object.fromEntries([...'ABC'].map(b=>[b,read('books/'+b+'.txt')])),rules:[1,2,3].map(rules)}).replaceAll('<','\\u003c')
put('dialogues.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>西游记 · 对白校勘台</title><style>${read('app/style.css')}</style>
<body><div id="head"></div><div class="bar" id="summary"></div><main><nav aria-label="引语配对" id="list"></nav><div class="paper" id="detail" aria-live="polite"></div></main>
<footer><span>按署名与引语位置配对，人物组按校勘口径合并。位置相邻不能证明实际应答关系。</span><span>底本　Project Gutenberg 23962</span></footer>
<details id="probe"><summary>自动寻找一个能区分三版的反例</summary><section id="example"></section></details>
<details id="rulebox"><summary>查看当前口径与版本更正</summary><section id="rule"></section></details>
<script type="application/json" id="archive">${archive}</script><script>${read('out/web.js')}</script></body></html>`)
