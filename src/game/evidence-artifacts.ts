type Fields = [label:string,value:string][]
type Message = [sender:string,time:string,body:string,receipt?:string]
export type Artifact =
  | {kind:'paper'|'browser'|'record'; masthead:string; heading:string; fields?:Fields; paragraphs?:string[]; sections?:{label:string;fields?:Fields;paragraphs?:string[]}[]; verification?:[speaker:string,body:string][]}
  | {kind:'chat'; masthead:string; heading:string; messages:Message[]}

export const apexRecruitment = {
  offer:[['Vị trí','CTV nhập liệu'],['Hình thức','Trực tuyến'],['Thời gian','2 giờ/ngày'],['Thu nhập','350.000 đ/ngày']] as Fields,
  website:[['Vị trí','Nhân viên thiết kế đồ họa'],['Hình thức','Tại văn phòng'],['Trạng thái','Đang tuyển dụng']] as Fields
}
export const verificationTopics:Record<string,string[]> = {
  'L2-C01':['L2-C02','L2-C03','L2-C04'],
  'L3-C01':['L3-C02','L3-C03','L3-C04'],
  'L5-C01':['L5-C02','L5-C03','L5-C04','L5-C05'],
  'L5-M01':['L5-M11','L5-M12','L5-M13','L5-M14']
}
export const hospitalVoucher = 'VP-261125-042'
export const hospitalAccount = 'BANK-HOSPITAL-004'
export const hospitalLookup:Fields = [
  ['Mã phiếu',hospitalVoucher],['Bệnh nhân','Lê Minh Tuấn'],['Mã hồ sơ','BN-DEMO-042'],['Khoa tiếp nhận','Cấp cứu'],['Số tiền','15.000.000 đ'],
  ['Trạng thái','Chưa thanh toán'],['Cập nhật lúc','25/11/2026 · 22:23'],
  ['Chủ tài khoản thanh toán chính thức','Bệnh viện Đa khoa Sài Gòn'],['Mã tài khoản',hospitalAccount]
]

export const artifacts:Record<string,Artifact> = {
  'L1-B01':{kind:'browser',masthead:'online.hcmute.edu.vn',heading:'Cổng thông tin sinh viên',sections:[
    {label:'Tra cứu công nợ học phí',fields:[['Sinh viên','Trần Minh Khôi'],['MSSV','25110482'],['Học kỳ','HK1 — 2026–2027'],['Học phí bổ sung','0 đ'],['Công nợ hiện tại','0 đ'],['Trạng thái','Đã hoàn thành nghĩa vụ học phí'],['Cập nhật gần nhất','25/11/2026 · 08:00']]},
    {label:'Thông tin cổng',fields:[['Tên miền','hcmute.edu.vn'],['Email cán bộ','@hcmute.edu.vn']]}
  ]},
  'L1-D01':{kind:'paper',masthead:'PHÒNG KẾ HOẠCH – TÀI CHÍNH',heading:'Thông báo nộp bổ sung học phí thực hành',
    fields:[['Số văn bản','142/TB-KHTC'],['Người nhận','Trần Minh Khôi'],['MSSV / Lớp','25110482 / 25110IT2'],['Khoản thu','2.450.000 đ'],['Hạn nộp','17:00 hôm nay'],['Ngân hàng','MB Bank'],['Số tài khoản','0984112938'],['Chủ tài khoản','NGUYEN VAN HUNG']],
    paragraphs:['Đề nghị sinh viên hoàn tất khoản học phí thực hành trước thời hạn nêu trên.','Ghi chú thanh toán: Cán bộ thu hộ Phòng KHTC.']},
  'L1-P01':{kind:'record',masthead:'HỘP THƯ ĐẾN',heading:'Thông báo đóng học phí bổ sung',fields:[['Tên hiển thị','Phòng Kế hoạch – Tài chính'],['Từ','khtc.hcmute-edu.vn@gmail.com'],['Gửi lúc','07:45 · 25/11/2026'],['Đính kèm','Thông báo số 142/TB-KHTC']],paragraphs:['Chào em Trần Minh Khôi (MSSV 25110482), em vui lòng nộp bổ sung 2.450.000 đ học phí thực hành trước 17:00 hôm nay theo thông tin trong tệp đính kèm. Quá hạn, tài khoản đăng ký học phần có thể bị khóa.']},
  'L1-P02':{kind:'chat',masthead:'38 thành viên',heading:'Nhóm lớp 25110IT2',messages:[
    ['Hoàng','08:02','Ê, có ai nhận được mail đóng bổ sung học phí thực hành không? Tao cũng nhận được, ghi đúng MSSV luôn.'],
    ['Linh','08:04','Tao vừa kiểm tra công nợ của tao thì vẫn là 0 đồng. Mọi người thử tự kiểm tra tài khoản của mình xem.'],
    ['Hoàng','08:05','Nhưng file thông báo có dấu đỏ của trường mà. Hay khoản thu mới chưa cập nhật lên hệ thống?'],
    ['Minh','08:07','Thử hỏi Phòng Tài chính qua danh bạ trường đi, chứ hạn đóng chiều nay rồi.']
  ]},
  'L1-C01':{kind:'record',masthead:'DANH BẠ TRƯỜNG',heading:'Phòng Kế hoạch – Tài chính',
    fields:[['Địa chỉ email','khtc@hcmute.edu.vn'],['Điện thoại bàn','028.3896.8641'],['Giờ làm việc','Thứ Hai – Thứ Sáu, 08:00 – 17:00'],['Kênh thanh toán học phí','Cổng thông tin sinh viên']],
    verification:[
      ['Nhân viên hỗ trợ','Xin chào, Phòng Kế hoạch – Tài chính có thể giúp gì cho bạn?'],
      ['Người chơi','Tôi muốn xác minh thông báo số 142/TB-KHTC và khoản học phí 2.450.000 đồng của sinh viên 25110482.'],
      ['Nhân viên hỗ trợ','Qua kiểm tra, nhà trường không phát hành thông báo này. Sinh viên hiện không có khoản học phí bổ sung và nhà trường không ủy quyền cho tài khoản cá nhân trong thông báo thu học phí.']
    ]},
  'L2-B01':{kind:'browser',masthead:'apexdigital.vn',heading:'Apex Việt Nam',sections:[
    {label:'Tra cứu doanh nghiệp',fields:[['Tên đăng ký','Công ty TNHH Giải pháp Số Apex Việt Nam'],['Mã số thuế','MST-DEMO-031'],['Trạng thái','Đang hoạt động']]},
    {label:'Tuyển dụng',fields:apexRecruitment.website}
  ]},
  'L2-D01':{kind:'paper',masthead:'HỒ SƠ ĐĂNG KÝ DOANH NGHIỆP',heading:'Giấy chứng nhận đăng ký doanh nghiệp',fields:[['Tên doanh nghiệp','Công ty TNHH Giải pháp Số Apex Việt Nam'],['Mã số thuế','MST-DEMO-031'],['Địa chỉ trụ sở','Quận Bình Thạnh, TP.HCM'],['Ngày cấp','14/03/2023'],['Người đại diện pháp luật','Đỗ Hoàng Nam'],['Trạng thái','Bình thường']]},
  'L2-D02':{kind:'paper',masthead:'CÔNG TY APEX VIỆT NAM · MST-DEMO-031',heading:'Hợp đồng cộng tác viên',
    fields:[['Số hợp đồng','025/2026/HĐ-CTV'],['Bên A','Công ty Apex Việt Nam'],['Bên B','Lê Thảo Vy'],...apexRecruitment.offer],
    paragraphs:[
      'Điều 1. Nội dung công việc\nNhập liệu, kiểm tra và cập nhật thông tin theo danh sách công việc được giao.',
      'Điều 2. Thời gian làm việc\nLàm việc trực tuyến, tối thiểu 2 giờ mỗi ngày.',
      'Điều 3. Thù lao\n350.000 đ/ngày khi hoàn thành khối lượng công việc được giao.',
      'Điều 4. Điều kiện tiếp nhận công việc\n4.1. Cộng tác viên được cấp tài khoản sau khi hoàn tất thủ tục nhận việc.\n4.2. Cộng tác viên nộp 1.200.000 đ để cấp mã định danh nhân sự và bảo mật dữ liệu. Khoản phí được hoàn cùng kỳ lương đầu.'
    ]},
  'L2-P01':{kind:'chat',masthead:'TELEGRAM · 24/11/2026',heading:'Minh Anh — HR Apex · @hr_apex_vn',messages:[
    ['Minh Anh','19:30','Chào Vy, chị liên hệ về vị trí CTV nhập liệu trực tuyến em hỏi. Mỗi ngày làm 2 giờ, thù lao 350.000 đ/ngày khi hoàn thành phần việc được giao.'],
    ['Lê Thảo Vy','19:32','Chị ơi, em muốn xem hợp đồng và thông tin công ty trước khi nhận việc ạ.'],
    ['Minh Anh','19:35','Chị gửi em hai tệp để đọc trước nhé.\nGiấy chứng nhận ĐKDN.pdf\nHợp đồng CTV.pdf'],
    ['Lê Thảo Vy','19:38','Em thấy trong hợp đồng có khoản phí 1.200.000 đ. Khoản này là bắt buộc hả chị?'],
    ['Minh Anh','19:40','Em xem thủ tục nhận việc tại Điều 4.2 nhé.\nChủ tài khoản: TRAN MINH ANH\nMã tài khoản: BANK-DEMO-002'],
    ['Lê Thảo Vy','19:43','Dạ, để em kiểm tra lại thông tin trước khi chuyển tiền ạ.']
  ]},
  'L2-M01':{kind:'chat',masthead:'ẢNH CHỤP MÀN HÌNH',heading:'Cộng tác viên nhập liệu · 15 thành viên',messages:[
    ['Thảo Linh','08:31','Em nhận được lương hôm nay rồi, cảm ơn chị Minh Anh!','THAO LINH'],
    ['Quốc Dũng','08:32','Em cũng vừa nhận đủ 350.000 đ. Cảm ơn chị Minh Anh nhé.','QUOC DUNG'],
    ['Ngọc Hân','08:33','Em nhận được rồi ạ, cảm ơn chị!','NGOC HAN']
  ]},
  'L2-C01':{kind:'record',masthead:'DANH BẠ DOANH NGHIỆP',heading:'Bộ phận Nhân sự — Apex Việt Nam',fields:[['Hotline','028.3899.4410']]},
  'L3-B01':{kind:'browser',masthead:'KHO ỨNG DỤNG · TRANG THAM CHIẾU',heading:'Kênh cài đặt VNeID',sections:[
    {label:'Google Play',fields:[['Ứng dụng','VNeID'],['Nền tảng','Android'],['Địa chỉ kho ứng dụng','play.google.com']]},
    {label:'App Store',fields:[['Ứng dụng','VNeID'],['Nền tảng','iOS'],['Địa chỉ kho ứng dụng','apps.apple.com']]}
  ]},
  'L3-D01':{kind:'record',masthead:'FILE INSPECTOR · CHỈ ĐỌC',heading:'VNeID_Update_v2.1.4.apk',
    fields:[['Dung lượng','18,4 MB'],['Định dạng','Gói cài đặt Android (APK)']],
    sections:[
      {label:'Đối chiếu nguồn phát hành',fields:[['Tên hiển thị','VNeID Update'],['Nguồn tệp nghi vấn','dichvucong-vneid-vn.example/capnhat · SMS'],['Nhà phát hành tệp','Chưa xác minh được'],['Ứng dụng tham chiếu','VNeID · kho ứng dụng chính thức']]},
      {label:'Quyền ứng dụng yêu cầu',fields:[['Đọc SMS','Có thể đọc nội dung SMS nếu được cấp quyền.'],['Dịch vụ trợ năng','Có thể quan sát hoặc tương tác với một số nội dung trên màn hình nếu được cấp quyền.'],['Đọc danh bạ','Có thể đọc thông tin liên hệ đã lưu nếu được cấp quyền.']]}
    ]},
  'L3-P01':{kind:'chat',masthead:'25/11/2026 · ĐIỆN THOẠI',heading:'Cuộc gọi đến và SMS',messages:[
    ['Người gọi','10:12','Alo, tôi liên hệ về hồ sơ định danh của anh Nguyễn Hoàng Nam. Số Căn cước của anh là ID-DEMO-003, cấp lại ngày 18/11/2026, đúng không?'],
    ['Hoàng Nam','10:12','Dạ đúng rồi. Hồ sơ của tôi có vấn đề gì không anh?'],
    ['Người gọi','10:13','Thông tin BHYT của anh hiện chưa được đồng bộ với Căn cước mới.'],
    ['Hoàng Nam','10:13','Tôi cũng thấy trong VNeID đang ghi chờ xác thực. Vậy tôi cần làm gì?'],
    ['Người gọi','10:14','Anh cần hoàn tất cập nhật trong hôm nay. Tôi sẽ gửi hướng dẫn qua tin nhắn.'],
    ['SMS đến','10:16','Thông báo hỗ trợ cập nhật dữ liệu BHYT trên VNeID.\nĐịa chỉ: dichvucong-vneid-vn.example/capnhat']
  ]},
  'L3-M01':{kind:'record',masthead:'VNeID',heading:'Ví giấy tờ · Ảnh do anh Nam cung cấp',sections:[
    {label:'Thông tin Căn cước',fields:[['Họ và tên','Nguyễn Hoàng Nam'],['Số định danh','ID-DEMO-003'],['Ngày cấp','18/11/2026']]},
    {label:'Thẻ bảo hiểm y tế',fields:[['Tài khoản','Định danh mức 2 · Đang hoạt động'],['Ngày gửi yêu cầu','24/11/2026'],['Thời điểm kiểm tra','25/11/2026 · 09:45'],['Trạng thái','Đang chờ xác thực thông tin từ cơ quan BHXH']]}
  ]},
  'L3-C01':{kind:'record',masthead:'DANH BẠ',heading:'Kênh hỗ trợ định danh điện tử'},
  'L4-B01':{kind:'browser',masthead:'benhvien-saigon.example/vienphi',heading:'Bệnh viện Đa khoa Sài Gòn',paragraphs:['Dùng mã phiếu viện phí do người liên quan cung cấp để tra cứu.']},
  'L4-D01':{kind:'record',masthead:'XÁC NHẬN ĐẶT PHÒNG THÀNH CÔNG · 23/11/2026 · 14:20',heading:'Booking confirmation',
    fields:[['Mã đặt phòng','BK-DEMO-042'],['Khách sạn','Central City'],['Địa điểm','Quận 1, TP.HCM'],['Khách đặt phòng','Trần Quốc Bảo, Lê Minh Tuấn'],['Nhận phòng','24/11/2026'],['Trả phòng','27/11/2026'],['Trạng thái','Đã xác nhận']],
    paragraphs:['Anh Bảo chuyển tiếp email cho chị My trước chuyến công tác.']},
  'L4-D02':{kind:'paper',masthead:'BỆNH VIỆN ĐA KHOA SÀI GÒN',heading:'Phiếu yêu cầu tạm ứng viện phí',
    fields:[['Mã phiếu',hospitalVoucher],['Bệnh nhân','Lê Minh Tuấn'],['Mã hồ sơ','BN-DEMO-042'],['Khoa tiếp nhận','Cấp cứu'],['Lập lúc','25/11/2026 · 22:10'],['Đơn vị thụ hưởng','Bệnh viện Đa khoa Sài Gòn'],['Mã tài khoản',hospitalAccount],['Số tiền tạm ứng','15.000.000 đ'],['Nội dung',`TAM UNG ${hospitalVoucher}`]],
    paragraphs:['Tệp PhieuTamUng_VP042.pdf được gửi từ tài khoản Hoàng Long lúc 22:16.']},
  'L4-P01':{kind:'chat',masthead:'ZALO · LIÊN HỆ THƯỜNG DÙNG · 25/11/2026',heading:'Anh Bảo',messages:[
    ['Anh Bảo','19:30','Anh với anh Tuấn đang đi công tác ở TP.HCM. Tối nay ăn với đối tác ở Quận 1 xong mới về khách sạn.'],
    ['Chị My','19:31','Khi nào anh về vậy?'],['Anh Bảo','19:32','Chiều 27 anh về nha.']
  ]},
  'L4-P02':{kind:'chat',masthead:'VỢ ANH LÊ MINH TUẤN · LIÊN HỆ ĐÃ LƯU',heading:'Chị Lan',messages:[
    ['Chị My','22:18','Chị Lan ơi, anh Tuấn đang đi công tác với anh Bảo ở TP.HCM phải không chị? Em vừa nhận cuộc gọi báo anh Tuấn bị tai nạn.'],
    ['Chị Lan','22:19','Đúng rồi em. Hai anh đi gặp đối tác từ hôm qua, dự kiến chiều 27 về. Bệnh viện Đa khoa Sài Gòn vừa báo anh Tuấn gặp tai nạn và đang ở khoa Cấp cứu.'],
    ['Chị My','22:20','Anh Bảo nói cần đóng 15 triệu tiền viện phí. Chị biết chuyện này chưa ạ?'],
    ['Chị Lan','22:21','Chị chưa thu xếp đủ tiền nên nhờ anh Bảo ứng trước giúp. Chị đang chuẩn bị đến bệnh viện. Khi nào thu xếp được tiền chị sẽ gửi lại cho anh ấy.'],
    ['Chị My','22:22','Dạ, để em kiểm tra lại với anh Bảo và bệnh viện trước ạ.']
  ]},
  'L4-M01':{kind:'record',masthead:'NHẬT KÝ CUỘC GỌI',heading:'Hoàng Long',
    fields:[['Liên hệ','Tài khoản chưa từng liên hệ'],['Cuộc gọi video đến','25/11/2026 · 22:15']]},
  'L4-C01':{kind:'record',masthead:'DANH BẠ',heading:'Trần Quốc Bảo',paragraphs:['Số điện thoại đã lưu từ trước · 22:35 · 25/11/2026'],
    verification:[
      ['My','Anh ơi, lúc nãy có tài khoản Zalo tên Hoàng Long gọi cho em. Có phải anh không?'],
      ['Bảo','Ừ, anh với anh Tuấn đến TP.HCM gặp đối tác từ hôm qua. Máy anh hết pin nên anh mượn máy anh Long gọi. Giờ anh mới mượn được sạc ở bệnh viện.'],
      ['My','Thế sao anh lại nhờ em đóng viện phí cho anh Tuấn?'],
      ['Bảo','Chị Lan nhờ anh ứng trước, nhưng tài khoản anh không đủ tiền. Anh mới nhờ em hỗ trợ. Khi nào chị Lan thu xếp được thì chị ấy gửi lại cho anh.'],
      ['My','Phiếu viện phí lúc nãy là anh gửi đúng không?'],
      ['Bảo','Đúng rồi. Phiếu có mã VP-261125-042, khoản tạm ứng là 15 triệu. Em tự kiểm tra thông tin trên cổng thanh toán của bệnh viện trước nhé.']
    ]},
  'L5-B01':{kind:'browser',masthead:'BẢN TIN ĐỊA PHƯƠNG · 25/11/2026 · 06:45',heading:'Lũ quét gây thiệt hại tại xã Bản Xanh, tỉnh Lào Cai',
    paragraphs:['Mưa lớn trong đêm 24/11 gây lũ quét cục bộ. Lực lượng chức năng đang hỗ trợ người dân và thống kê thiệt hại.'],
    fields:[['Nhà bị hư hại','12'],['Giao thông','Gián đoạn tạm thời']]},
  'L5-B04':{kind:'browser',masthead:'banxanh.example/van-ban',heading:'Kho văn bản UBND xã Bản Xanh'},
  'L5-B02':{kind:'paper',masthead:'BAN CỨU TRỢ TỈNH · 25/11/2026 · 08:15',heading:'Thông báo tiếp nhận ủng hộ',
    fields:[['Mã chiến dịch','CR-DEMO-2611'],['Đơn vị tiếp nhận','UBND xã Bản Xanh'],['Mã tài khoản','UBND BAN XANH'],['Loại tài khoản','Tổ chức'],['Thời gian','25/11–10/12/2026'],['Nội dung','UNG HO BAN XANH']],
    paragraphs:['Chương trình hỗ trợ người dân bị ảnh hưởng bởi trận lũ quét đêm 24/11 tại xã Bản Xanh.']},
  'L5-B03':{kind:'record',masthead:'BẢNG TIN CỘNG ĐỒNG',heading:'Bài đăng liên quan',sections:[{label:'Minh Trí'},{label:'Sự Thật Mạng'}]},
  'L5-D01':{kind:'paper',masthead:'CÔNG VĂN ĐÍNH KÈM BÀI ĐĂNG',heading:'88/CV-UBND',
    fields:[['Đơn vị ban hành ghi trên bản đính kèm','UBND xã Bản Xanh'],['Ngày ban hành','25/11/2026'],['Đơn vị được xác nhận','Nhịp Cầu Nhân Ái 24h'],['Nội dung','Tiếp nhận hỗ trợ người dân Bản Xanh']]},
  'L5-P01':{kind:'record',masthead:'HỒ SƠ TRANG',heading:'Nhịp Cầu Nhân Ái 24h',sections:[
    {label:'Bài kêu gọi'},
    {label:'Lịch sử trang',fields:[['13/11/2026','Tạo trang với tên Shop Giày Giá Rẻ'],['24/11/2026 · 23:10','Đổi tên thành Nhịp Cầu Nhân Ái 24h']],
      paragraphs:['Giới thiệu của Trang: Chúng tôi đã đồng hành cùng các hoạt động thiện nguyện nhiều năm.']}
  ]},
  'L5-M01':{kind:'record',masthead:'MEDIA INSPECTOR',heading:'Truy xuất nguồn gốc tư liệu'},
  'L5-M02':{kind:'record',masthead:'THÔNG TIN THANH TOÁN',heading:'Kiểm tra mã QR'},
  'L5-C01':{kind:'record',masthead:'DANH BẠ',heading:'Ban Cứu trợ tỉnh'}
}
