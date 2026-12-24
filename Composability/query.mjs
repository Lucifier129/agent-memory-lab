import fs from 'node:fs'
export async function query(book,version,arm,args){
 if(!['B','C'].includes(book)||!['base','count','rank'].includes(version)||!['D','S'].includes(arm))throw Error('Usage: node query.mjs B|C base|count|rank D|S ...')
 const src=fs.readFileSync(new URL('books/'+book+'/source.txt',import.meta.url),'utf8')
 return (await import('./out/'+version+arm+'.mjs')).main(src,args)
}
if(process.argv[1]?.endsWith('/query.mjs')){
 const [b,v,a,...args]=process.argv.slice(2)
 console.log(await query(b,v,a,args))
}
