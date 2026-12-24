import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {asyncBufferFromFile,parquetReadObjects} from 'hyparquet'
const file='Conflict_Resolution.parquet'
if(createHash('sha256').update(fs.readFileSync(file)).digest('hex')!=='24d5c3f09ce0ce15625cb9f8a98f44f0d864ca6c94d7b4ad04eb697ca3a5ff45')throw Error('dataset')
export const data=await parquetReadObjects({file:await asyncBufferFromFile(file)})
