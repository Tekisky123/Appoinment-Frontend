import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  mr: {
    // Header & Titles
    govTitle: 'जिल्हा परिषद नांदेड',
    govSubtitle: 'महाराष्ट्र शासन',
    ceoOffice: 'मा. मुख्य कार्यकारी अधिकारी कार्यालय',
    queueSystemTitle: 'डिजिटल टोकन व रांग व्यवस्थापन प्रणाली',
    
    // Status
    acceptingAppointments: 'नोंदणी सुरू आहे (Accepting Appointments)',
    notAcceptingAppointments: 'सध्या नोंदणी बंद आहे (Not Accepting)',
    officeOnline: 'सुरू (Online)',
    officeOffline: 'बंद (Offline)',
    statusActive: 'रांगेत (Active)',
    statusCompleted: 'पूर्ण (Completed)',
    statusRejected: 'नाकारले (Rejected)',
    
    // Admin Dashboard
    adminDashboard: 'प्रशासक डॅशबोर्ड',
    activeQueueCount: 'सक्रिय रांग (Active Queue)',
    todaysTotal: 'आजचे एकूण टोकन',
    completedCount: 'पूर्ण झालेल्या भेटी',
    rejectedCount: 'नाकारलेले अर्ज',
    currentlyServing: 'सध्या सुरू असलेली भेट',
    nextInQueue: 'पुढील टोकन क्रमांक',
    noActiveAppointments: 'सध्या रांगेत कोणतीही भेट प्रलंबित नाही.',
    recentActivity: 'अलीकडील घडामोडी',
    quickQrAccess: 'कार्यालय QR कोड पाहा',
    
    // Appointments Queue
    queuePosition: 'रांग क्रमांक',
    queuePositionShort: 'टोकन',
    applicantName: 'अर्जदाराचे नाव',
    mobileNumber: 'मोबाईल क्रमांक',
    reasonPurpose: 'भेटीचे कारण / विषय',
    detailedIssue: 'समस्येचे सविस्तर वर्णन',
    sourceLocation: 'येण्याचे ठिकाण / गाव',
    taluka: 'तालुका',
    estimatedTime: 'अपेक्षित वेळ',
    submissionTime: 'नोंदणी वेळ',
    actionComplete: 'पूर्ण करा (Complete)',
    actionReject: 'नाकारणे (Reject)',
    rejectModalTitle: 'भेट नाकारण्याची पुष्टी करा',
    rejectReasonPrompt: 'भेट नाकारण्याचे कारण नमूद करा (ऐच्छिक):',
    confirmRejectBtn: 'होय, भेट नाकारा',
    confirmCompleteTitle: 'भेट पूर्ण झाल्याची नोंद',
    confirmCompleteMsg: 'आपण ही भेट यशस्वीरित्या पूर्ण झाली म्हणून नोंदवू इच्छिता काय?',
    cancelBtn: 'रद्द करा',
    confirmBtn: 'खात्री करा',
    
    // History
    historyTitle: 'भेटींचा इतिहास (History)',
    searchPlaceholder: 'नाव, मोबाईल किंवा टोकन ID शोधा...',
    filterAll: 'सर्व (All)',
    filterCompleted: 'पूर्ण (Completed)',
    filterRejected: 'नाकारलेले (Rejected)',
    originalQueueNo: 'मूळ रांग क्र.',
    finalStatus: 'अंतिम स्थिती',
    completedAt: 'पूर्ण झाल्याची वेळ',
    rejectedAt: 'नाकारल्याची वेळ',
    rejectionReason: 'नाकारण्याचे कारण',
    noHistoryRecords: 'कोणतीही नोंद सापडली नाही.',
    exportCsv: 'CSV डाउनलोड',
    
    // Public Form
    publicFormTitle: 'सीईओ भेट नोंदणी अर्ज',
    publicFormSubtitle: 'कृपया आपली अचूक माहिती भरा. आपणास थेट टोकन क्रमांक व अपेक्षित वेळ दिली जाईल.',
    fullNameLabel: 'पूर्ण नाव (Full Name) *',
    fullNamePlaceholder: 'उदा. राहुल सूर्यकांत पाटील',
    mobileLabel: 'मोबाईल नंबर (10 अंकी) *',
    mobilePlaceholder: 'उदा. 98XXXXXXXX',
    reasonLabel: 'भेटीचा उद्देश / विषय *',
    reasonPlaceholder: 'उदा. रस्ता दुरुस्ती / पाणी पुरवठा / शाळा हस्तांतरण / प्रशासकीय काम',
    detailsLabel: 'तक्रार / विषयाचे सविस्तर वर्णन *',
    detailsPlaceholder: 'आपल्या समस्येचा थोडक्यात तपशील येथे लिहा...',
    locationLabel: 'आपण कुठून येत आहात? (गाव / शहर) *',
    locationPlaceholder: 'उदा. लोहा, मु.पो. माळाकोळी',
    talukaSelectLabel: 'तालुका निवडा *',
    btnSubmitAppointment: 'टोकन नोंदवा (Submit Appointment)',
    btnClearForm: 'माहिती पुसा (Clear Form)',
    submitting: 'नोंदणी होत आहे...',
    
    // Validation
    errNameRequired: 'कृपया आपले पूर्ण नाव प्रविष्ट करा.',
    errMobileInvalid: 'कृपया वैध 10 अंकी मोबाईल क्रमांक प्रविष्ट करा.',
    errReasonRequired: 'कृपया भेटीचा उद्देश / कारण लिहा.',
    errDetailsRequired: 'कृपया समस्येचे थोडक्यात वर्णन प्रविष्ट करा.',
    errLocationRequired: 'कृपया आपले गाव किंवा ठिकाण नमूद करा.',
    
    // Unavailable Screen
    unavailableTitle: 'सध्या साहेब उपलब्ध नाहीत',
    unavailableMarathiMsg: 'सध्या साहेब उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा.',
    unavailableEnglishMsg: 'Sir is currently not available. Please try again later.',
    unavailableNotice: 'कार्यालयीन बैठकीमुळे अथवा दौऱ्यामुळे सध्या नवीन टोकन नोंदणी तात्पुरती थांबवली आहे.',
    btnTryAgain: 'पुन्हा तपासा (Try Again)',
    
    // Success Screen
    successTitle: 'नोंदणी यशस्वी झाली!',
    successMarathiMsg: 'आपली नोंदणी यशस्वीरित्या झाली आहे. कृपया आपल्या वेळेची प्रतीक्षा करा.',
    successEnglishMsg: 'Your appointment has been registered successfully. Please wait for your turn.',
    appointmentIdLabel: 'कायमस्वरूपी नोंदणी क्रमांक (Appointment ID)',
    liveQueuePositionLabel: 'सध्याचा रांग क्रमांक (Live Queue Position)',
    estimatedTimeRange: 'अपेक्षित भेट वेळ (Estimated Time)',
    livePositionNotice: 'टीप: आधीच्या नागरिकांच्या भेटी पूर्ण किंवा रद्द झाल्यास आपला रांग क्रमांक आणि अंदाजित वेळ बदलू शकते.',
    keepPageOpenTip: 'कृपया हे पान उघडे ठेवा. रांग क्रमांक रीअल-टाइममध्ये अद्यतनित होईल.',
    btnBackHome: 'मुख्य पृष्ठावर जा',
    
    // Admin Settings & Navigation
    settingsTitle: 'कार्यालय सेटिंग्ज व नियंत्रण',
    officeControls: 'कार्यालय स्थिती नियंत्रण',
    slotDurationLabel: 'प्रत्येक भेटीचा कालावधी (Slot Duration)',
    minutes: 'मिनिटे',
    qrCodePrint: 'सार्वजनिक QR कोड (Print & Share)',
    resetDataBtn: 'डेमो डेटा रीसेट करा',
    navDashboard: 'डॅशबोर्ड',
    navQueue: 'सक्रिय रांग',
    navHistory: 'इतिहास',
    navSettings: 'सेटिंग्ज',
    logoutBtn: 'बाहेर पडा (Logout)',
    loginTitle: 'सीईओ कार्यालय - प्रशासक लॉगिन',
    loginSubtitle: 'जिल्हा परिषद नांदेड - डिजिटल रांग प्रणाली',
    usernameLabel: 'युझरनेम / ईमेल',
    passwordLabel: 'पासवर्ड',
    loginBtn: 'लॉगिन करा',
    
    // Network & PWA
    networkOffline: 'आपण ऑफलाइन आहात. इंटरनेट कनेक्शन तपासा.',
    networkOnline: 'इंटरनेट कनेक्शन पूर्ववत झाले.',
    installPwaBtn: 'अॅप इंस्टॉल करा',
    pwaInstalled: 'अॅप होम स्क्रीनवर जोडले गेले आहे',
  },
  en: {
    // Header & Titles
    govTitle: 'Zilla Parishad Nanded',
    govSubtitle: 'Government of Maharashtra',
    ceoOffice: 'Chief Executive Officer Office',
    queueSystemTitle: 'Digital Token & Queue Management System',
    
    // Status
    acceptingAppointments: 'Accepting Appointments',
    notAcceptingAppointments: 'Not Accepting Appointments',
    officeOnline: 'Online',
    officeOffline: 'Offline',
    statusActive: 'Active',
    statusCompleted: 'Completed',
    statusRejected: 'Rejected',
    
    // Admin Dashboard
    adminDashboard: 'Admin Dashboard',
    activeQueueCount: 'Active Queue',
    todaysTotal: "Today's Total",
    completedCount: 'Completed',
    rejectedCount: 'Rejected',
    currentlyServing: 'Currently Serving',
    nextInQueue: 'Next in Queue',
    noActiveAppointments: 'No pending appointments in active queue.',
    recentActivity: 'Recent Activity',
    quickQrAccess: 'View Office QR Code',
    
    // Appointments Queue
    queuePosition: 'Queue Position',
    queuePositionShort: 'Token',
    applicantName: 'Applicant Name',
    mobileNumber: 'Mobile Number',
    reasonPurpose: 'Reason / Purpose',
    detailedIssue: 'Detailed Issue',
    sourceLocation: 'Source Location',
    taluka: 'Taluka',
    estimatedTime: 'Estimated Time',
    submissionTime: 'Submission Time',
    actionComplete: 'COMPLETE',
    actionReject: 'REJECT',
    rejectModalTitle: 'Confirm Appointment Rejection',
    rejectReasonPrompt: 'Enter optional rejection reason / administrative note:',
    confirmRejectBtn: 'Confirm Rejection',
    confirmCompleteTitle: 'Complete Appointment',
    confirmCompleteMsg: 'Are you sure you want to mark this appointment as Completed?',
    cancelBtn: 'Cancel',
    confirmBtn: 'Confirm',
    
    // History
    historyTitle: 'Appointment History',
    searchPlaceholder: 'Search by Name, Mobile, or Token ID...',
    filterAll: 'All',
    filterCompleted: 'Completed',
    filterRejected: 'Rejected',
    originalQueueNo: 'Original Queue #',
    finalStatus: 'Final Status',
    completedAt: 'Completed At',
    rejectedAt: 'Rejected At',
    rejectionReason: 'Rejection Reason',
    noHistoryRecords: 'No history records found.',
    exportCsv: 'Export to CSV',
    
    // Public Form
    publicFormTitle: 'CEO Office Appointment Registration',
    publicFormSubtitle: 'Please provide accurate details. You will instantly receive a live queue token and estimated time.',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g. Rahul Suryakant Patil',
    mobileLabel: 'Mobile Number (10 digits) *',
    mobilePlaceholder: 'e.g. 98XXXXXXXX',
    reasonLabel: 'Reason / Purpose of Visit *',
    reasonPlaceholder: 'e.g. Road Repair / Water Supply / School Transfer / Official Work',
    detailsLabel: 'Detailed Issue / Problem *',
    detailsPlaceholder: 'Briefly describe your complaint or request...',
    locationLabel: 'Where are you coming from? (Village / City) *',
    locationPlaceholder: 'e.g. Loha, Malakoli',
    talukaSelectLabel: 'Select Taluka *',
    btnSubmitAppointment: 'Submit Appointment',
    btnClearForm: 'Clear Form',
    submitting: 'Submitting...',
    
    // Validation
    errNameRequired: 'Please enter your full name.',
    errMobileInvalid: 'Please enter a valid 10-digit mobile number.',
    errReasonRequired: 'Please enter your reason for visit.',
    errDetailsRequired: 'Please describe your issue.',
    errLocationRequired: 'Please enter where you are coming from.',
    
    // Unavailable Screen
    unavailableTitle: 'Sir is Currently Not Available',
    unavailableMarathiMsg: 'सध्या साहेब उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा.',
    unavailableEnglishMsg: 'Sir is currently not available. Please try again later.',
    unavailableNotice: 'Due to an ongoing meeting or official inspection, new token registration is temporarily paused.',
    btnTryAgain: 'Try Again',
    
    // Success Screen
    successTitle: 'Appointment Registered!',
    successMarathiMsg: 'आपली नोंदणी यशस्वीरित्या झाली आहे. कृपया आपल्या वेळेची प्रतीक्षा करा.',
    successEnglishMsg: 'Your appointment has been registered successfully. Please wait for your turn.',
    appointmentIdLabel: 'Appointment ID',
    liveQueuePositionLabel: 'Current Queue Position',
    estimatedTimeRange: 'Estimated Time',
    livePositionNotice: 'Notice: Your queue position and estimated time may change when previous appointments are completed or rejected.',
    keepPageOpenTip: 'Please keep this page open. Your queue position updates dynamically in real-time.',
    btnBackHome: 'Back to Portal',
    
    // Admin Settings & Navigation
    settingsTitle: 'Office Settings & Controls',
    officeControls: 'Office Status Control',
    slotDurationLabel: 'Appointment Slot Duration',
    minutes: 'Minutes',
    qrCodePrint: 'Public QR Code (Print & Display)',
    resetDataBtn: 'Reset Demo Data',
    navDashboard: 'Dashboard',
    navQueue: 'Queue',
    navHistory: 'History',
    navSettings: 'Settings',
    logoutBtn: 'Logout',
    loginTitle: 'CEO Office - Admin Login',
    loginSubtitle: 'Zilla Parishad Nanded - Digital Queue System',
    usernameLabel: 'Username / Email',
    passwordLabel: 'Password',
    loginBtn: 'Login to Dashboard',
    
    // Network & PWA
    networkOffline: 'You are currently offline. Check your internet connection.',
    networkOnline: 'Internet connection restored.',
    installPwaBtn: 'Install App',
    pwaInstalled: 'App is installed on your device',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('zp_language');
    if (saved) return saved;
    // Auto detect: If browser language contains mr, use Marathi
    const browserLang = navigator.language || navigator.userLanguage || '';
    return browserLang.toLowerCase().includes('mr') ? 'mr' : 'mr'; // default Marathi for ZP Nanded
  });

  const toggleLanguage = () => {
    const nextLang = language === 'mr' ? 'en' : 'mr';
    setLanguage(nextLang);
    localStorage.setItem('zp_language', nextLang);
  };

  const changeLanguage = (lang) => {
    if (lang === 'mr' || lang === 'en') {
      setLanguage(lang);
      localStorage.setItem('zp_language', lang);
    }
  };

  const t = (key) => {
    if (translations[language] && translations[language][key]) {
      return translations[language][key];
    }
    if (translations['mr'] && translations['mr'][key]) {
      return translations['mr'][key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
