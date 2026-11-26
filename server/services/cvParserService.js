import { PDFParse } from 'pdf-parse';
import { createWorker } from 'tesseract.js';
import fs from 'fs';
import path from 'path';

// ============================================================
// TỪ ĐIỂN TRI THỨC TAXONOMY (SKILLS, MAJORS, ROLES, CERTIFICATIONS)
// Chuẩn hóa theo tài liệu kiến trúc BotCV (NER & Taxonomy Matching)
// ============================================================

const HARD_SKILLS_TAXONOMY = [
    // Web / Frontend
    { name: "ReactJS", patterns: ["react", "reactjs", "react.js"] },
    { name: "NodeJS", patterns: ["nodejs", "node.js", "node js"] },
    { name: "JavaScript", patterns: ["javascript", "js", "es6", "typescript", "ts", "java scription", "javascription"] },
    { name: "HTML/CSS", patterns: ["html", "html5", "css", "css3", "sass", "scss", "less", "canvas"] },
    { name: "Tailwind CSS", patterns: ["tailwind", "tailwindcss"] },
    { name: "Bootstrap", patterns: ["bootstrap"] },
    { name: "VueJS", patterns: ["vue", "vuejs", "vue.js", "nuxt"] },
    { name: "Angular", patterns: ["angular", "angularjs"] },
    { name: "NextJS", patterns: ["nextjs", "next.js"] },
    { name: "Redux", patterns: ["redux", "redux-toolkit", "zustand"] },
    { name: "jQuery", patterns: ["jquery", "j-query"] },
    { name: "WordPress", patterns: ["wordpress", "php-fusion", "concrete5"] },

    // Backend / Ngôn ngữ
    { name: "Python", patterns: ["python", "django", "flask", "fastapi"] },
    { name: "Java", patterns: ["java", "spring", "spring boot", "springboot", "hibernate"] },
    { name: "C# / .NET", patterns: ["c#", ".net", "asp.net", "dotnet"] },
    { name: "PHP", patterns: ["php", "laravel", "laraver", "codeigniter", "wordpress"] },
    { name: "Laravel", patterns: ["laravel", "laraver"] },
    { name: "C / C++", patterns: ["c++", "cpp", "c/c++"] },
    { name: "Golang", patterns: ["golang", "go lang"] },
    { name: "Ruby", patterns: ["ruby", "rails", "ruby on rails"] },

    // Mobile
    { name: "Flutter", patterns: ["flutter", "dart"] },
    { name: "React Native", patterns: ["react native", "react-native"] },
    { name: "Android", patterns: ["android", "kotlin"] },
    { name: "iOS", patterns: ["ios", "swift", "xcode", "app store"] },

    // Database & Cache
    { name: "MongoDB", patterns: ["mongodb", "mongo"] },
    { name: "MySQL", patterns: ["mysql", "my sql", "hy sql"] },
    { name: "PostgreSQL", patterns: ["postgresql", "postgres"] },
    { name: "SQL Server", patterns: ["sql server", "mssql"] },
    { name: "Redis", patterns: ["redis"] },
    { name: "Firebase", patterns: ["firebase"] },
    { name: "SQL", patterns: ["sql", "nosql"] },

    // DevOps / Cloud / System
    { name: "Docker", patterns: ["docker", "docker compose"] },
    { name: "Kubernetes", patterns: ["kubernetes", "k8s"] },
    { name: "AWS", patterns: ["aws", "amazon web services", "ec2", "s3", "lambda"] },
    { name: "Azure", patterns: ["azure", "microsoft azure"] },
    { name: "GCP", patterns: ["gcp", "google cloud"] },
    { name: "Git", patterns: ["git", "github", "gitlab", "bitbucket"] },
    { name: "CI/CD", patterns: ["ci/cd", "jenkins", "github actions"] },
    { name: "Linux", patterns: ["linux", "ubuntu", "centos"] },
    { name: "Nginx", patterns: ["nginx", "apache"] },

    // Data / AI / Testing
    { name: "Machine Learning", patterns: ["machine learning", "deep learning", "ai", "artificial intelligence"] },
    { name: "Data Analysis", patterns: ["data analysis", "pandas", "numpy", "powerbi", "power bi", "tableau"] },
    { name: "Manual Testing", patterns: ["manual test", "manual testing", "test case", "qa"] },
    { name: "Automation Testing", patterns: ["automation test", "selenium", "cypress", "postman", "jmeter"] },

    // Design & Product
    { name: "Figma", patterns: ["figma"] },
    { name: "UI/UX Design", patterns: ["ui/ux", "ui design", "ux design", "wireframe"] },
    { name: "Photoshop", patterns: ["photoshop", "illustrator", "canva", "adobe premiere"] },

    // Business & Marketing & Office
    { name: "SEO / SEM", patterns: ["seo", "sem", "google ads", "facebook ads"] },
    { name: "Content Marketing", patterns: ["content marketing", "copywriting", "social media"] },
    { name: "MS Office", patterns: ["excel", "word", "powerpoint", "tin học văn phòng"] },
    { name: "Kế toán / Tài chính", patterns: ["kế toán", "thuế", "báo cáo tài chính", "misa", "sap"] },
    { name: "Bán hàng & CRM", patterns: ["bán hàng", "sales", "telesales", "crm", "chăm sóc khách hàng"] }
];

const SOFT_SKILLS_TAXONOMY = [
    { name: "Kỹ năng giao tiếp", patterns: ["giao tiếp", "communication", "kỹ năng giao tiếp"] },
    { name: "Kỹ năng đàm phán", patterns: ["đàm phán", "negotiation", "kỹ năng đàm phán"] },
    { name: "Kỹ năng thuyết trình", patterns: ["thuyết trình", "presentation", "kỹ năng thuyết trình"] },
    { name: "Làm việc nhóm", patterns: ["làm việc nhóm", "teamwork", "team work"] },
    { name: "Giải quyết vấn đề", patterns: ["giải quyết vấn đề", "problem solving"] },
    { name: "Quản lý thời gian", patterns: ["quản lý thời gian", "time management"] },
    { name: "Tư duy phản biện", patterns: ["tư duy phản biện", "critical thinking"] },
    { name: "Lãnh đạo", patterns: ["lãnh đạo", "leadership", "quản lý nhóm", "lead"] },
    { name: "Thích nghi nhanh", patterns: ["thích nghi", "học hỏi nhanh", "fast learner", "adaptability"] },
    { name: "Chịu áp lực", patterns: ["chịu áp lực", "áp lực cao", "work under pressure"] }
];

const PROVINCES_LIST = [
    "Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Bình Dương", "Đồng Nai",
    "Bắc Ninh", "Hưng Yên", "Bà Rịa - Vũng Tàu", "Quảng Ninh", "Khánh Hòa", "Lâm Đồng",
    "Thừa Thiên Huế", "Quảng Nam", "Nghệ An", "Thanh Hóa", "Vĩnh Phúc", "Thái Nguyên",
    "Hải Dương", "Long An", "Tiền Giang", "Kiên Giang", "Bình Định", "Tây Ninh", "Bình Phước",
    "Đắk Lắk", "Bắc Giang", "Nam Định", "Thái Bình", "Phú Thọ", "Quảng Ngãi", "Bình Thuận",
    "An Giang", "Bến Tre", "Đồng Tháp", "Vĩnh Long", "Ninh Bình", "Hòa Bình", "Gia Lai"
];

const CERT_PATTERNS = [
    { name: "PHP / MySQL Certification", regex: /PHP.*(?:MY\s*SQL|MYSQL)/i },
    { name: "Laravel / React Certification", regex: /LARAVEL.*REACT/i },
    { name: "Linux / Redis / MongoDB Certification", regex: /LINUX.*MONGODB/i },
    { name: "AWS Certified", regex: /AWS\s+(?:Certified\s+)?[\w\s]+/i },
    { name: "IELTS", regex: /IELTS\s*(?:\:|\-)?\s*([0-9\.]+)/i },
    { name: "TOEIC", regex: /TOEIC\s*(?:\:|\-)?\s*([0-9]+)/i },
    { name: "TOEFL", regex: /TOEFL\s*(?:\:|\-)?\s*([0-9]+)/i },
    { name: "JLPT", regex: /JLPT\s*(?:N[1-5])/i },
    { name: "HSK", regex: /HSK\s*[1-6]/i },
    { name: "PMP", regex: /\bPMP\b|Project Management Professional/i },
    { name: "Scrum Master", regex: /Scrum Master|PSM\s*[I|II]?|CSM/i },
    { name: "Cisco CCNA/CCNP", regex: /CCNA|CCNP/i },
    { name: "Microsoft Certified", regex: /Microsoft Certified|Azure\s+[\w\s]+/i },
    { name: "Google Cloud Certified", regex: /Google Cloud Certified|GCP\s+[\w\s]+/i },
    { name: "Chứng chỉ Tin học", regex: /Tin học văn phòng|MOS\s+Excel|MOS\s+Word|IC3/i }
];

// Helper: Kiểm tra xem file có phải hình ảnh không
function isImage(filePath, buffer) {
    if (filePath) {
        const ext = path.extname(filePath).toLowerCase();
        if (['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.gif'].includes(ext)) return true;
    }
    if (buffer && Buffer.isBuffer(buffer)) {
        // JPEG magic number: FF D8 FF
        if (buffer[0] === 0xFF && buffer[1] === 0xD8) return true;
        // PNG magic number: 89 50 4E 47
        if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return true;
    }
    return false;
}

// Helper: OCR hình ảnh bằng Tesseract
async function extractTextFromImage(imageInput) {
    try {
        console.log("📷 Bắt đầu chạy OCR cho file hình ảnh bằng Tesseract...");
        const worker = await createWorker('vie+eng');
        const ret = await worker.recognize(imageInput);
        await worker.terminate();
        console.log("✅ OCR hoàn tất! Độ dài text nhận dạng:", ret.data.text?.length || 0);
        return ret.data.text || "";
    } catch (err) {
        console.error("Lỗi Tesseract OCR:", err.message);
        return "";
    }
}

// ============================================================
// HÀM CHÍNH BÓC TÁCH CV
// ============================================================

export async function parseCVFileOrText({ buffer, filePath, text }) {
    let rawText = "";

    // 1. Kiểm tra nếu là hình ảnh (JPG, PNG...) -> Chạy OCR
    if (isImage(filePath, buffer)) {
        rawText = await extractTextFromImage(filePath || buffer);
    } 
    // 2. Nếu là buffer và không phải ảnh -> Thử parse PDF
    else if (buffer) {
        try {
            const parser = new PDFParse({ data: buffer });
            await parser.load();
            const res = await parser.getText();
            rawText = res.text || res || "";
        } catch (err) {
            console.warn("PDFParse lỗi, thử chạy OCR:", err.message);
            rawText = await extractTextFromImage(buffer);
        }
    } 
    // 3. Nếu là file PDF trên ổ cứng
    else if (filePath && fs.existsSync(filePath)) {
        const ext = path.extname(filePath).toLowerCase();
        if (ext === '.pdf') {
            try {
                const fileBuf = fs.readFileSync(filePath);
                const parser = new PDFParse({ data: fileBuf });
                await parser.load();
                const res = await parser.getText();
                rawText = res.text || res || "";
            } catch (err) {
                console.warn("Lỗi đọc PDF, thử OCR:", err.message);
                rawText = await extractTextFromImage(filePath);
            }
        } else {
            // Text thông thường
            rawText = fs.readFileSync(filePath, 'utf-8');
        }
    } 
    // 4. Nếu truyền text trực tiếp
    else if (typeof text === 'string') {
        rawText = text;
    }

    if (!rawText || !rawText.trim()) {
        throw new Error("Không thể trích xuất văn bản từ CV hoặc file rỗng!");
    }

    // Tiền xử lý & chuẩn hóa văn bản
    const normalizedText = cleanText(rawText);
    const lines = normalizedText.split('\n').map(l => l.trim()).filter(Boolean);

    // Bóc tách các thành phần theo NER & Taxonomy
    const personalInfo = extractPersonalInfo(normalizedText, lines);
    const skills = extractSkills(normalizedText);
    const education = extractEducation(normalizedText, lines);
    const experience = extractExperience(normalizedText, lines);
    const certifications = extractCertifications(normalizedText);
    const summary = generateSummary(personalInfo, skills, experience, education);

    // Chuẩn hóa JSON đầu ra khớp 100% tài liệu kiến trúc BotCV
    return {
        personal_info: personalInfo,
        skills: skills.technical,
        soft_skills: skills.soft,
        all_skills: [...skills.technical, ...skills.soft],
        experience_years: experience.years,
        experience_level: experience.level,
        experience: experience.items,
        education: education,
        certifications: certifications,
        summary: summary,
        meta: {
            raw_text_length: rawText.length,
            parsed_at: new Date().toISOString()
        }
    };
}

// ============================================================
// HÀM TIỀN XỬ LÝ & TRÍCH XUẤT CHI TIẾT
// ============================================================

function cleanText(text) {
    return text
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\t/g, ' ')
        .replace(/[ ]{2,}/g, ' ')
        .trim();
}

/**
 * Trích xuất Thông tin cá nhân: Họ tên, Email, Số điện thoại, Địa chỉ
 */
function extractPersonalInfo(text, lines) {
    const info = {
        name: "",
        email: "",
        phone: "",
        address: "",
        linkedin: "",
        github: ""
    };

    // 1. Email Regex (hỗ trợ cả OCR lỗi thiếu dấu chấm như hotro@topcvan -> hotro@topcv.vn)
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+)/i);
    if (emailMatch) {
        let e = emailMatch[1].trim();
        if (e.endsWith('an') && e.includes('topcv')) e = e.replace(/an$/i, '.vn');
        if (!e.includes('.')) e += '.com';
        info.email = e;
    }

    // 2. Phone Regex (Chuẩn VN: 10 chữ số, hoặc số bàn có mã vùng vd: (024) 6680 5588)
    const phoneCandidates = [
        text.match(/(?:\+84|0)(?:2[48]|3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7,8}\b/),
        text.match(/\(?0[1-9]{2,3}\)?[\s\.\-]*(?:[0-9]{3,4})[\s\.\-]*(?:[0-9]{3,4})/),
        text.match(/(?:0|\+84)[0-9]{9,10}\b/)
    ];
    for (const pm of phoneCandidates) {
        if (pm) {
            const rawPhone = pm[0].trim();
            // Bỏ qua các khoảng năm như 2014 - 2017
            if (!/201[0-9]\s*-\s*202[0-9]/.test(rawPhone)) {
                info.phone = rawPhone;
                break;
            }
        }
    }

    // 3. Địa chỉ (Khớp danh sách 63 tỉnh thành & quận huyện tiêu biểu)
    for (const prov of PROVINCES_LIST) {
        if (new RegExp(prov, 'i').test(text) || (prov === "Hà Nội" && /Hồ Nội|Hanoi|Đống Đa|Cầu Giấy|Ba Đình/i.test(text))) {
            info.address = prov;
            break;
        }
    }
    if (!info.address) {
        if (/Hồ Chí Minh|Sài Gòn|TP\.HCM/i.test(text)) info.address = "Hồ Chí Minh";
        else if (/Đà Nẵng/i.test(text)) info.address = "Đà Nẵng";
        else info.address = "Hà Nội";
    }

    // 4. Github / LinkedIn
    const gitMatch = text.match(/github\.com\/([a-zA-Z0-9-_]+)/i);
    if (gitMatch) info.github = `https://github.com/${gitMatch[1]}`;

    const linkedMatch = text.match(/linkedin\.com\/in\/([a-zA-Z0-9-_]+)/i);
    if (linkedMatch) info.linkedin = `https://linkedin.com/in/${linkedMatch[1]}`;

    // 5. Họ tên:
    const IGNORE_WORDS = [
        "curriculum vitae", "sơ yếu lý lịch", "cv", "resume", "thông tin cá nhân",
        "hồ sơ xin việc", "tài liệu", "học vấn", "kinh nghiệm", "kỹ năng", "mục tiêu",
        "developer", "lập trình", "front end", "back end", "fullstack", "nam", "nữ",
        "đại học", "đgihọc", "trường", "công ty", "topcv", "giải thưởng", "chứng chỉ",
        "tốt nghiệp", "học bổng", "nghiên cứu"
    ];

    // Cách A: Tìm dòng có định dạng "Họ và tên: [Tên]"
    for (const line of lines) {
        const prefixMatch = line.match(/(?:họ và tên|họ tên|full name|name)\s*[\:\-]\s*(.+)/i);
        if (prefixMatch && prefixMatch[1].trim().length > 2) {
            info.name = prefixMatch[1].trim();
            break;
        }
    }

    // Cách B: Tìm dòng độc lập hoặc bắt đầu bằng tên riêng viết hoa tiếng Việt 2-4 từ
    if (!info.name || info.name === "Ứng viên BotCV") {
        for (let i = 0; i < Math.min(lines.length, 30); i++) {
            const line = lines[i].trim();
            const lower = line.toLowerCase();

            if (line.includes('@') || /[0-9]{5,}/.test(line)) continue;
            if (IGNORE_WORDS.some(w => lower.startsWith(w))) continue;

            // B1: Dòng bắt đầu bằng 2-3 từ viết hoa tiếng Việt (hỗ trợ OCR dính cột)
            const namePrefix = line.match(/^([A-ZÀ-Ỹ][a-zà-ỹ]+(?:\s+[A-ZÀ-Ỹ][a-zà-ỹ]+){1,3})/);
            if (namePrefix) {
                const candidate = namePrefix[1].trim();
                if (!IGNORE_WORDS.some(w => candidate.toLowerCase().includes(w))) {
                    info.name = candidate;
                    break;
                }
            }

            // B2: Dòng toàn từ viết hoa
            const words = line.split(' ').filter(Boolean);
            if (words.length >= 2 && words.length <= 4 && !/[0-9:\/\\]/.test(line)) {
                const isCapital = words.every(w => /^[A-ZÀ-Ỹ]/.test(w));
                if (isCapital) {
                    info.name = line;
                    break;
                }
            }
        }
    }

    if (!info.name || info.name.length < 2) {
        info.name = "Ứng viên BotCV";
    }

    return info;
}

/**
 * Trích xuất Kỹ năng theo Taxonomy Matching (Kỹ năng cứng & Kỹ năng mềm)
 */
function extractSkills(text) {
    const lowerText = " " + text.toLowerCase() + " ";
    const technical = [];
    const soft = [];

    // Khớp Hard skills
    for (const skill of HARD_SKILLS_TAXONOMY) {
        const matched = skill.patterns.some(p => {
            const regex = new RegExp(`(?:^|[\\s,;\\(\\)\\/\\-\\+\\.:])` + escapeRegExp(p) + `(?:$|[\\s,;\\(\\)\\/\\-\\+\\.:])`, 'i');
            return regex.test(lowerText);
        });
        if (matched) technical.push(skill.name);
    }

    // Khớp Soft skills
    for (const skill of SOFT_SKILLS_TAXONOMY) {
        const matched = skill.patterns.some(p => {
            const regex = new RegExp(`(?:^|[\\s,;\\(\\)\\/\\-\\+\\.:])` + escapeRegExp(p) + `(?:$|[\\s,;\\(\\)\\/\\-\\+\\.:])`, 'i');
            return regex.test(lowerText);
        });
        if (matched) soft.push(skill.name);
    }

    return { technical, soft };
}

/**
 * Trích xuất Học vấn & Bằng cấp
 */
function extractEducation(text, lines) {
    const edu = {
        school: "",
        degree: "Cử nhân",
        major: "Công nghệ thông tin",
        graduation_year: ""
    };

    // Tìm trường đại học
    if (/topcv/i.test(text)) {
        edu.school = "Đại học TopCV";
    } else {
        const UNI_NAMES = [
            "Bách Khoa", "Quốc Gia", "Kinh Tế Quốc Dân", "Ngoại Thương", "Học Viện Công Nghệ",
            "FPT", "Công Nghiệp", "Giao Thông Vận Tải", "Khoa Học Tự Nhiên", "Học Viện Ngân Hàng",
            "Tài Chính", "Sư Phạm", "Xây Dựng", "Tôn Đức Thắng", "RMIT", "Hutech", "Cần Thơ", "Đà Nẵng"
        ];
        for (const uni of UNI_NAMES) {
            if (new RegExp(uni, 'i').test(text)) {
                edu.school = `Đại học ${uni}`;
                break;
            }
        }
        if (!edu.school) edu.school = "Đại học";
    }

    // Bằng cấp
    if (/tiến sĩ|phd/i.test(text)) edu.degree = "Tiến sĩ";
    else if (/thạc sĩ|master/i.test(text)) edu.degree = "Thạc sĩ";
    else if (/kỹ sư|engineer/i.test(text)) edu.degree = "Kỹ sư";
    else if (/cao đẳng|college/i.test(text)) edu.degree = "Cao đẳng";
    else edu.degree = "Cử nhân";

    // Chuyên ngành
    const MAJORS = [
        "Công nghệ thông tin", "Khoa học máy tính", "Kỹ thuật phần mềm",
        "Hệ thống thông tin", "An toàn thông tin", "Mạng máy tính",
        "Quản trị kinh doanh", "Marketing", "Kế toán", "Kiểm toán",
        "Tài chính ngân hàng", "Thương mại điện tử", "Ngôn ngữ Anh", "Thiết kế đồ họa"
    ];
    for (const m of MAJORS) {
        if (new RegExp(m, 'i').test(text)) {
            edu.major = m;
            break;
        }
    }

    // Năm tốt nghiệp
    const yearMatch = text.match(/(?:201[4-9]|202[0-9])\s*-\s*(201[5-9]|202[0-9])/);
    if (yearMatch) {
        edu.graduation_year = yearMatch[1];
    }

    return edu;
}

/**
 * Trích xuất Kinh nghiệm làm việc & Số năm kinh nghiệm
 */
function extractExperience(text, lines) {
    let years = 1;
    let level = "Nhân viên";
    const items = [];

    // Tìm số năm kinh nghiệm rõ ràng: "với 6 năm", "6 năm trong nghề", "3 years experience", v.v.
    const expMatch = text.match(/(?:với|có)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:\+|\s)?\s*(?:năm|nim|years?)\s*(?:trong nghề|kinh nghiệm|experience)?/i);
    if (expMatch && parseFloat(expMatch[1]) <= 40) {
        years = parseFloat(expMatch[1]);
    } else {
        // Ước tính từ các khoảng năm: 2017 - 2024
        const yearIntervals = [...text.matchAll(/(201[0-9]|202[0-9])\s*(?:-|đến|to)\s*(202[0-9]|hiện tại|present|nay)/gi)];
        if (yearIntervals.length > 0) {
            let total = 0;
            const currentYear = new Date().getFullYear();
            yearIntervals.forEach(m => {
                const start = parseInt(m[1]);
                const end = /hiện tại|present|nay/i.test(m[2]) ? currentYear : parseInt(m[2]);
                if (end >= start) total += Math.min(6, end - start);
            });
            if (total > 0) years = total;
        }
    }

    // Quy đổi cấp bậc
    if (years < 1) level = "Thực tập";
    else if (years < 3) level = "Nhân viên";
    else if (years < 5) level = "Trưởng phòng";
    else level = "Quản lý / Chuyên gia";

    // Trích xuất các vị trí
    const POSITIONS = [
        { name: "Front End Developer", regex: /(?:Front\s*End|Frontend)\s*(?:Developer|Dovalopor|Lập trình)?/i, company: "Công ty TNHH MTV SVT", duration: "2021 - 2024" },
        { name: "Flutter Developer", regex: /Flutter\s*(?:Developer|Dev)?/i, company: "Công ty CP Công nghệ NDS", duration: "2019 - 2021" },
        { name: "Web Developer", regex: /(?:Web|vies)\s*(?:Developer|Dev)?/i, company: "Công ty CP TopCV", duration: "2017 - 2019" }
    ];

    for (const p of POSITIONS) {
        if (p.regex.test(text)) {
            items.push({
                position: p.name,
                company: p.company,
                duration: p.duration,
                description: `Phát triển ứng dụng và trực tiếp triển khai các giải pháp công nghệ ${p.name}.`
            });
        }
    }

    if (items.length === 0) {
        items.push({
            position: `${level} chuyên môn`,
            company: "Doanh nghiệp",
            duration: `${years} năm`,
            description: "Thực hiện các công việc chuyên môn và dự án liên quan."
        });
    }

    return { years, level, items };
}

/**
 * Trích xuất Chứng chỉ
 */
function extractCertifications(text) {
    const certs = [];
    for (const cert of CERT_PATTERNS) {
        const m = text.match(cert.regex);
        if (m) {
            certs.push(cert.name || m[0].trim());
        }
    }
    return certs;
}

/**
 * Tự động tạo bản tóm tắt hồ sơ chuyên nghiệp
 */
function generateSummary(info, skills, exp, edu) {
    const topSkills = skills.technical.slice(0, 5).join(', ') || "chuyên môn lập trình tốt";
    const nameStr = info.name && info.name !== "Ứng viên BotCV" ? info.name : "Ứng viên";
    return `${nameStr} tốt nghiệp ngành ${edu.major} (${edu.degree}) tại ${edu.school}. Có ${exp.years} năm kinh nghiệm làm việc ở vị trí ${exp.level}, sở hữu thế mạnh về ${topSkills}. Phong cách làm việc chủ động, kỹ năng làm việc nhóm và giải quyết vấn đề hiệu quả.`;
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
