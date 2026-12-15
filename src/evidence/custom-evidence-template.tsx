import type { ReactNode } from 'react'
import type { CustomDocument } from '../studio/custom-cases'
import { Icon } from '../ui/presentation'

function Details({rows}:{rows:[string,string | undefined][]}) {
  return <dl className="artifact-fields">{rows.map(([label,value])=>(
    <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>
  ))}</dl>
}

export function CustomEvidenceTemplate({doc,qr,fallback}:{doc:CustomDocument;qr:ReactNode;fallback:ReactNode}) {
  const d=doc.data
  const title=doc.title || 'Tài liệu mới'
  const body=d.body && <p className="custom-template-body">{d.body}</p>

  switch (doc.templateType) {
    case 'email':
      return <article className="custom-template template-email">
        <header><Icon name="mail"/> Hộp thư đến</header>
        <section><h3>{d.subject || title}</h3><div className="template-person">
          <span className="template-avatar" aria-hidden="true"><Icon name="mail"/></span>
          <div><small>Người gửi</small><strong>{d.sender || '—'}</strong></div>
        </div>{body}</section>
      </article>
    case 'directory':
      return <article className="custom-template template-directory">
        <header><Icon name="directory"/> Danh bạ</header>
        <section><div className="template-person"><span className="template-avatar" aria-hidden="true"><Icon name="identity"/></span>
          <div><h3>{d.contact || title}</h3><small>{d.organization}</small></div>
        </div><Details rows={ [['Số điện thoại mô phỏng',d.phone]] }/>{body}</section>
      </article>
    case 'portal':
      return <article className="custom-template template-portal">
        <header><Icon name="identity"/> {d.organization || 'Cổng thông tin sinh viên'}</header>
        <div className="template-portal-layout">
          <aside><Icon name="directory"/> Hồ sơ sinh viên</aside>
          <section><h3>{d.heading || title}</h3>
            {(d.student || d.studentId) && <Details rows={ [['Họ tên',d.student],['Mã sinh viên',d.studentId]] }/>}
            <div className="template-portal-record">{body || <p>Chưa có nội dung hồ sơ.</p>}</div>
          </section>
        </div>
      </article>
    case 'transaction':
      return <article className="custom-template template-transaction">
        <header><Icon name="document"/> {d.bank || 'Ngân hàng mô phỏng'}</header>
        <section><div className="template-amount"><small>Chi tiết giao dịch</small><h3>{d.amount || '—'}</h3></div>
          <Details rows={ [['Chủ tài khoản',d.owner],['Số tài khoản mô phỏng',d.account]] }/>{body}
        </section>
      </article>
    case 'social':
      return <article className="custom-template template-social">
        <section><div className="template-person"><span className="template-avatar" aria-hidden="true"><Icon name="broadcast"/></span>
          <div><strong>{d.author || 'Người đăng'}</strong><small>{d.time || 'Bài đăng mô phỏng'}</small></div>
        </div><h3>{title}</h3>{body}</section>
      </article>
    case 'qr':
      return <article className="custom-template template-qr">
        <header><Icon name="shield"/> Đối chiếu mã QR</header>
        <section className="template-qr-layout">
          <figure>{qr}<figcaption>Mã mô phỏng · không quét được</figcaption></figure>
          <div><h3>{title}</h3><Details rows={ [['Chủ tài khoản',d.owner],['Mã tài khoản mô phỏng',d.account]] }/>{body}</div>
        </section>
      </article>
    default:
      return fallback
  }
}
