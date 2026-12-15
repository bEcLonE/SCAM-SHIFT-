import {readFileSync} from 'node:fs'
import ts from '../node_modules/typescript/lib/typescript.js'
const compile=name=>ts.transpileModule(readFileSync(new URL('../'+name,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const url=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64')
const aiUrl=url(compile('src/evidence/ai-evidence.ts'))
export const ai=await import(aiUrl)
export const custom=await import(url(compile('src/studio/custom-cases.ts').replace(/(['"])\.\.\/evidence\/ai-evidence\1/g,JSON.stringify(aiUrl))))
