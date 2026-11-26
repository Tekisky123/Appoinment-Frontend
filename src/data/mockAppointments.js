/**
 * Mock Appointments Data for ZP CEO Office Nanded
 * Includes realistic Marathi and English citizen complaints and delegations.
 */

// Anchor base time for demonstration (e.g. today starting 2:00 PM)
const now = new Date();
const baseAnchor = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0, 0);

export const INITIAL_ACTIVE_APPOINTMENTS = [
  {
    id: 'ZP-2026-0001',
    queuePosition: 1,
    estimatedTimeFormatted: '02:00 PM – 02:20 PM',
    applicantName: 'राहुल सूर्यकांत पाटील (Rahul Patil)',
    mobileNumber: '9822104523',
    reason: 'Road construction issue / रस्ता बांधकाम समस्या',
    category: 'infrastructure',
    details: 'लोहा ते कंधार दरम्यान मुख्य रस्त्याचे काम ६ महिन्यांपासून रखडलेले आहे. शालेय विद्यार्थी व रुग्णवाहिकांना मोठा त्रास होत आहे.',
    location: 'Loha (लोहा)',
    taluka: 'Loha',
    village: 'Malaakoli',
    submittedAt: new Date(baseAnchor.getTime() - 45 * 60000).toISOString(),
    status: 'ACTIVE',
  },
  {
    id: 'ZP-2026-0002',
    queuePosition: 2,
    estimatedTimeFormatted: '02:20 PM – 02:40 PM',
    applicantName: 'समीर रहीम खान (Sameer Khan)',
    mobileNumber: '9421345678',
    reason: 'Water supply complaint / पाणी पुरवठा तक्रार',
    category: 'water_supply',
    details: 'जलजीवन मिशन अंतर्गत गावाला पिण्याच्या पाण्याची पाईपलाईन टाकण्यात आली परंतु गेल्या ३ आठवड्यांपासून पाणी पुरवठा बंद आहे.',
    location: 'Nanded Rural (नांदेड ग्रामीण)',
    taluka: 'Nanded',
    village: 'Tuppa',
    submittedAt: new Date(baseAnchor.getTime() - 35 * 60000).toISOString(),
    status: 'ACTIVE',
  },
  {
    id: 'ZP-2026-0003',
    queuePosition: 3,
    estimatedTimeFormatted: '02:40 PM – 03:00 PM',
    applicantName: 'सुनीता बाबाराव देशमुख (Sunita Deshmukh)',
    mobileNumber: '9970891234',
    reason: 'Anganwadi grant & nutrition / अंगणवाडी पोषण आहार',
    category: 'child_welfare',
    details: 'अंगणवाडी इमारतीच्या छताची गळती दुरुस्ती व मुलांसाठी शुद्ध पिण्याचे पाणी युनिट बसविणेबाबत निवेदन.',
    location: 'Kinwat (किनवट)',
    taluka: 'Kinwat',
    village: 'Bodadi BK',
    submittedAt: new Date(baseAnchor.getTime() - 20 * 60000).toISOString(),
    status: 'ACTIVE',
  },
  {
    id: 'ZP-2026-0004',
    queuePosition: 4,
    estimatedTimeFormatted: '03:00 PM – 03:20 PM',
    applicantName: 'ज्ञानेश्वर विठ्ठलराव शिंदे (Dnyaneshwar Shinde)',
    mobileNumber: '8805671239',
    reason: 'Primary School repair / जि.प. प्राथमिक शाळा दुरुस्ती',
    category: 'education',
    details: 'शाळेच्या संरक्षक भिंतीचे बांधकाम व २ वर्गखोल्यांचे विद्युतीकरण मंजूर असूनही निधी वितरित झालेला नाही.',
    location: 'Mukhed (मुखेड)',
    taluka: 'Mukhed',
    village: 'Jamb BK',
    submittedAt: new Date(baseAnchor.getTime() - 10 * 60000).toISOString(),
    status: 'ACTIVE',
  }
];

export const INITIAL_HISTORY_APPOINTMENTS = [
  {
    id: 'ZP-2026-0000',
    applicantName: 'गजानन मारोतीराव कदम (Gajanan Kadam)',
    mobileNumber: '9765432100',
    reason: 'Health Center doctor vacancy / प्राथमिक आरोग्य केंद्र वैद्यकीय अधिकारी',
    category: 'health',
    details: 'अर्धापूर प्राथमिक आरोग्य केंद्रात रात्रीच्या वेळी कायमस्वरूपी डॉक्टरांची नियुक्ती करण्यात यावी.',
    location: 'Ardhapur (अर्धापूर)',
    taluka: 'Ardhapur',
    village: 'Degaon',
    originalQueuePosition: 1,
    submittedAt: new Date(baseAnchor.getTime() - 110 * 60000).toISOString(),
    completedAt: new Date(baseAnchor.getTime() - 50 * 60000).toISOString(),
    status: 'COMPLETED',
    adminRemarks: 'आरोग्य विभागास तात्काळ डॉक्टर प्रतिनियुक्तीचे निर्देश दिले.',
  },
  {
    id: 'ZP-2026-0005',
    applicantName: 'अशोक पुंडलिकराव जाधव (Ashok Jadhav)',
    mobileNumber: '9158901234',
    reason: 'Private land civil dispute / खाजगी जमिनीचा दिवाणी वाद',
    category: 'other',
    details: 'शेतातील रस्त्यावरून शेजाऱ्यांशी झालेला खाजगी वाद व पोलीस संरक्षणाची मागणी.',
    location: 'Degloor (देगलूर)',
    taluka: 'Degloor',
    village: 'Karadkhed',
    originalQueuePosition: 2,
    submittedAt: new Date(baseAnchor.getTime() - 95 * 60000).toISOString(),
    rejectedAt: new Date(baseAnchor.getTime() - 40 * 60000).toISOString(),
    status: 'REJECTED',
    rejectionReason: 'Matter pertains to Civil Court / Revenue Dept. Not under Zilla Parishad jurisdiction (दिवाणी न्यायालयाच्या अखत्यारीतील विषय).',
  }
];

export const NANDED_TALUKAS = [
  { en: 'Nanded (नांदेड)', value: 'Nanded' },
  { en: 'Loha (लोहा)', value: 'Loha' },
  { en: 'Kandhar (कंधार)', value: 'Kandhar' },
  { en: 'Degloor (देगलूर)', value: 'Degloor' },
  { en: 'Kinwat (किनवट)', value: 'Kinwat' },
  { en: 'Bhokar (भोकर)', value: 'Bhokar' },
  { en: 'Hadgaon (हदगाव)', value: 'Hadgaon' },
  { en: 'Mudkhed (मुदखेड)', value: 'Mudkhed' },
  { en: 'Mukhed (मुखेड)', value: 'Mukhed' },
  { en: 'Biloli (बिलोली)', value: 'Biloli' },
  { en: 'Dharmabad (धर्माबाद)', value: 'Dharmabad' },
  { en: 'Himayatnagar (हिमायतनगर)', value: 'Himayatnagar' },
  { en: 'Naigaon (नायगाव)', value: 'Naigaon' },
  { en: 'Mahur (माहूर)', value: 'Mahur' },
  { en: 'Ardhapur (अर्धापूर)', value: 'Ardhapur' },
  { en: 'Umri (उमरी)', value: 'Umri' },
];

export const APPOINTMENT_REASONS = [
  { value: 'water_supply', mr: 'पाणी पुरवठा / जलजीवन मिशन तक्रार', en: 'Drinking Water Supply / JJM Complaint' },
  { value: 'roads', mr: 'रस्ते व पूल बांधकाम / दुरुस्ती', en: 'Roads & Bridge Construction / Repair' },
  { value: 'education', mr: 'प्राथमिक शिक्षण व शाळा पायाभूत सुविधा', en: 'Primary Education & School Infra' },
  { value: 'health', mr: 'आरोग्य सेवा व प्राथमिक आरोग्य केंद्र', en: 'Health Services & PHC Center' },
  { value: 'gram_panchayat', mr: 'ग्रामपंचायत विकास कामे व घरकुल', en: 'Gram Panchayat Works & Housing (Gharkul)' },
  { value: 'anganwadi', mr: 'महिला व बालकल्याण / अंगणवाडी', en: 'Women & Child Welfare / Anganwadi' },
  { value: 'agriculture', mr: 'कृषी व पशुसंवर्धन योजना', en: 'Agriculture & Animal Husbandry' },
  { value: 'establishment', mr: 'प्रशासकीय / आस्थापना विषयक निवेदन', en: 'Administrative / Establishment Matter' },
  { value: 'other', mr: 'इतर विषय / जनतक्रार', en: 'Other Subject / Public Grievance' }
];
