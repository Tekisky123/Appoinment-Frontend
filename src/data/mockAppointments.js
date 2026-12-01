/**
 * Master Reference Data for Zilla Parishad Nanded CEO Office
 * Only official administrative reference lists (Talukas & Visit Categories).
 * All appointment data is 100% real and loaded dynamically from MongoDB.
 */

export const INITIAL_ACTIVE_APPOINTMENTS = [];
export const INITIAL_HISTORY_APPOINTMENTS = [];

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
