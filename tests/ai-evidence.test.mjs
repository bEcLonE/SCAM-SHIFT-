import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ai,custom} from './load-custom.mjs'
const fixture=JSON.parse(readFileSync(new URL('../samples/ai-flight-demo.case.json',import.meta.url),'utf8'))
const doc=fixture.documents[0],layout=doc.aiLayout
test('flight prompt includes all original atoms, schema, requirements and valid example',()=>{
  const prompt=ai.buildEvidencePrompt(doc)
  for(const text of Object.values(ai.evidenceAtoms(doc)))assert.ok(prompt.includes(text))
  assert.ok(prompt.includes(doc.data.designRequest));assert.ok(prompt.includes('JSON SCHEMA'))
  ai.validateEvidenceLayout(ai.exampleLayout(doc),doc)
  assert.deepEqual(ai.parseEvidenceLayout(JSON.stringify(layout),doc),layout)
})
test('reject missing evidence, broken refs, executable properties and low contrast',()=>{
  for(const mutation of [x=>x.root.children.pop(),x=>x.root.children[1].ref='missing',x=>x.root.html='<script>alert(1)</script>',x=>x.root.style.position='absolute',x=>x.root.style.background='url(https://example.com)',x=>{x.root.style.color=x.root.style.background}]){
    const altered=structuredClone(layout);mutation(altered);assert.throws(()=>ai.validateEvidenceLayout(altered,doc),/\$/)
  }
  assert.throws(()=>ai.parseEvidenceLayout('{',doc),/JSON không hợp lệ/)
  assert.throws(()=>ai.parseEvidenceLayout(' '.repeat(200001),doc),/200 KB/)
})
test('all component families validate using only source references',()=>{
  const value=ai.exampleLayout(doc)
  value.root.children.push({type:'row',children:[{type:'chat',ref:'body.001'},{type:'timeline',ref:'body.002'}]},{type:'table',rows:[['body.003','body.004']]},{type:'shape'},{type:'icon',icon:'clock'})
  ai.validateEvidenceLayout(value,doc)
})
test('nested and oversized trees are bounded',()=>{
  const value=ai.exampleLayout(doc);for(let i=0;i<10;i++)value.root={type:'column',children:[value.root]}
  assert.throws(()=>ai.validateEvidenceLayout(value,doc),/8 tầng/)
})
test('save, export, reimport preserves AI data and scoring/collection IDs',()=>{
  const c=custom.parseCase(fixture);assert.deepEqual(custom.validateCase(c),[])
  const stored=JSON.parse(JSON.stringify(c));const imported=custom.parseCase(stored)
  assert.deepEqual(JSON.parse(JSON.stringify(imported.documents[0])),doc)
  const submission={found:['E01','E02'],findings:[{status:'CONFIRMED',sources:['E01','E02'],reason:''}],verdict:'MATCH'}
  const score=custom.scoreCustom(imported,submission)
  assert.deepEqual([score.decision,score.verification,score.investigation],[20,50,30])
  assert.equal(custom.upsertCustomCase([c],imported).length,1)
  delete imported.documents[0].aiLayout
  assert.ok(custom.validateCase(imported).some(e=>e.step===2))
})
test('case import rejects corrupt AI layouts rather than silently discarding them',()=>{
  const c=structuredClone(fixture);c.documents[0].aiLayout.root.children[1].ref='unknown';assert.throws(()=>custom.parseCase(c),/ID dữ liệu/)
})
