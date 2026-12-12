import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from '../node_modules/typescript/lib/typescript.js'

import {custom} from './load-custom.mjs'
const {parseCase,validateCase,scoreCustom,upsertCustomCase}=custom
const fixture=JSON.parse(readFileSync(new URL('../samples/scholarship-demo.case.json',import.meta.url),'utf8'))

test('sample import and required document fields',()=>{
  const c=parseCase(fixture)
  assert.deepEqual(validateCase(c),[])
  const incomplete=structuredClone(c)
  incomplete.documents[0].data.sender=''
  assert.ok(validateCase(incomplete).some(e=>e.step===2))
})

test('scoring accepts either complete evidence set and rejects missing evidence',()=>{
  const c=parseCase(fixture)
  const submission=(found,sources)=>({found,findings:[{status:'REFUTED',sources,reason:''}],verdict:'DENY'})
  assert.equal(scoreCustom(c,submission(['E01','E02'],['E01','E02'])).total,100)
  assert.equal(scoreCustom(c,submission(['E01','E05'],['E01','E05'])).total,100)
  const missing=scoreCustom(c,submission([],[]))
  assert.equal(missing.decision,0)
  assert.ok(missing.verification<50 && missing.investigation<30)
  const irrelevant=scoreCustom(c,submission(['E03','E04'],['E03','E04']))
  assert.ok(irrelevant.total<100)
})

test('duplicate IDs and broken evidence references are rejected on import',()=>{
  const duplicate=structuredClone(fixture)
  duplicate.documents[1].id='E01'
  assert.throws(()=>parseCase(duplicate))
  const broken=structuredClone(fixture)
  broken.claims[0].sets=[['MISSING']]
  assert.throws(()=>parseCase(broken))
})

test('creator-defined decisions survive import and control the 20-point decision score',()=>{
  const custom=structuredClone(fixture)
  custom.decisionOptions=[{id:'PAUSE',text:'Tạm dừng và hỏi nhà trường'},{id:'SEND',text:'Chuyển tiền ngay'}]
  custom.correctDecisionId='PAUSE'
  const c=parseCase(custom)
  assert.deepEqual(validateCase(c),[])
  const base={found:['E01','E02'],findings:[{status:'REFUTED',sources:['E01','E02'],reason:''}]}
  assert.equal(scoreCustom(c,{...base,verdict:'PAUSE'}).total,100)
  assert.equal(scoreCustom(c,{...base,verdict:'SEND'}).decision,0)
  const invalid=structuredClone(custom)
  invalid.correctDecisionId='UNKNOWN'
  assert.throws(()=>parseCase(invalid))
})

test('saving an edit or replay replaces the case with the same ID',()=>{
  const original=parseCase(fixture)
  const other={...original,id:'another-case',title:'Màn khác'}
  const edited={...original,title:'Tên sau chỉnh sửa',version:original.version+1}
  const saved=upsertCustomCase([original,other],edited)
  assert.equal(saved.length,2)
  assert.equal(saved[0].title,'Tên sau chỉnh sửa')
  assert.equal(upsertCustomCase(saved,{...edited,latest:{version:edited.version,score:75,submission:{found:[],findings:[],verdict:''}}}).length,2)
  assert.equal(upsertCustomCase([original,original,other],edited).length,2)
  assert.equal(upsertCustomCase([other],original).length,2)
})
