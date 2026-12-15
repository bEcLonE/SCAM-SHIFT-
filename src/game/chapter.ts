import data from '../data/levels.json'
import type { Case, Status, Tool, Verdict } from './cases'
import { verificationTopics } from './evidence-artifacts'

const tabs = {browser:'browser',documents:'document',phone:'phone',media:'media',contacts:'directory'} as const satisfies Record<string,Tool>
const statuses:Record<string,Status> = {verified:'CONFIRMED',refuted:'REFUTED',insufficient_evidence:'INCONCLUSIVE'}
const verdictOrder:Verdict[] = ['APPROVE','DENY','VERIFY']
export type ClaimRubric = {
  sets:string[][]; answer:number; evidence:number; supporting?:string[]; limits?:string[]
}
const viralRubrics:ClaimRubric[] = [
  {sets:[['L5-B01','L5-B02'],['L5-B01','L5-C02'],['L5-B02','L5-C02']],supporting:['L5-M11'],answer:3,evidence:2},
  {sets:[['L5-B03','L5-B01'],['L5-B03','L5-C02'],['L5-B03','L5-B02']],supporting:['L5-M12','L5-M13','L5-M14'],answer:4,evidence:2},
  {sets:[['L5-M12'],['L5-M13'],['L5-M14']],supporting:['L5-P01','L5-M11'],answer:4,evidence:3},
  {sets:[['L5-P01']],answer:3,evidence:2},
  {sets:[['L5-D01','L5-C03']],supporting:['L5-B04'],answer:4,evidence:3},
  {sets:[['L5-M02','L5-B02'],['L5-M02','L5-C04']],supporting:['L5-P01'],answer:4,evidence:3},
  {sets:[['L5-B03']],supporting:['L5-P01'],limits:['Thông tin cho thấy Minh Trí đã đối chiếu tên chủ tài khoản và mã tài khoản với kênh tiếp nhận được công bố trước khi chia sẻ.'],answer:4,evidence:2},
  {sets:[['L5-C05']],supporting:['L5-M02'],limits:['Sao kê giao dịch','Báo cáo giải ngân','Xác nhận từ người thụ hưởng'],answer:4,evidence:3}
]

// Group members are alternatives. Multiple groups require cross-checking.
const grounds:string[][][][] = [
  [[['L1-P01','L1-D01'],['L1-B01']],[['L1-P01'],['L1-B01','L1-C01']],[['L1-B01','L1-C01']],[['L1-D01'],['L1-C01']]],
  [[['L2-D01'],['L2-B01']],[['L2-D02','L2-P01'],['L2-C02']],[['L2-P01'],['L2-C03']],[['L2-P01'],['L2-C04']],[['L2-M01']]],
  [[['L3-P01'],['L3-M01']],[['L3-M01','L3-C02']],[['L3-P01'],['L3-B01','L3-C04']],[['L3-D01'],['L3-B01','L3-C04']],[['L3-M01'],['L3-C03']]],
  [[['L4-P02'],['L4-C01']],[['L4-M01']],[['L4-P02'],['L4-B01']],[['L4-P02'],['L4-C01']],[['L4-D02'],['L4-B01']],[['L4-D02'],['L4-B01']]],
]

export type GuidanceStep = string | {title:string;text:string}
const citizenGuidance: Record<string, GuidanceStep[]> = {
  'CASE-001': [
    {title:'Kiểm tra nguồn gửi thông tin',text:'Mở chi tiết thư và kiểm tra địa chỉ email đầy đủ. Tên hiển thị, logo, con dấu, họ tên và mã số sinh viên có thể bị sao chép. Đối chiếu tên miền với địa chỉ trong danh bạ chính thức của trường.'},
    {title:'Xác minh khoản thu và kênh thanh toán',text:'Tự mở cổng thông tin sinh viên để kiểm tra công nợ, số tiền và hạn đóng. Tra cứu thông tin liên hệ của Phòng Tài chính từ danh bạ trường rồi hỏi về số hiệu thông báo, khoản thu và tài khoản nhận tiền. Chỉ thanh toán qua kênh trường xác nhận.'},
    {title:'Xử lý khi phát hiện thông báo giả mạo',text:'Dừng chuyển tiền. Lưu email gốc, tệp đính kèm và thông tin tài khoản nhận tiền để báo nhà trường. Nếu đã chuyển, giữ biên lai và liên hệ ngay ngân hàng qua kênh chính thức để báo giao dịch nghi ngờ.'}
  ],
  'CASE-002': [
    {title:'Kiểm tra thông tin doanh nghiệp',text:'Tra cứu tên công ty, mã số thuế, địa chỉ và tình trạng hoạt động trên cổng thông tin đăng ký doanh nghiệp. Không vội tin tưởng chỉ vì người tuyển dụng cung cấp giấy phép kinh doanh, logo hoặc con dấu của công ty.'},
    {title:'Xác minh công việc và người tuyển dụng',text:'Tự tìm website chính thức của công ty để kiểm tra vị trí tuyển dụng. Liên hệ bộ phận nhân sự qua số điện thoại hoặc email do chính bạn tra cứu để xác nhận công việc, người tuyển dụng và hợp đồng nhận được.'},
    {title:'Cảnh giác với các khoản phí nhận việc',text:'Đọc kỹ hợp đồng, đặc biệt là các điều khoản yêu cầu đặt cọc, phí đào tạo hoặc phí kích hoạt tài khoản làm việc. Không chuyển tiền khi chưa xác minh được mục đích thu phí và tài khoản nhận tiền, kể cả khi được cam kết hoàn trả cùng kỳ lương đầu tiên.'},
    {title:'Không vội tin vào biên lai nhận lương',text:'Ảnh chụp giao dịch, tin nhắn khoe thu nhập và lời giới thiệu trong nhóm chat có thể chưa được kiểm chứng. Ngay cả khi có người thực sự nhận được tiền, điều đó cũng không chứng minh công việc hoặc lời mời tuyển dụng là đáng tin cậy.'},
    {title:'Xử lý khi phát hiện dấu hiệu lừa đảo',text:'Dừng chuyển tiền và không cung cấp thêm thông tin cá nhân. Lưu lại bài tuyển dụng, hợp đồng, tin nhắn và thông tin tài khoản nhận tiền. Báo cáo tài khoản tuyển dụng đáng ngờ cho nền tảng và doanh nghiệp bị mạo danh. Nếu đã chuyển tiền, liên hệ ngay ngân hàng và trình báo cơ quan Công an.'}
  ],
  'CASE-003': [
    {title:'Kiểm chứng tình trạng hồ sơ',text:'Biết đúng thông tin Căn cước chưa chứng minh người gọi có thẩm quyền. Tự mở ứng dụng VNeID đang dùng để kiểm tra hồ sơ và liên hệ kênh hỗ trợ chính thức nếu có nghi vấn.'},
    {title:'Bảo vệ thiết bị và thông tin cá nhân',text:'Chỉ cập nhật qua nguồn phân phối chính thức. Tránh cài ứng dụng từ đường dẫn lạ, cung cấp OTP hoặc cấp quyền điều khiển thiết bị theo yêu cầu của người lạ. Lưu tin nhắn và thông tin người gửi để báo cáo.'},
    {title:'Xử lý khi đã cài ứng dụng đáng ngờ',text:'Ngắt kết nối mạng trên thiết bị nghi bị xâm nhập. Dùng thiết bị tin cậy khác để liên hệ ngân hàng nếu có nguy cơ lộ thông tin tài khoản. Báo cơ quan Công an và tìm hỗ trợ kiểm tra thiết bị.'}
  ],
  'CASE-004': [
    {title:'Không vội tin vào cuộc gọi video',text:'Khuôn mặt và giọng nói quen thuộc chưa đủ để xác nhận danh tính người gọi. Hình ảnh bị giật hoặc lệch khẩu hình cũng chưa đủ để kết luận có Deepfake.'},
    {title:'Xác minh lại với người thân',text:'Tạm dừng chuyển tiền. Gọi lại số điện thoại đã lưu từ trước và liên hệ thêm người thân hoặc người có liên quan để kiểm tra sự việc.'},
    {title:'Kiểm tra khoản tiền được yêu cầu',text:'Tự tra thông tin liên hệ chính thức của bệnh viện để kiểm tra mã hồ sơ, mã phiếu, số tiền và tình trạng thanh toán.'},
    {title:'Kiểm tra tài khoản nhận tiền',text:'Đối chiếu tên chủ tài khoản và số tài khoản với thông tin do bệnh viện xác nhận. Kiểm tra bước này ngay cả khi vụ tai nạn và người yêu cầu đã được xác minh.'},
    {title:'Đưa ra quyết định dựa trên kết quả xác minh',text:'Khi yêu cầu hỗ trợ và thông tin thanh toán khớp nhau, có thể hỗ trợ qua kênh chính thức. Nếu có mâu thuẫn, dừng giao dịch và lưu cuộc gọi, tin nhắn để báo cáo.'}
  ],
  'CASE-005': [
    {title:'Kiểm chứng thông tin trước khi chia sẻ',text:'Đối chiếu sự kiện với nguồn chính thống. Kiểm tra ngày, địa điểm và nguồn gốc ảnh, video. Một chi tiết đúng hoặc sai không quyết định độ tin cậy của cả bài. Lượt chia sẻ và độ nổi tiếng không thay thế được bằng chứng.'},
    {title:'Xác minh chiến dịch trước khi quyên góp',text:'Kiểm tra lịch sử trang, đơn vị tổ chức và phạm vi công văn. Đối chiếu tên người thụ hưởng và mã tài khoản của QR với thông báo tiếp nhận đã xác minh.'},
    {title:'Xử lý thông tin sai lệch có trách nhiệm',text:'Dừng chia sẻ bài sai lệch và đính chính bằng nguồn đã kiểm chứng. Lưu bằng chứng và báo cáo bài đăng. Nếu đã chuyển tiền vào tài khoản nghi ngờ, liên hệ ngân hàng qua kênh chính thức. Tránh đưa ra cáo buộc khi chưa đủ căn cứ.'}
  ]
}

export const chapter = data.levels.map((level,index) => {
  const {intakeTicket,investigationDesk,verificationNotebook} = level
  const {finalVerdict,statements} = verificationNotebook
  const rubrics=level.caseId==='CASE-005' ? viralRubrics : undefined
  const optionIds = verdictOrder
  const {options,correctOption,conclusions}=finalVerdict
  const evidence = Object.fromEntries(Object.entries(tabs).flatMap(([key,tool]) =>
    investigationDesk.tabs[key as keyof typeof tabs].map(doc => [doc.id,{
      id:doc.id,tool,title:doc.title,summary:doc.summary,text:doc.zoomDetail,stampText:'stampText' in doc ? doc.stampText : undefined
    }])
  ))
  const game:Case = {
    caseId:level.caseId,title:level.titleEn,topic:level.titleVi,level:level.level,time:level.timestamp,
    name:intakeTicket.reporterName,age:intakeTicket.reporterAge,job:intakeTicket.reporterRole,
    report:intakeTicket.statement,request:intakeTicket.supportRequest,handedOver:intakeTicket.handedOverDocuments,
    questions:[],tools:Object.values(tabs),totalDocuments:investigationDesk.totalDocumentsCount,evidence,
    verdictOptions:options ? Object.fromEntries(optionIds.map((id,i)=>[id,options[i]])) : Object.fromEntries(conclusions.options),
    verdict:options ? optionIds[options.indexOf(correctOption)] : conclusions.correctId as Verdict,lesson:finalVerdict.debriefing,
    claims:statements.map((item,i)=>({text:item.text,status:statuses[item.correctAnswer],sources:rubrics ? [...new Set(rubrics[i].sets.flat())] : grounds[index][i].flat()}))
  }
  return {
    game,
    brief:{
      steps:Object.keys(evidence).filter(id=>id!=='L2-C01' && id!=='L5-D01' &&
        !Object.entries(verificationTopics).some(([parent,topics])=>parent!=='L2-C01' && topics.includes(id)))
        .map(id=>verificationTopics[id] ? [id,...verificationTopics[id]] : [id]),
      required:grounds[index] ?? {},rubrics,supporting:index===1 ? {1:['L2-B01']} : index===3 ? {
        0:['L4-D01','L4-P01'],2:['L4-D02','L4-M01'],3:['L4-D02','L4-M01'],4:['L4-C01'],5:['L4-C01']
      } : undefined,
      summary:[],guidance:citizenGuidance[level.caseId] ?? [],consequence:'',
      analysis:statements.map((item):[string,string]=>[item.evidenceNote,''])
    }
  }
})

export const shiftDate = data.date
