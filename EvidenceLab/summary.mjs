import {summaries,paired} from './out/stats.ts'
import {read} from './io.mjs'
import fs from 'node:fs'
fs.writeFileSync('results/summary.tsv',summaries(read('results/sessions.tsv')))
fs.writeFileSync('results/paired.tsv',paired(read('results/sessions.tsv')))
