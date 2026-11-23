import type { Dept, ServiceItem } from "./data";

// Placeholder content for design work only. Do not ship this.
// Real department list from the hospital's information email (Oct 2026).
// No descriptions: the email gives none, so the pages show a neutral default line.
export const MOCK_DEPARTMENTS: Dept[] = [
  { id: 1, name: "Obstetrics and Gynaecology" },
  { id: 2, name: "Fetal Medicine" },
  { id: 3, name: "Paediatrics" },
  { id: 4, name: "Dermatology and Cosmetology" },
  { id: 5, name: "Orthopaedics" },
  { id: 6, name: "Urology" },
  { id: 7, name: "Plastic Surgery" },
  { id: 8, name: "Respiratory Diseases and Pulmonology" },
  { id: 9, name: "General Medicine and General Physician Services" },
  { id: 10, name: "Gastroenterology" },
  { id: 11, name: "Laparoscopic and Minimal Access Surgery" },
  { id: 12, name: "24×7 Emergency and Trauma Care" },
];

import type { Doctor } from "./data";

export const MOCK_DOCTORS: Doctor[] = [
  { id: 1, name: "Dr. Meera Sharma", designation: "Senior Consultant, Obstetrics & Gynaecology", departmentId: 1, departmentName: "Gynaecology", experienceYears: 18, qualification: "MBBS, MS (Obstetrics & Gynaecology)", languages: ["English", "Hindi"], availableDays: ["Mon", "Tue", "Thu", "Sat"], about: "Dr. Sharma has treated women through pregnancy, delivery and menopause, with a special interest in high-risk pregnancies and minimally invasive gynaecological surgery.",
    specializations: ["High-risk pregnancy care and monitoring", "Normal and caesarean delivery", "Laparoscopic gynaecological surgery", "Management of PCOS and menstrual disorders", "Menopause and hormone health", "Antenatal and postnatal check-ups", "Treatment of fibroids and ovarian cysts", "Cancer screening for women"], highlights: ["18+ years of experience in high-risk obstetrics", "Pioneered minimally invasive gynaecology at the hospital", "Fellow of a national obstetrics and gynaecology society"],
    milestones: ["Completed 5,000+ deliveries", "Started the hospital's high-risk pregnancy clinic", "Introduced laparoscopic hysterectomy at the hospital"],
    articles: [{ title: "Preparing for a healthy pregnancy: what to know in the first trimester", source: "Srishti Health Blog" }, { title: "Understanding PCOS: symptoms, tests and treatment", source: "Srishti Health Blog" }],
    media: [{ title: "Talk: Women's health after 40" }, { title: "Interview on safe delivery practices" }], },
  { id: 2, name: "Dr. Anjali Rathore", designation: "Consultant, Gynaecology", departmentId: 1, departmentName: "Gynaecology", experienceYears: 11, qualification: "MBBS, DNB (Obstetrics & Gynaecology)", languages: ["English", "Hindi", "Rajasthani"], availableDays: ["Mon", "Wed", "Fri"],
    specializations: ["Routine pregnancy care", "Family planning and contraception", "Treatment of vaginal and urinary infections", "Adolescent gynaecology"] },
  { id: 3, name: "Dr. Kavita Joshi", designation: "Consultant, Fertility & Gynaecology", departmentId: 1, departmentName: "Gynaecology", experienceYears: 9, qualification: "MBBS, MD, Fellowship in Reproductive Medicine", languages: ["English", "Hindi"], availableDays: ["Tue", "Thu", "Sat"],
    specializations: ["Fertility assessment and counselling", "Ovulation induction", "IUI and assisted reproduction guidance", "Recurrent pregnancy loss", "Endometriosis management"] },
  { id: 4, name: "Dr. Rohan Mehta", designation: "Senior Consultant, Cardiology", departmentId: 2, departmentName: "Cardiology", experienceYears: 20, qualification: "MBBS, MD, DM (Cardiology)", languages: ["English", "Hindi"], availableDays: ["Mon", "Tue", "Wed", "Fri"],
    specializations: ["Coronary artery disease", "Heart failure management", "Hypertension and lipid disorders", "ECG, echo and stress testing", "Pacemaker follow-up", "Preventive cardiology"] },
  { id: 5, name: "Dr. Vikram Singh", designation: "Consultant, Orthopaedics", departmentId: 3, departmentName: "Orthopaedics", experienceYears: 14, qualification: "MBBS, MS (Orthopaedics)", languages: ["English", "Hindi"], availableDays: ["Mon", "Thu", "Sat"],
    specializations: ["Joint replacement surgery", "Fracture and trauma care", "Sports injuries", "Arthroscopy", "Spine and back pain"] },
  { id: 6, name: "Dr. Neha Agarwal", designation: "Consultant, Paediatrics", departmentId: 4, departmentName: "Paediatrics", experienceYears: 8, qualification: "MBBS, MD (Paediatrics)", languages: ["English", "Hindi"], availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    specializations: ["Newborn and infant care", "Child vaccination", "Growth and development checks", "Childhood asthma and allergies", "Paediatric infections"] },
  { id: 7, name: "Dr. Arjun Verma", designation: "Consultant, Neurology", departmentId: 5, departmentName: "Neurology", experienceYears: 12, qualification: "MBBS, MD, DM (Neurology)", languages: ["English", "Hindi"], availableDays: ["Wed", "Fri", "Sat"] }, // no specializations: tests the empty message
  { id: 8, name: "Dr. Sunita Gupta", designation: "Senior Consultant, General Medicine", departmentId: 6, departmentName: "General Medicine", experienceYears: 22, qualification: "MBBS, MD (Internal Medicine)", languages: ["English", "Hindi"], availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    specializations: ["Diabetes and thyroid care", "Blood pressure management", "Fever and infection treatment", "Annual health check-ups", "Management of long-term conditions", "Anaemia and nutritional disorders", "Respiratory illnesses", "Preventive health screening", "Senior citizen care", "Vaccination advice"] },
  { id: 9, name: "Dr. Imran Khan", designation: "Consultant, Gastroenterology", departmentId: 7, departmentName: "Gastroenterology", experienceYears: 10, qualification: "MBBS, MD, DM (Gastroenterology)", languages: ["English", "Hindi", "Urdu"], availableDays: ["Tue", "Thu"],
    specializations: ["Endoscopy and colonoscopy", "Liver disease management", "Acid reflux and ulcers", "Irritable bowel syndrome"] },
];

// Real catalogue from the hospital's health check-up poster (Oct 2026).
// Package prices are the poster's. Single tests have no price because the poster lists none.
const N = {
  cbc: "Complete Blood Count (CBC)", lipid: "Lipid Profile", rft: "Renal Function Test (RFT)",
  urineC: "Urine Complete Analysis", urineR: "Urine Routine Analysis", lft: "Liver Function Test (LFT)",
  sugarFP: "Blood Sugar (Fasting & Post Prandial)", fbs: "Fasting Blood Sugar (FBS)",
  ppbs: "Post Prandial Blood Sugar (PPBS)", rbs: "Random Blood Sugar", thyroid: "Thyroid Function Test",
  tsh: "TSH", psa: "PSA Total", b12: "Vitamin B12", d3: "Vitamin D3", calcium: "Calcium Total",
  hba1c: "HbA1c (Glycated Haemoglobin)", prolactin: "Serum Prolactin", amh: "AMH", lh: "LH",
  bg: "Blood Group", pap: "PAP Smear", ecg: "ECG", echo: "Echocardiography (ECHO)",
  xray: "X-Ray Chest", usgA: "USG Abdomen", usgP: "USG Pelvis",
} as const;

// Consultations and breakfast appear inside packages but are not listed as individual tests
const X = {
  physician: "Physician Consultation", surgeon: "Surgeon Consultation", dental: "Dental Consultation",
  gyn: "Gynaecologist Consultation", obg: "OBG Consultation", dietician: "Dietician Consultation",
  physio: "Physiotherapy Consultation", breakfast: "Breakfast",
} as const;

const PACKAGES: Omit<ServiceItem, "id" | "type">[] = [
  { name: "Master Health Check (Men)", audience: "Men", price: 4999,
    includes: [N.cbc, N.lipid, N.rft, N.urineC, N.lft, N.sugarFP, N.thyroid, N.psa, N.b12, N.d3, N.calcium, N.ecg, N.echo, N.xray, N.usgA, X.surgeon, X.physician, X.dental, X.breakfast] },
  { name: "Master Health Check (Women)", audience: "Women", price: 4999,
    includes: [N.cbc, N.lipid, N.rft, N.urineC, N.lft, N.sugarFP, N.thyroid, N.b12, N.d3, N.calcium, N.ecg, N.echo, N.xray, N.usgA, N.pap, X.physician, X.obg, X.dental, X.breakfast] },
  { name: "Diabetes Health Check", audience: "Men & women", price: 3000,
    includes: [N.cbc, N.lipid, N.rft, N.sugarFP, N.hba1c, N.lft, N.urineC, N.ecg, N.echo, N.xray, N.usgA, X.physio, X.dietician, X.physician, X.breakfast] },
  { name: "PCOD Basic Package", audience: "Women", price: 3000,
    includes: [N.cbc, N.fbs, N.ppbs, N.prolactin, N.amh, N.lh, N.usgP, X.gyn, X.breakfast] },
  { name: "Express Health Check (Male)", audience: "Men", price: 999,
    includes: [N.cbc, N.lft, N.rbs, N.rft, X.physician, X.dental] },
  { name: "Express Health Check (Female)", audience: "Women", price: 999,
    includes: [N.cbc, N.lft, N.rbs, N.rft, X.gyn, X.dental] },
  { name: "Executive Wellness Package (35-60 yrs)", audience: "Men & women, 35 to 60", price: 3500,
    description: "The PAP smear and the gynaecologist consultation are for women only.",
    includes: [N.sugarFP, N.rft, N.cbc, N.lipid, N.lft, N.calcium, N.tsh, N.bg, N.urineR, N.xray, N.ecg, N.usgA, N.pap, X.physician, X.gyn, X.dental, X.dietician] },
];

export const MOCK_SERVICES: ServiceItem[] = [
  ...PACKAGES.map((p, i) => ({ id: `p-${i + 1}`, type: "PACKAGE" as const, ...p })),
  ...Object.values(N).map((name, i) => ({
    id: 101 + i, type: "TEST" as const, name,
    apiType: /ECG|ECHO|X-Ray|USG/i.test(name) ? "IMAGING" : "LAB_TEST",
  })),
];


import type { Faq } from "./data";

export const MOCK_FAQS: Faq[] = [
  { id: 1, category: "Appointments", question: "How do I book an appointment online?", answer: "Choose a doctor, test or package on the booking page, pick a date and time, and confirm. Doctor appointments are confirmed straight away, and you can see them under My appointments." },
  { id: 2, category: "Appointments", question: "Can I cancel an appointment?", answer: "Yes. Open My appointments, find the booking and choose Cancel." },
  { id: 3, category: "Appointments", question: "Do I need a password to log in?", answer: "No. You log in with your mobile number and a 6-digit code sent by SMS or WhatsApp." },
  { id: 4, category: "Reports", question: "Where can I find my reports?", answer: "Reports added by the hospital appear under My reports in your account, where you can download them." },
  { id: 5, category: "Hospital", question: "Is Srishti Hospital NABH accredited?", answer: "Yes. Srishti Hospital is a 100-bedded, NABH-accredited multispecialty hospital." },
  { id: 6, category: "Emergency", question: "Is the emergency department open at night?", answer: "Yes. The Emergency Department is open 24×7, with ambulance services." },
  { id: 7, category: "Hospital", question: "Is there a pharmacy in the hospital?", answer: "Yes. There is an in-house pharmacy that is open 24×7." },
  { id: 8, category: "Hospital", question: "Where is the hospital?", answer: "F1 & F10, Central Spine, Mahal Road, Jagatpura, Jaipur, Rajasthan." },
];