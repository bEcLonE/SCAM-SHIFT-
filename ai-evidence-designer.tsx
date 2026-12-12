import { useMemo, useRef, useState } from 'react'
import type { CustomDocument } from './custom-cases'
import { buildEvidencePrompt, parseEvidenceLayout } from './ai-evidence'
import type { EvidenceLayout } from './ai-evidence'
import { DynamicEvidence } from './ai-evidence-renderer'

async function copyText(text:string){
  if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(text);return}catch{/* Local file / permission fallback. */}}
  const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();if(!ok)throw Error('Trình duyệt chưa cho phép sao chép. Hãy chọn và sao chép nội dung bằng Ctrl+C.')
}
export function AiEvidenceDesigner({doc,onChange,onSave}:{doc:CustomDocument;onChange:(doc:CustomDocument)=>void;onSave:(layout:EvidenceLayout)=>void}){
  const fileInput=useRef<HTMLInputElement>(null),[notice,setNotice]=useState(''),[fileError,setFileError]=useState(''),[dragging,setDragging]=useState(false),[promptVisible,setPromptVisible]=useState(false)
  const jsonText=doc.aiJson??(doc.aiLayout?JSON.stringify(doc.aiLayout,null,2):'')
  const result=useMemo(()=>{if(!jsonText.trim())return {layout:undefined,error:''};try{return {layout:parseEvidenceLayout(jsonText,doc),error:''}}catch(e){return {layout:undefined,error:e instanceof Error?e.message:'Không thể đọc JSON.'}}},[jsonText,doc.title,doc.data])
  function change(key:string,value:string){setNotice('');onChange({...doc,...(key==='title'?{title:value}:{data:{...doc.data,[key]:value}}),aiJson:jsonText,aiLayout:undefined})}
  function json(value:string){setFileError('');setNotice('');onChange({...doc,aiJson:value,aiLayout:undefined})}
  async function read(file?:File){if(!file)return;try{if(!file.name.toLowerCase().endsWith('.json'))throw Error('Chọn tệp có đuôi .json.');if(file.size>200000)throw Error('Tệp JSON vượt giới hạn 200 KB.');json(await file.text())}catch(e){setFileError(e instanceof Error?e.message:'Không đọc được tệp. Nội dung đang nhập vẫn được giữ lại.')}}
  async function copy(value:string,message:string){try{await copyText(value);setNotice(message)}catch(e){setNotice(e instanceof Error?e.message:'Không sao chép được.');setPromptVisible(true)}}
  const complete=!!(doc.title.trim()&&doc.data.documentType?.trim()&&doc.data.source?.trim()&&doc.data.body?.trim())
  const error=fileError||result.error
  return <section className="ai-designer" aria-label="AI Evidence Designer">
    <header><strong>✧ AI Evidence Designer</strong><p>Thiết kế giao diện tài liệu điều tra</p></header>
    <div className="ai-designer-fields">
      <label>Tên bằng chứng<input value={doc.title} onChange={e=>change('title',e.target.value)} maxLength={20000}/></label>
      <label>Loại tài liệu<input value={doc.data.documentType||''} onChange={e=>change('documentType',e.target.value)} placeholder="Ví dụ: Vé máy bay điện tử" maxLength={20000}/></label>
      <label>Nguồn thông tin<input value={doc.data.source||''} onChange={e=>change('source',e.target.value)} maxLength={20000}/></label>
      <label>Nội dung bằng chứng<textarea rows={6} value={doc.data.body||''} onChange={e=>change('body',e.target.value)} placeholder="Nhập nội dung gốc, mỗi thông tin trên một dòng." maxLength={50000}/></label>
      <label>Yêu cầu thiết kế (không bắt buộc)<textarea value={doc.data.designRequest||''} onChange={e=>change('designRequest',e.target.value)} maxLength={4000}/></label>
    </div>
    <button className="primary ai-copy-prompt" disabled={!complete} onClick={()=>copy(buildEvidencePrompt(doc),'Đã sao chép prompt thiết kế. Chọn công cụ AI rồi dán prompt.')}>Sao chép Prompt thiết kế</button>
    {!complete&&<small>Điền tên, loại tài liệu, nguồn thông tin và nội dung để tạo prompt.</small>}
    <p>Chọn công cụ AI bên dưới và dán prompt vừa sao chép.</p>
    <div className="ai-service-links"><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a><a href="https://chat.deepseek.com/" target="_blank" rel="noopener noreferrer">DeepSeek ↗</a><a href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude ↗</a></div>
    <p className="ai-use-note">Chỉ sử dụng dữ liệu giả lập và công cụ AI phù hợp với độ tuổi của bạn.</p>
    {promptVisible&&<label>Prompt để sao chép thủ công<textarea readOnly value={buildEvidencePrompt(doc)} onFocus={e=>e.target.select()}/></label>}
    <div className={`ai-json-drop${dragging?' is-dragging':''}`} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);void read(e.dataTransfer.files[0])}}>
      <strong>Nhập giao diện JSON</strong><p>Kéo thả tệp .json vào đây hoặc chọn tệp từ máy (tối đa 200 KB).</p><button onClick={()=>fileInput.current?.click()}>Chọn tệp JSON</button>
      <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={e=>{void read(e.target.files?.[0]);e.target.value=''}}/>
    </div>
    <label>Hoặc dán nội dung JSON<textarea className="ai-json-input" spellCheck={false} value={jsonText} onChange={e=>json(e.target.value)} placeholder={'{"version":1,"root":{...}}'} maxLength={200000}/></label>
    {error&&<div className="ai-import-error" role="alert"><p>{error}</p><button onClick={()=>copy(`Hãy sửa JSON theo schema SCAM SHIFT trong prompt trước. Giữ nguyên dữ liệu gốc. Lỗi kiểm tra:\n${error}\nJSON đã gửi:\n${doc.aiJson||''}`,'Đã sao chép lỗi để gửi AI sửa JSON.')}>Sao chép thông báo lỗi</button></div>}
    {result.layout&&!fileError&&<section className="ai-preview"><h3>Xem trước giao diện</h3><DynamicEvidence input={doc} layout={result.layout}/></section>}
    <button className="primary" disabled={!result.layout||!!fileError} onClick={()=>{onSave(result.layout!);setNotice('Đã lưu bằng chứng và màn chơi trong kho.')}}>Lưu bằng chứng</button>
    {notice&&<p className="ai-designer-notice" role="status">{notice}</p>}
  </section>
}
