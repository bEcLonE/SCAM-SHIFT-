import { TerminalDialog } from '../ui/presentation'

export function FieldGuide({onClose}:{onClose:()=>void}) {
  return <TerminalDialog label="Sổ tay hướng dẫn chơi" onDismiss={onClose}>
    <article className="field-guide" lang="vi">
      <header className="field-guide-cover">
        <div><p>HƯỚNG DẪN CHƠI</p><h2>Sổ tay ca trực</h2></div>
        <button className="close" aria-label="Đóng" onClick={onClose} autoFocus>×</button>
      </header>
      <div className="field-guide-spread">
        <section className="field-guide-page">
          <h3>Chọn tài liệu căn cứ</h3>
          <ol className="field-guide-steps">
            <li><div><strong>Đọc lời khẳng định</strong>Xác định chi tiết cần kiểm tra, như người nhận, số tiền hoặc thời điểm.</div></li>
            <li><div><strong>Tìm nguồn đối chiếu</strong>So sánh tài liệu gốc với nguồn độc lập. Khi cần đối chiếu, chọn cả hai nguồn.</div></li>
            <li><div><strong>Gắn căn cứ phù hợp</strong>Chọn nhận định, rồi tích các tài liệu đã dùng trong mục <b>Tài liệu làm căn cứ</b> của câu đó.</div></li>
          </ol>
          <aside className="field-guide-example">
            <h4>Ví dụ đối chiếu trạng thái đơn hàng</h4>
            <div className="guide-example-meta"><span>Mã đơn <b>DH-2048</b></span><time dateTime="14:20">14:20</time></div>
            <dl>
              <div><dt>Tin nhắn đến</dt><dd><q>Đơn hàng đã giao.</q></dd></div>
              <div><dt>Tra cứu chính thức</dt><dd>
                <div className="guide-example-track" aria-hidden="true"><i/><i/><i/></div>
                <span>Đang vận chuyển</span>
              </dd></div>
            </dl>
            <p><strong>Bị bác bỏ</strong>Tra cứu cùng mã đơn và thời điểm cho thấy đơn chưa giao. Gắn cả hai nguồn để chỉ ra chỗ mâu thuẫn.</p>
          </aside>
        </section>
        <section className="field-guide-page">
          <h3>Ghi nhận kết quả</h3>
          <dl className="field-guide-results">
            <div><dt>Đã xác thực</dt><dd>Căn cứ xác nhận chi tiết được nêu.</dd></div>
            <div><dt>Bị bác bỏ</dt><dd>Căn cứ đáng tin cậy mâu thuẫn với chi tiết đó.</dd></div>
            <div><dt>Chưa đủ căn cứ</dt><dd>Nguồn hiện có chưa cho phép kết luận.</dd></div>
          </dl>
          <h3>Lưu ý kiểm chứng</h3>
          <ul>
            <li>Nhiều bài dẫn lại cùng một nguồn chỉ là một đầu mối.</li>
            <li>Tài liệu không giúp kiểm chứng câu đang xét có thể làm mất điểm căn cứ.</li>
            <li>Biết đúng thông tin cá nhân chưa chứng minh thẩm quyền.</li>
          </ul>
          <section className="field-guide-handoff">
            <h3>Chọn cách xử lý</h3>
            <dl className="field-guide-actions">
              <div><dt>Chấp nhận</dt><dd>Đã xác minh và có thể thực hiện an toàn.</dd></div>
              <div><dt>Xác minh thêm</dt><dd>Tạm dừng khi còn thiếu thông tin.</dd></div>
              <div><dt>Từ chối</dt><dd>Yêu cầu sai hoặc không hợp lệ.</dd></div>
            </dl>
            <p>Xem lại các nhận định và căn cứ, rồi chọn cách xử lý cho cả hồ sơ trước khi bấm <strong>Nộp báo cáo</strong>.</p>
          </section>
        </section>
      </div>
    </article>
  </TerminalDialog>
}
