import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import connectDB from '../config/db.js';
import Company from '../models/CompanyModel.js';
import Recruiter from '../models/RecruiterModel.js';
import Job from '../models/JobModel.js';
import Industry from '../models/IndustryModel.js';

// Danh sách 10 nhà tuyển dụng uy tín hàng đầu
const RECRUITERS_DATA = [
  {
    companyName: "FPT Software",
    fullName: "Nguyễn Văn Khoa",
    email: "tuyendung@fpt-software.com",
    phone: "02473007300",
    address: "Tòa nhà FPT, Phố Duy Tân, Cầu Giấy, Hà Nội",
    website: "https://fpt-software.com",
    employees: "10,000+ nhân viên",
    description: "FPT Software là công ty thành viên của Tập đoàn FPT, nhà cung cấp dịch vụ công nghệ thông tin hàng đầu khu vực Đông Nam Á với hơn 30,000 kỹ sư trên toàn cầu.",
    provinceCode: "Hà Nội",
    district: "Cầu Giấy"
  },
  {
    companyName: "Viettel Solutions",
    fullName: "Đỗ Minh Phương",
    email: "hr@viettelsolutions.vn",
    phone: "02462776688",
    address: "Tòa nhà Viettel, Số 1 Trần Hữu Dực, Nam Từ Liêm, Hà Nội",
    website: "https://viettelsolutions.vn",
    employees: "5,000 - 10,000 nhân viên",
    description: "Tổng Công ty Giải pháp Doanh nghiệp Viettel (Viettel Solutions) tiên phong trong công cuộc chuyển đổi số quốc gia, cung cấp các nền tảng Cloud, Big Data, AI và IoT.",
    provinceCode: "Hà Nội",
    district: "Nam Từ Liêm"
  },
  {
    companyName: "VNG Corporation",
    fullName: "Lê Hồng Minh",
    email: "recruitment@vng.com.vn",
    phone: "02839623888",
    address: "VNG Campus, Đường số 13, Tân Thuận Đông, Quận 7, Hồ Chí Minh",
    website: "https://vng.com.vn",
    employees: "3,000 - 5,000 nhân viên",
    description: "VNG là kỳ lân công nghệ đầu tiên tại Việt Nam, sở hữu hệ sinh thái Zalo, Zing MP3, ZaloPay và các tựa game nổi tiếng toàn cầu.",
    provinceCode: "Hồ Chí Minh",
    district: "Quận 7"
  },
  {
    companyName: "MoMo (M_Service)",
    fullName: "Nguyễn Bá Diệp",
    email: "talent@mservice.com.vn",
    phone: "02854145555",
    address: "Tòa nhà Phú Mỹ Hưng, Hoàng Văn Thái, Tân Phú, Quận 7, Hồ Chí Minh",
    website: "https://momo.vn",
    employees: "1,000 - 3,000 nhân viên",
    description: "MoMo là siêu ứng dụng thanh toán và tài chính số hàng đầu Việt Nam, phục vụ hơn 30 triệu người dùng với công nghệ bảo mật tiêu chuẩn quốc tế PCI DSS.",
    provinceCode: "Hồ Chí Minh",
    district: "Quận 7"
  },
  {
    companyName: "Shopee Vietnam",
    fullName: "Trần Tuấn Anh",
    email: "careers@shopee.vn",
    phone: "02873081221",
    address: "Tòa nhà Saigon Centre 2, Lê Lợi, Bến Nghé, Quận 1, Hồ Chí Minh",
    website: "https://careers.shopee.vn",
    employees: "3,000 - 5,000 nhân viên",
    description: "Shopee là nền tảng thương mại điện tử hàng đầu tại Đông Nam Á và Đài Loan, mang đến trải nghiệm mua sắm trực tuyến nhanh chóng, an toàn và liền mạch.",
    provinceCode: "Hồ Chí Minh",
    district: "Quận 1"
  },
  {
    companyName: "MISA Joint Stock Company",
    fullName: "Đinh Thị Thúy",
    email: "tuyendung@misa.com.vn",
    phone: "02437959595",
    address: "Tòa nhà MISA, Ngõ 82 Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    website: "https://misa.vn",
    employees: "2,000 - 3,000 nhân viên",
    description: "MISA là doanh nghiệp phần mềm quản trị tài chính, kế toán và giải pháp số hàng đầu Việt Nam với hơn 250,000 khách hàng doanh nghiệp và hộ kinh doanh.",
    provinceCode: "Hà Nội",
    district: "Cầu Giấy"
  },
  {
    companyName: "One Mount Group",
    fullName: "Nguyễn Thị Dịu",
    email: "hr@onemount.com",
    phone: "02471099688",
    address: "Tòa nhà T26 Times City, Minh Khai, Hai Bà Trưng, Hà Nội",
    website: "https://onemount.com",
    employees: "1,000 - 2,000 nhân viên",
    description: "One Mount kiến tạo hệ sinh thái công nghệ lớn nhất Việt Nam kết nối người tiêu dùng và doanh nghiệp thông qua các nền tảng VinShop, VinID và OneHousing.",
    provinceCode: "Hà Nội",
    district: "Hai Bà Trưng"
  },
  {
    companyName: "Techcombank Digital",
    fullName: "Jens Lottner",
    email: "talent@techcombank.com.vn",
    phone: "02439446368",
    address: "Tòa nhà Techcombank, Số 6 Quang Trung, Hoàn Kiếm, Hà Nội",
    website: "https://techcombank.com",
    employees: "10,000+ nhân viên",
    description: "Khối Công nghệ & Ngân hàng số Techcombank dẫn dắt xu thế chuyển đổi số tài chính với nền tảng ngân hàng lõi đám mây tiên tiến hàng đầu Châu Á.",
    provinceCode: "Hà Nội",
    district: "Hoàn Kiếm"
  },
  {
    companyName: "Tiki Corporation",
    fullName: "Trần Ngọc Thái Sơn",
    email: "recruitment@tiki.vn",
    phone: "02873058454",
    address: "Viettel Complex, 285 Cách Mạng Tháng 8, Phường 12, Quận 10, Hồ Chí Minh",
    website: "https://tiki.vn",
    employees: "1,000 - 3,000 nhân viên",
    description: "Tiki là sàn thương mại điện tử đáng tin cậy nhất Việt Nam, sở hữu hệ thống chuỗi cung ứng logistics TikiNOW giao hàng 2h độc quyền và tiên phong.",
    provinceCode: "Hồ Chí Minh",
    district: "Quận 10"
  },
  {
    companyName: "VNPT Technology",
    fullName: "Trần Hữu Quyền",
    email: "hr@vnpt-technology.vn",
    phone: "02437506666",
    address: "124 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
    website: "https://vnpt-technology.vn",
    employees: "1,000 - 2,000 nhân viên",
    description: "Đơn vị chủ lực của Tập đoàn Bưu chính Viễn thông Việt Nam trong lĩnh vực sản xuất thiết bị công nghệ cao, viễn thông, IoT và giải pháp Smart City.",
    provinceCode: "Hà Nội",
    district: "Cầu Giấy"
  }
];

// 50 vị trí việc làm chi tiết, đa dạng ngành nghề & cấp bậc
const JOBS_TEMPLATES = [
  // IT - Phần mềm (25 jobs)
  {
    title: "Senior Frontend Developer (ReactJS / TypeScript)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "3 năm",
    salary: { min: 25, max: 40, negotiable: false },
    degree: "Đại học",
    slot: 3,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Phát triển các tính năng giao diện người dùng hiệu năng cao sử dụng ReactJS, NextJS và TypeScript.</li>
  <li>Xây dựng Design System dùng chung, tối ưu hóa tốc độ tải trang Core Web Vitals.</li>
  <li>Phối hợp cùng Product Owner, Backend và UI/UX Designer để xây dựng sản phẩm chất lượng.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 3 năm kinh nghiệm lập trình Frontend với ReactJS, Redux/Zustand, Tailwind CSS.</li>
  <li>Nắm vững TypeScript, RESTful API, tối ưu hóa bundle size và SEO Web.</li>
  <li>Kỹ năng giao tiếp và làm việc nhóm tốt, tư duy giải quyết vấn đề linh hoạt.</li>
</ul>
<h3>Quyền lợi:</h3>
<ul>
  <li>Mức lương cạnh tranh 25 - 40 triệu + Thưởng KPI, tháng lương 13, 14.</li>
  <li>Chế độ làm việc linh hoạt Hybrid (2 ngày WFH/tuần), bảo hiểm sức khỏe quốc tế.</li>
</ul>`
  },
  {
    title: "Backend Engineer (NodeJS / NestJS / MongoDB)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 18, max: 30, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Thiết kế và phát triển RESTful APIs và Microservices phục vụ hàng triệu người dùng.</li>
  <li>Tối ưu hóa truy vấn MongoDB, PostgreSQL và cache layer sử dụng Redis.</li>
  <li>Đảm bảo hệ thống đạt độ sẵn sàng cao (High Availability), bảo mật và mở rộng quy mô.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 2 năm kinh nghiệm với NodeJS (ExpressJS hoặc NestJS).</li>
  <li>Thành thạo cơ sở dữ liệu MongoDB/PostgreSQL, caching với Redis, thông điệp Kafka/RabbitMQ.</li>
  <li>Có kinh nghiệm với Docker, CI/CD là một lợi thế lớn.</li>
</ul>`
  },
  {
    title: "Lập trình viên Mobile App (Flutter / Dart)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 20, max: 35, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Phát triển và bảo trì ứng dụng di động đa nền tảng iOS & Android bằng Flutter.</li>
  <li>Tích hợp các module thanh toán, bản đồ, Push Notifications và phân tích người dùng.</li>
  <li>Tối ưu hóa Animation và trải nghiệm người dùng mượt mà ở tần số quét 60/120fps.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 2 năm kinh nghiệm phát triển Flutter, hiểu sâu về State Management (Bloc, Provider).</li>
  <li>Đã có ít nhất 1 ứng dụng được publish lên Google Play hoặc App Store.</li>
</ul>`
  },
  {
    title: "Chuyên viên Kiểm thử Tự động (Automation QA / QC)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 16, max: 28, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Xây dựng và phát triển khung kiểm thử tự động (Automation Test Framework) cho Web và Mobile.</li>
  <li>Viết kịch bản test sử dụng Selenium, Cypress, Playwright hoặc Appium.</li>
  <li>Kiểm thử API với Postman/RestAssured và tích hợp vào pipeline CI/CD.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 2 năm kinh nghiệm Automation QA, thành thạo một trong các ngôn ngữ Java/Python/JS.</li>
  <li>Tư duy chất lượng tốt, cẩn thận và có kỹ năng phân tích lỗi chi tiết.</li>
</ul>`
  },
  {
    title: "DevOps / Cloud Engineer (AWS / Kubernetes)",
    category: "Công nghệ thông tin",
    level: "Trưởng phòng",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "4 năm",
    salary: { min: 35, max: 55, negotiable: false },
    degree: "Đại học",
    slot: 1,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Quản lý hạ tầng đám mây AWS/GCP, thiết lập cụm Kubernetes (EKS) chịu tải cao.</li>
  <li>Xây dựng và chuẩn hóa pipeline CI/CD tự động triển khai mã nguồn lên môi trường Production.</li>
  <li>Giám sát hiệu năng hệ thống (Monitoring & Logging) với Prometheus, Grafana, ELK Stack.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 4 năm kinh nghiệm DevOps/SRE, hiểu sâu về Docker, Kubernetes, Terraform (IaC).</li>
  <li>Ưu tiên ứng viên có chứng chỉ AWS Certified Solutions Architect hoặc CKA.</li>
</ul>`
  },
  {
    title: "Thực tập sinh Lập trình viên Web (Frontend / ReactJS)",
    category: "Công nghệ thông tin",
    level: "Thực tập",
    type: "On-site",
    time: "Thực tập",
    experiences: "Không yêu cầu",
    salary: { min: 4, max: 8, negotiable: false },
    degree: "Đại học",
    slot: 5,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Tham gia các dự án thực tế dưới sự hướng dẫn trực tiếp (1-on-1 Mentoring) từ Senior Developers.</li>
  <li>Cắt giao diện HTML/CSS, tích hợp API bằng ReactJS và thực hành chuẩn coding convention.</li>
  <li>Cơ hội trở thành nhân viên chính thức sau 3 tháng thực tập.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Sinh viên năm cuối hoặc mới tốt nghiệp chuyên ngành CNTT, Khoa học máy tính.</li>
  <li>Nắm vững kiến thức nền tảng HTML, CSS, JavaScript và cơ bản về ReactJS.</li>
  <li>Ham học hỏi, chủ động và có tinh thần trách nhiệm cao.</li>
</ul>`
  },
  {
    title: "UI/UX Designer (Figma / Web & Mobile Product)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 18, max: 30, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Nghiên cứu hành vi người dùng, xây dựng User Flow, Wireframe và Prototype trên Figma.</li>
  <li>Thiết kế giao diện người dùng (UI) cho các ứng dụng Web và Mobile trực quan, hiện đại.</li>
  <li>Xây dựng và mở rộng hệ thống Design System chuẩn hóa toàn công ty.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Từ 2 năm kinh nghiệm UI/UX, thành thạo công cụ Figma, có Portfolio dự án ấn tượng.</li>
  <li>Có tư duy thẩm mỹ hiện đại, hiểu biết về UX Research và Design Thinking.</li>
</ul>`
  },
  {
    title: "Kỹ sư Trí tuệ Nhân tạo & Xử lý Dữ liệu (AI / NLP Engineer)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 28, max: 45, negotiable: false },
    degree: "Thạc sĩ",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Nghiên cứu và ứng dụng các mô hình ngôn ngữ lớn (LLM, RAG, Text Embeddings) vào sản phẩm.</li>
  <li>Xây dựng pipeline xử lý dữ liệu phi cấu trúc, tự động bóc tách thực thể (NER, OCR).</li>
  <li>Tối ưu hóa mô hình AI và triển khai inference với độ trễ thấp trên môi trường Production.</li>
</ul>
<h3>Yêu cầu ứng viên:</h3>
<ul>
  <li>Thành thạo Python, PyTorch/TensorFlow, Hugging Face, vector database (Qdrant, Pinecone).</li>
  <li>Có nền tảng toán học, xác suất thống kê và thuật toán máy học vững vàng.</li>
</ul>`
  },
  {
    title: "Fullstack Developer (Python / Django / ReactJS)",
    category: "Công nghệ thông tin",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "3 năm",
    salary: { min: 22, max: 38, negotiable: false },
    degree: "Đại học",
    slot: 3,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Phát triển các module chức năng cả Backend (Python/Django) và Frontend (ReactJS).</li>
  <li>Thiết kế cơ sở dữ liệu PostgreSQL, tối ưu hiệu năng các API nghiệp vụ phức tạp.</li>
  <li>Tham gia review code và đóng góp ý tưởng cải tiến kiến trúc phần mềm.</li>
</ul>
<h3>Yêu cầu:</h3>
<ul>
  <li>Thành thạo Python (Django/FastAPI) và JavaScript/TypeScript (ReactJS).</li>
  <li>Nắm vững Git, Docker và quy trình phát triển Agile/Scrum.</li>
</ul>`
  },
  {
    title: "Tech Lead / Quản lý Kỹ thuật Dự án Phần mềm",
    category: "Công nghệ thông tin",
    level: "Quản lý",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "5 năm",
    salary: { min: 45, max: 70, negotiable: true },
    degree: "Đại học",
    slot: 1,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Định hướng kiến trúc tổng thể hệ thống, lựa chọn stack công nghệ tối ưu cho dự án.</li>
  <li>Quản lý và dẫn dắt đội ngũ 15-20 kỹ sư phần mềm, lập kế hoạch Sprint và phân chia task.</li>
  <li>Chịu trách nhiệm về tiến độ, chất lượng mã nguồn và độ ổn định của hệ thống vận hành.</li>
</ul>
<h3>Yêu cầu:</h3>
<ul>
  <li>Tối thiểu 5 năm kinh nghiệm trong ngành phần mềm, có ít nhất 2 năm ở vị trí Team Lead / Tech Lead.</li>
  <li>Tư duy giải pháp hệ thống phân tán (Distributed Systems), kỹ năng lãnh đạo xuất sắc.</li>
</ul>`
  },

  // Kinh doanh & Bán hàng (10 jobs)
  {
    title: "Chuyên viên Kinh doanh B2B (Khách hàng Doanh nghiệp)",
    category: "Kinh doanh & Bán hàng",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "1 năm",
    salary: { min: 12, max: 25, negotiable: false },
    degree: "Đại học",
    slot: 4,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Tìm kiếm, tiếp cận và giới thiệu các giải pháp phần mềm/dịch vụ chuyển đổi số tới doanh nghiệp.</li>
  <li>Đàm phán, thương lượng hợp đồng và hỗ trợ khách hàng trong suốt quá trình triển khai.</li>
  <li>Xây dựng mối quan hệ bền vững với các đối tác chiến lược và hoàn thành chỉ tiêu doanh số.</li>
</ul>
<h3>Yêu cầu:</h3>
<ul>
  <li>Kỹ năng giao tiếp, đàm phán và thuyết phục tự tin, hoạt ngôn.</li>
  <li>Đam mê kinh doanh, chịu được áp lực doanh số và có tinh thần cầu tiến cao.</li>
</ul>`
  },
  {
    title: "Trưởng phòng Kinh doanh Khu vực (Sales Manager)",
    category: "Kinh doanh & Bán hàng",
    level: "Trưởng phòng",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "3 năm",
    salary: { min: 30, max: 50, negotiable: true },
    degree: "Đại học",
    slot: 1,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Xây dựng chiến lược kinh doanh và phát triển mạng lưới khách hàng khu vực phụ trách.</li>
  <li>Quản lý, đào tạo và truyền lửa cho đội ngũ kinh doanh đạt mục tiêu doanh thu đề ra.</li>
  <li>Phân tích thị trường, đối thủ cạnh tranh và tham mưu cho Ban Giám đốc các giải pháp đột phá.</li>
</ul>`
  },
  {
    title: "Nhân viên Chăm sóc Khách hàng & Hỗ trợ Kỹ thuật",
    category: "Kinh doanh & Bán hàng",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "Không yêu cầu",
    salary: { min: 8, max: 14, negotiable: false },
    degree: "Không yêu cầu",
    slot: 5,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Tiếp nhận cuộc gọi và tin nhắn của khách hàng, giải đáp thắc mắc và hướng dẫn sử dụng sản phẩm.</li>
  <li>Ghi nhận khiếu nại, phối hợp cùng phòng ban kỹ thuật xử lý sự cố nhanh chóng.</li>
  <li>Khảo sát mức độ hài lòng và duy trì chất lượng dịch vụ chuẩn 5 sao.</li>
</ul>`
  },
  {
    title: "Thực tập sinh Kinh doanh (Sales Intern có lương)",
    category: "Kinh doanh & Bán hàng",
    level: "Thực tập",
    type: "On-site",
    time: "Thực tập",
    experiences: "Không yêu cầu",
    salary: { min: 3, max: 6, negotiable: false },
    degree: "Đại học",
    slot: 6,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Hỗ trợ đội ngũ kinh doanh tìm kiếm thông tin khách hàng tiềm năng.</li>
  <li>Thực hiện các cuộc gọi tư vấn dịch vụ và học hỏi quy trình bán hàng chuyên nghiệp.</li>
</ul>`
  },

  // Marketing & Truyền thông (8 jobs)
  {
    title: "Chuyên viên Digital Marketing (Google Ads / Facebook Ads)",
    category: "Marketing & Truyền thông",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 14, max: 22, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Lên kế hoạch và trực tiếp vận hành các chiến dịch quảng cáo Google Ads, Meta Ads, TikTok Ads.</li>
  <li>Theo dõi, đo lường các chỉ số hiệu quả CPA, CPL, ROAS và tối ưu hóa chuyển đổi.</li>
  <li>A/B testing hình ảnh, thông điệp quảng cáo và trang đích (Landing Page).</li>
</ul>`
  },
  {
    title: "Content Marketing Creator (Sáng tạo nội dung & Copywriting)",
    category: "Marketing & Truyền thông",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "1 năm",
    salary: { min: 10, max: 16, negotiable: false },
    degree: "Đại học",
    slot: 3,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Sáng tạo nội dung bài viết chuẩn SEO, bài PR báo chí và kịch bản video TikTok/YouTube.</li>
  <li>Xây dựng và phát triển nội dung đa kênh Fanpage, Website, LinkedIn và Email Marketing.</li>
</ul>`
  },
  {
    title: "Trưởng nhóm Marketing (Marketing Lead / Brand Manager)",
    category: "Marketing & Truyền thông",
    level: "Trưởng phòng",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "4 năm",
    salary: { min: 28, max: 45, negotiable: true },
    degree: "Đại học",
    slot: 1,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Xây dựng chiến lược truyền thông thương hiệu và tiếp thị tổng thể cho các dòng sản phẩm mũi nhọn.</li>
  <li>Quản lý ngân sách tiếp thị và điều phối hoạt động của team Digital, Content, PR và Design.</li>
</ul>`
  },

  // Tài chính & Kế toán (4 jobs)
  {
    title: "Kế toán tổng hợp (General Accountant)",
    category: "Tài chính & Kế toán",
    level: "Nhân viên",
    type: "On-site",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 12, max: 18, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Kiểm tra, đối chiếu số liệu các nghiệp vụ kế toán phát sinh và hạch toán vào phần mềm MISA.</li>
  <li>Lập báo cáo tài chính, báo cáo thuế GTGT, TNCN, TNDN theo quý và năm đúng hạn.</li>
  <li>Theo dõi công nợ khách hàng, đối tác và quản lý dòng tiền thu chi của doanh nghiệp.</li>
</ul>`
  },
  {
    title: "Chuyên viên Phân tích Tài chính Doanh nghiệp (Financial Analyst)",
    category: "Tài chính & Kế toán",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "2 năm",
    salary: { min: 18, max: 30, negotiable: false },
    degree: "Đại học",
    slot: 1,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Xây dựng mô hình tài chính dự báo doanh thu, chi phí và định giá dự án đầu tư.</li>
  <li>Lập báo cáo phân tích hiệu quả hoạt động kinh doanh định kỳ gửi Ban Điều hành.</li>
</ul>`
  },

  // Nhân sự & Hành chính (3 jobs)
  {
    title: "Chuyên viên Tuyển dụng Nhân sự Công nghệ (IT Recruiter)",
    category: "Nhân sự & Hành chính",
    level: "Nhân viên",
    type: "Hybrid",
    time: "Toàn thời gian",
    experiences: "1 năm",
    salary: { min: 12, max: 20, negotiable: false },
    degree: "Đại học",
    slot: 2,
    description: `<h3>Mô tả công việc:</h3>
<ul>
  <li>Tìm kiếm (Headhunting), sàn lọc hồ sơ và phỏng vấn các vị trí lập trình viên IT, QA, DevOps.</li>
  <li>Xây dựng nguồn ứng viên (Talent Pool) và chăm sóc trải nghiệm ứng viên chuyên nghiệp.</li>
  <li>Tham gia tổ chức các ngày hội việc làm và chương trình hợp tác với các trường đại học.</li>
</ul>`
  }
];

// Danh sách các ngành nghề chính thức để đảm bảo đồng bộ hệ thống
const INDUSTRIES_DATA = [
  "Công nghệ thông tin",
  "Kinh doanh & Bán hàng",
  "Marketing & Truyền thông",
  "Tài chính & Kế toán",
  "Nhân sự & Hành chính",
  "Thiết kế & Đồ họa",
  "Dịch vụ Khách hàng",
  "Quản lý & Điều hành"
];

async function seedDatabase() {
  console.log("🚀 Bắt đầu quá trình tạo dữ liệu mẫu (10 Nhà tuyển dụng & 50 Việc làm)...");
  await connectDB();

  // 1. Đồng bộ danh mục ngành nghề (Industry)
  console.log("📂 Đang kiểm tra và đồng bộ danh mục ngành nghề...");
  for (const indName of INDUSTRIES_DATA) {
    const exists = await Industry.findOne({ name: { $regex: new RegExp(`^${indName}$`, 'i') } });
    if (!exists) {
      await Industry.create({ name: indName });
    }
  }
  console.log("✅ Đã chuẩn hóa danh mục ngành nghề");

  // 2. Tạo 10 Nhà tuyển dụng & Tài khoản Công ty
  console.log("🏢 Đang tạo 10 Nhà tuyển dụng uy tín...");
  const salt = await bcrypt.genSalt(10);
  const defaultPassword = await bcrypt.hash("admin123", salt);

  const createdRecruiters = [];

  for (const rData of RECRUITERS_DATA) {
    // Kiểm tra xem Company đã tồn tại chưa
    let company = await Company.findOne({ email: rData.email });
    if (!company) {
      company = await Company.create({
        fullName: rData.fullName,
        companyName: rData.companyName,
        email: rData.email,
        password: defaultPassword,
        role: "recruiter",
        verified: true
      });
    }

    // Kiểm tra Recruiter profile
    let recruiter = await Recruiter.findOne({ email: rData.email });
    if (!recruiter) {
      recruiter = await Recruiter.create({
        companyId: company._id,
        companyName: rData.companyName,
        namemanage: rData.fullName,
        phone: rData.phone,
        email: rData.email,
        description: rData.description,
        address: rData.address,
        website: rData.website,
        employees: rData.employees,
        logo: ""
      });
    }

    createdRecruiters.push({ company, recruiter, provinceCode: rData.provinceCode, district: rData.district });
  }

  console.log(`✅ Đã sẵn sàng ${createdRecruiters.length} Nhà tuyển dụng`);

  // 3. Tạo 50 việc làm chất lượng cao
  console.log("💼 Đang tạo 50 tin tuyển dụng chất lượng cao...");

  // Xóa bớt các job cũ không có recruiter hoặc giữ nguyên
  const currentJobCount = await Job.countDocuments();
  console.log(`Hiện tại đang có ${currentJobCount} jobs trong DB.`);

  const jobsToInsert = [];
  const TARGET_JOBS = 50;

  for (let i = 0; i < TARGET_JOBS; i++) {
    // Chọn template xoay vòng
    const tpl = JOBS_TEMPLATES[i % JOBS_TEMPLATES.length];
    // Chọn recruiter xoay vòng
    const recInfo = createdRecruiters[i % createdRecruiters.length];

    // Biến tấu tiêu đề một chút nếu lặp lại template để job phong phú
    let jobTitle = tpl.title;
    if (i >= JOBS_TEMPLATES.length) {
      const suffixes = ["(Cấp bách)", "[Thu nhập hấp dẫn]", "(Hot)", "- Thưởng gia nhập", "(Mới)"];
      jobTitle = `${tpl.title} ${suffixes[i % suffixes.length]}`;
    }

    // Thời hạn nộp hồ sơ: 30 - 60 ngày tới
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 30 + (i % 30));

    jobsToInsert.push({
      title: jobTitle,
      description: tpl.description,
      salary: tpl.salary,
      category: tpl.category,
      level: tpl.level,
      type: tpl.type,
      experiences: tpl.experiences,
      time: tpl.time,
      provinceCode: recInfo.provinceCode,
      district: recInfo.district,
      recruiter: recInfo.recruiter._id,
      company: recInfo.company._id,
      slot: tpl.slot,
      degree: tpl.degree,
      visible: true,
      deadline: deadline,
      createdAt: new Date(Date.now() - (i * 3600 * 1000 * 12)) // Phân bổ thời gian đăng hợp lý
    });
  }

  // Insert vào DB
  const insertedJobs = await Job.insertMany(jobsToInsert);
  console.log(`🎉 Thành công chèn thêm ${insertedJobs.length} công việc vào cơ sở dữ liệu!`);

  const totalJobs = await Job.countDocuments();
  const totalRecruiters = await Recruiter.countDocuments();
  const totalCompanies = await Company.countDocuments();

  console.log("==========================================");
  console.log(`📊 TỔNG KẾT DỮ LIỆU HIỆN CÓ:`);
  console.log(`- Tổng số Nhà tuyển dụng (Recruiters): ${totalRecruiters}`);
  console.log(`- Tổng số Tài khoản Doanh nghiệp (Companies): ${totalCompanies}`);
  console.log(`- Tổng số Việc làm (Jobs): ${totalJobs}`);
  console.log("==========================================");

  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("❌ Lỗi khi tạo dữ liệu:", err);
  process.exit(1);
});
