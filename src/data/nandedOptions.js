export const NANDED_TALUKAS = [
  { value: 'Nanded', en: 'Nanded', mr: 'नांदेड', hi: 'नांदेड', ur: 'ناندیڑ' },
  { value: 'Loha', en: 'Loha', mr: 'लोहा', hi: 'लोहा', ur: 'لوہا' },
  { value: 'Kandhar', en: 'Kandhar', mr: 'कंधार', hi: 'कंधार', ur: 'کندھار' },
  { value: 'Degloor', en: 'Degloor', mr: 'देगलूर', hi: 'देगलूर', ur: 'دیگلور' },
  { value: 'Kinwat', en: 'Kinwat', mr: 'किनवट', hi: 'किनवट', ur: 'کنوٹ' },
  { value: 'Bhokar', en: 'Bhokar', mr: 'भोकर', hi: 'भोकर', ur: 'بھوکر' },
  { value: 'Hadgaon', en: 'Hadgaon', mr: 'हदगाव', hi: 'हदगांव', ur: 'حدگاؤں' },
  { value: 'Mudkhed', en: 'Mudkhed', mr: 'मुदखेड', hi: 'मुदखेड़', ur: 'مدکھیڑ' },
  { value: 'Mukhed', en: 'Mukhed', mr: 'मुखेड', hi: 'मुखेड़', ur: 'مکھیڑ' },
  { value: 'Biloli', en: 'Biloli', mr: 'बिलोली', hi: 'बिलोली', ur: 'بلولی' },
  { value: 'Dharmabad', en: 'Dharmabad', mr: 'धर्माबाद', hi: 'धर्माबाद', ur: 'دھرم آباد' },
  { value: 'Himayatnagar', en: 'Himayatnagar', mr: 'हिमायतनगर', hi: 'हिमायतनगर', ur: 'حمایت نگر' },
  { value: 'Naigaon', en: 'Naigaon', mr: 'नायगाव', hi: 'नायगांव', ur: 'نائے گاؤں' },
  { value: 'Mahur', en: 'Mahur', mr: 'माहूर', hi: 'माहूर', ur: 'ماہور' },
  { value: 'Ardhapur', en: 'Ardhapur', mr: 'अर्धापूर', hi: 'अर्धापुर', ur: 'اردھاپور' },
  { value: 'Umri', en: 'Umri', mr: 'उमरी', hi: 'उमरी', ur: 'امری' }
];

export const getTalukaLabel = (taluka, language = 'mr') => {
  if (!taluka) return '';
  if (typeof taluka === 'string') {
    const found = NANDED_TALUKAS.find(
      (item) => item.value.toLowerCase() === taluka.toLowerCase()
    );
    if (!found) return taluka;
    return found[language] || found.mr || found.en;
  }
  return taluka[language] || taluka.mr || taluka.en || taluka.value || '';
};

export const APPOINTMENT_REASONS = [
  {
    value: 'water_supply',
    mr: 'पाणी पुरवठा / जलजीवन मिशन तक्रार',
    en: 'Drinking Water Supply / JJM Complaint',
    hi: 'पेयजल आपूर्ति / जलजीवन मिशन शिकायत',
    ur: 'پینے کے پانی کی فراہمی / شکایت'
  },
  {
    value: 'roads',
    mr: 'रस्ते व पूल बांधकाम / दुरुस्ती',
    en: 'Roads & Bridge Construction / Repair',
    hi: 'सड़क और पुल निर्माण / मरम्मत',
    ur: 'سڑک اور پل کی تعمیر / مرمت'
  },
  {
    value: 'education',
    mr: 'प्राथमिक शिक्षण व शाळा सुविधा',
    en: 'Primary Education & School Facilities',
    hi: 'प्राथमिक शिक्षा व विद्यालय सुविधाएं',
    ur: 'پرائمری تعلیم اور اسکول کی سہولیات'
  },
  {
    value: 'health',
    mr: 'आरोग्य सेवा व प्राथमिक आरोग्य केंद्र',
    en: 'Health Services & Primary Health Center',
    hi: 'स्वास्थ्य सेवाएं और प्राथमिक स्वास्थ्य केंद्र',
    ur: 'صحت کی خدمات اور بنیادی مرکز صحت'
  },
  {
    value: 'gram_panchayat',
    mr: 'ग्रामपंचायत विकास कामे व घरकुल',
    en: 'Gram Panchayat Works & Housing (Gharkul)',
    hi: 'ग्राम पंचायत विकास कार्य व आवास (घरकुल)',
    ur: 'گرام پنچایت کے کام اور مکانات (گھرکل)'
  },
  {
    value: 'anganwadi',
    mr: 'महिला व बालकल्याण / अंगणवाडी',
    en: 'Women & Child Welfare / Anganwadi',
    hi: 'महिला व बाल कल्याण / आंगनवाड़ी',
    ur: 'خواتین و اطفال کی بہبود / آنگن واڑی'
  },
  {
    value: 'agriculture',
    mr: 'कृषी व पशुसंवर्धन योजना',
    en: 'Agriculture & Animal Husbandry Schemes',
    hi: 'कृषि व पशुपालन योजनाएं',
    ur: 'زراعت اور مویشی پروری کے منصوبے'
  },
  {
    value: 'establishment',
    mr: 'प्रशासकीय / आस्थापना विषयक निवेदन',
    en: 'Administrative / Office Matter',
    hi: 'प्रशासनिक / कार्यालयीन विषय',
    ur: 'انتظامی / دفتری معاملہ'
  },
  {
    value: 'other',
    mr: 'इतर विषय / जनतक्रार',
    en: 'Other Subject / Public Grievance',
    hi: 'अन्य विषय / जन शिकायत',
    ur: 'دیگر موضوع / عوامی شکایت'
  }
];

export const getReasonLabel = (reason, language = 'mr') => {
  if (!reason) return '';
  if (typeof reason === 'string') {
    const found = APPOINTMENT_REASONS.find(
      (item) =>
        item.value === reason ||
        item.mr === reason ||
        item.en === reason ||
        item.hi === reason ||
        item.ur === reason
    );
    if (!found) return reason;
    return found[language] || found.mr || found.en;
  }
  return reason[language] || reason.mr || reason.en || '';
};

export const REJECT_PRESETS = {
  mr: [
    'विषय ग्रामपंचायत / पंचायत समिती स्तरावरचा आहे',
    'आवश्यक कागदपत्रे अपूर्ण आहेत',
    'प्रकरण संबंधित विभागाकडे प्रलंबित आहे',
    'अर्जदार कार्यालयात अनुपस्थित'
  ],
  en: [
    'Subject belongs to Gram Panchayat / Block office',
    'Required documents are incomplete',
    'Already pending with concerned department',
    'Applicant absent at counter'
  ],
  hi: [
    'विषय ग्राम पंचायत / पंचायत समिति स्तर का है',
    'आवश्यक दस्तावेज़ अधूरे हैं',
    'मामला संबंधित विभाग में लंबित है',
    'आवेदक कार्यालय में अनुपस्थित'
  ],
  ur: [
    'موضوع گرام پنچایت / پنچایت سمیتی سے متعلق ہے',
    'ضروری دستاویزات نامکمل ہیں',
    'معاملہ متعلقہ محکمہ کے پاس زیر التوا ہے',
    'درخواست گزار دفتر میں غیر حاضر ہے'
  ]
};

export const getRejectPresets = (language = 'mr') =>
  REJECT_PRESETS[language] || REJECT_PRESETS.mr;
