import {longer} from "../out/extension.ts"
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,symlinkSync} from 'node:fs'
import {batch,prompts} from '../out/reader.ts'
const [dir,key]=process.argv.slice(2), target=dir+'/'+key
const arm=key[0], game=(Number(key.slice(1))>=151?longer:batch)(Number(key.slice(1)))
mkdirSync(target+'/out',{recursive:true})
for(const file of ['roles','reader'])copyFileSync('out/'+file+'.ts',target+'/out/'+file+'.ts')
symlinkSync('roles.ts',target+'/out/roles.js')
copyFileSync('readers/build/wiki.md',target+'/wiki.md')
copyFileSync('readers/read.mjs',target+'/read.mjs')
writeFileSync(target+'/input.json',JSON.stringify(game))
writeFileSync(target+'/arm',arm)
writeFileSync(target+'.prompt',readFileSync('readers/task.txt','utf8')+prompts(game.tasks)+'\n')
