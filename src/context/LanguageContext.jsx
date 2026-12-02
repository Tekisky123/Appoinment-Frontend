import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

export const translations = {
  mr: {
    govTitle: 'जिल्हा परिषद नांदेड',
    govSubtitle: 'महाराष्ट्र शासन',
    ceoOffice: 'मुख्य कार्यकारी अधिकारी कार्यालय',
    queueSystemTitle: 'ई-भेट व रांग व्यवस्थापन प्रणाली',

    acceptingAppointments: 'भेट नोंदणी सुरू आहे',
    notAcceptingAppointments: 'भेट नोंदणी सध्या बंद आहे',
    officeOnline: 'सुरू',
    officeOffline: 'बंद',
    statusActive: 'रांगेत',
    statusCompleted: 'पूर्ण',
    statusRejected: 'नाकारले',
    statusRescheduled: 'उद्यासाठी पुढे',
    statusExpired: 'मुदत संपली',

    adminDashboard: 'डॅशबोर्ड',
    activeQueueCount: 'सक्रिय रांग',
    todaysTotal: 'आजचे एकूण टोकन',
    completedCount: 'पूर्ण भेटी',
    rejectedCount: 'नाकारलेले',
    expiredCount: 'समाप्त',
    currentlyServing: 'सध्या सुरू असलेली भेट',
    nextInQueue: 'पुढील अर्जदार',
    noActiveAppointments: 'सध्या रांगेत कोणतीही भेट प्रलंबित नाही.',
    recentActivity: 'अलीकडील घडामोडी',
    quickQrAccess: 'नागरिक पोर्टल',

    queuePosition: 'टोकन क्र.',
    queuePositionShort: 'टोकन',
    applicantName: 'अर्जदाराचे नाव',
    mobileNumber: 'मोबाईल क्रमांक',
    reasonPurpose: 'भेटीचा विषय',
    detailedIssue: 'समस्येचा तपशील',
    sourceLocation: 'गाव / शहर',
    taluka: 'तालुका',
    estimatedTime: 'अपेक्षित वेळ',
    submissionTime: 'नोंदणी वेळ',
    actionComplete: 'पूर्ण करा',
    actionReject: 'नाकारा',
    actionExtend: '+५ मि.',
    actionReschedule: 'पुढे ढकला',
    rescheduleModalTitle: 'भेट उद्यासाठी पुनर्नियोजित करा',
    reschedulePrompt: 'नागरिकांसाठी संदेश (ऐच्छिक):',
    confirmRescheduleBtn: 'पुनर्नियोजित करा',
    rejectModalTitle: 'भेट नाकारण्याची पुष्टी करा',
    rejectReasonPrompt: 'भेट नाकारण्याचे कारण निवडा किंवा लिहा:',
    confirmRejectBtn: 'भेट नाकारा',
    confirmCompleteTitle: 'भेट पूर्ण नोंदवा',
    confirmCompleteMsg: 'ही भेट यशस्वीरित्या पूर्ण झाली म्हणून नोंदवायची का?',
    completeRemarksPrompt: 'प्रशासकीय शेरा / निर्देश (ऐच्छिक):',
    cancelBtn: 'रद्द करा',
    confirmBtn: 'पुष्टी करा',
    walkInBtn: 'थेट नोंदणी (Walk-in)',

    historyTitle: 'भेटींचा इतिहास व नोंदी',
    searchPlaceholder: 'नाव, मोबाईल, ठिकाण किंवा टोकन ID शोधा...',
    filterAll: 'सर्व',
    filterCompleted: 'पूर्ण',
    filterRejected: 'नाकारलेले',
    filterRescheduled: 'पुनर्नियोजित',
    filterExpired: 'समाप्त',
    originalQueueNo: 'मूळ क्र.',
    finalStatus: 'स्थिती',
    completedAt: 'पूर्ण वेळ',
    rejectedAt: 'नाकारलेली वेळ',
    rejectionReason: 'कारण',
    noHistoryRecords: 'कोणतीही नोंद सापडली नाही.',
    exportCsv: 'CSV डाउनलोड',

    publicFormTitle: 'मुख्य कार्यकारी अधिकारी भेट नोंदणी',
    publicFormSubtitle: 'ऑनलाईन टोकन नोंदणी करा. नोंदणीनंतर तात्काळ रांग क्रमांक व अपेक्षित वेळ प्राप्त होईल.',
    tabBookToken: 'नवीन भेट नोंदणी',
    tabTrackToken: 'टोकन स्थिती तपासा',
    trackPlaceholder: 'टोकन क्रमांक टाका (उदा. ZP-2026-0001)',
    trackBtn: 'स्थिती तपासा',
    fullNameLabel: 'पूर्ण नाव *',
    fullNamePlaceholder: 'उदा. राहुल सूर्यकांत पाटील',
    mobileLabel: '१० अंकी मोबाईल क्रमांक *',
    mobilePlaceholder: 'उदा. 98XXXXXXXX',
    reasonLabel: 'भेटीचा विषय / विभाग *',
    reasonPlaceholder: '-- विषय निवडा --',
    detailsLabel: 'समस्येचे सविस्तर वर्णन *',
    detailsPlaceholder: 'आपल्या निवेदनाचा किंवा तक्रारीचा थोडक्यात तपशील लिहा...',
    locationLabel: 'गाव / शहर *',
    locationPlaceholder: 'उदा. माळाकोळी',
    talukaSelectLabel: 'तालुका *',
    btnSubmitAppointment: 'टोकन नोंदवा',
    btnClearForm: 'माहिती पुसा',
    submitting: 'नोंदणी होत आहे...',

    errNameRequired: 'कृपया अर्जदाराचे पूर्ण नाव प्रविष्ट करा.',
    errMobileInvalid: 'कृपया वैध १० अंकी मोबाईल क्रमांक प्रविष्ट करा (6-9 ने सुरू होणारा).',
    errReasonRequired: 'कृपया भेटीचा विषय निवडा.',
    errDetailsRequired: 'कृपया समस्येचे सविस्तर वर्णन लिहा.',
    errLocationRequired: 'कृपया गाव किंवा शहराचे नाव लिहा.',

    unavailableTitle: 'सध्या भेट नोंदणी बंद आहे',
    unavailableMarathiMsg: 'सध्या मा. मुख्य कार्यकारी अधिकारी उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा.',
    unavailableEnglishMsg: 'The CEO Office is currently unavailable. Please check back later.',
    unavailableNotice: 'कार्यालयीन बैठकीमुळे किंवा दौऱ्यामुळे नवीन ऑनलाईन टोकन नोंदणी तात्पुरती थांबवली आहे.',
    btnTryAgain: 'स्थिती पुन्हा तपासा',

    successTitle: 'भेट टोकन नोंदणी यशस्वी',
    successMarathiMsg: 'आपली भेट नोंदणी यशस्वीरित्या झाली आहे. कृपया दिलेल्या वेळेत कार्यालयात उपस्थित राहा.',
    successEnglishMsg: 'Your appointment has been registered. Please report within your estimated slot.',
    appointmentIdLabel: 'नोंदणी क्रमांक',
    liveQueuePositionLabel: 'सध्याचा रांग क्रमांक',
    estimatedTimeRange: 'अपेक्षित वेळ',
    livePositionNotice: 'आधीच्या भेटी पूर्ण किंवा रद्द झाल्यास आपला रांग क्रमांक व अपेक्षित वेळ आपोआप अद्ययावत होईल.',
    keepPageOpenTip: 'हे पान दर ५ सेकंदांनी आपोआप अद्ययावत होते.',
    btnBackHome: 'नवीन नोंदणी करा',

    settingsTitle: 'कार्यालय सेटिंग्ज व वेळापत्रक',
    officeControls: 'कार्यालय उपलब्धता नियंत्रण',
    slotDurationLabel: 'प्रत्येक भेटीचा कालावधी',
    minutes: 'मिनिटे',
    qrCodePrint: 'प्रवेशद्वार QR कोड बोर्ड',
    navDashboard: 'डॅशबोर्ड',
    navQueue: 'सक्रिय रांग',
    navHistory: 'इतिहास',
    navSettings: 'सेटिंग्ज',
    logoutBtn: 'लॉगआउट',
    loginTitle: 'प्रशासक प्रवेश',
    loginSubtitle: 'जिल्हा परिषद नांदेड — ई-भेट प्रणाली',
    usernameLabel: 'अधिकृत ईमेल किंवा युझरनेम',
    passwordLabel: 'पासवर्ड',
    loginBtn: 'प्रवेश करा',

    networkOffline: 'इंटरनेट कनेक्शन उपलब्ध नाही.',
    networkOnline: 'इंटरनेट कनेक्शन पूर्ववत झाले.'
  },
  en: {
    govTitle: 'Zilla Parishad Nanded',
    govSubtitle: 'Government of Maharashtra',
    ceoOffice: 'Chief Executive Officer Office',
    queueSystemTitle: 'Digital Appointment & Queue System',

    acceptingAppointments: 'Accepting Registrations',
    notAcceptingAppointments: 'Registrations Paused',
    officeOnline: 'Online',
    officeOffline: 'Offline',
    statusActive: 'Active',
    statusCompleted: 'Completed',
    statusRejected: 'Rejected',
    statusRescheduled: 'Rescheduled',
    statusExpired: 'Expired',

    adminDashboard: 'Dashboard',
    activeQueueCount: 'Active Queue',
    todaysTotal: "Today's Issued",
    completedCount: 'Completed',
    rejectedCount: 'Rejected',
    expiredCount: 'Expired',
    currentlyServing: 'Currently Serving',
    nextInQueue: 'Next in Queue',
    noActiveAppointments: 'No pending appointments in the queue.',
    recentActivity: 'Recent Activity',
    quickQrAccess: 'Citizen Portal',

    queuePosition: 'Token',
    queuePositionShort: 'Token',
    applicantName: 'Applicant Name',
    mobileNumber: 'Mobile Number',
    reasonPurpose: 'Subject / Purpose',
    detailedIssue: 'Issue Details',
    sourceLocation: 'Village / City',
    taluka: 'Taluka',
    estimatedTime: 'Estimated Window',
    submissionTime: 'Registered At',
    actionComplete: 'Complete',
    actionReject: 'Reject',
    actionExtend: '+5m',
    actionReschedule: 'Reschedule',
    rescheduleModalTitle: 'Reschedule Appointment',
    reschedulePrompt: 'Message for citizen (optional):',
    confirmRescheduleBtn: 'Reschedule',
    rejectModalTitle: 'Reject Appointment',
    rejectReasonPrompt: 'Select or enter reason for rejection:',
    confirmRejectBtn: 'Confirm Rejection',
    confirmCompleteTitle: 'Complete Appointment',
    confirmCompleteMsg: 'Mark this appointment as completed and advance the queue?',
    completeRemarksPrompt: 'Administrative remarks (optional):',
    cancelBtn: 'Cancel',
    confirmBtn: 'Confirm',
    walkInBtn: 'Register Walk-in',

    historyTitle: 'Appointment History & Audit Log',
    searchPlaceholder: 'Search by Name, Mobile, Location or Token ID...',
    filterAll: 'All',
    filterCompleted: 'Completed',
    filterRejected: 'Rejected',
    filterRescheduled: 'Rescheduled',
    filterExpired: 'Expired',
    originalQueueNo: 'Orig. Pos',
    finalStatus: 'Status',
    completedAt: 'Completed At',
    rejectedAt: 'Rejected At',
    rejectionReason: 'Reason',
    noHistoryRecords: 'No matching records found.',
    exportCsv: 'Export CSV',

    publicFormTitle: 'CEO Office Appointment Registration',
    publicFormSubtitle: 'Submit your visit request to receive an instant queue token and live estimated meeting window.',
    tabBookToken: 'Book Appointment',
    tabTrackToken: 'Track Token',
    trackPlaceholder: 'Enter Appointment ID (e.g. ZP-2026-0001)',
    trackBtn: 'Check Status',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g. Rahul Suryakant Patil',
    mobileLabel: 'Mobile Number (10 digits) *',
    mobilePlaceholder: 'e.g. 98XXXXXXXX',
    reasonLabel: 'Subject / Department *',
    reasonPlaceholder: '-- Select Subject --',
    detailsLabel: 'Detailed Description *',
    detailsPlaceholder: 'Briefly describe your grievance or administrative request...',
    locationLabel: 'Village / Town *',
    locationPlaceholder: 'e.g. Malakoli',
    talukaSelectLabel: 'Taluka *',
    btnSubmitAppointment: 'Generate Token',
    btnClearForm: 'Reset',
    submitting: 'Registering...',

    errNameRequired: 'Please enter the applicant full name.',
    errMobileInvalid: 'Please enter a valid 10-digit Indian mobile number.',
    errReasonRequired: 'Please select a subject for the visit.',
    errDetailsRequired: 'Please provide brief details of the issue.',
    errLocationRequired: 'Please enter your village or city.',

    unavailableTitle: 'Registrations Temporarily Paused',
    unavailableMarathiMsg: 'सध्या मा. मुख्य कार्यकारी अधिकारी उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा.',
    unavailableEnglishMsg: 'The CEO Office is currently not accepting new appointments. Please check back later.',
    unavailableNotice: 'Due to an official meeting or field inspection, new token registration is temporarily paused.',
    btnTryAgain: 'Refresh Status',

    successTitle: 'Appointment Registered',
    successMarathiMsg: 'आपली भेट नोंदणी यशस्वीरित्या झाली आहे. कृपया दिलेल्या वेळेत कार्यालयात उपस्थित राहा.',
    successEnglishMsg: 'Your appointment has been registered. Please report within your estimated time window.',
    appointmentIdLabel: 'Appointment ID',
    liveQueuePositionLabel: 'Live Queue Position',
    estimatedTimeRange: 'Estimated Window',
    livePositionNotice: 'Your queue position and estimated time automatically update as preceding appointments are resolved.',
    keepPageOpenTip: 'Live status refreshes automatically every 5 seconds.',
    btnBackHome: 'Book Another Token',

    settingsTitle: 'Office Settings & Automation',
    officeControls: 'Office Availability Control',
    slotDurationLabel: 'Slot Duration per Visitor',
    minutes: 'Min',
    qrCodePrint: 'Entrance QR Code Poster',
    navDashboard: 'Dashboard',
    navQueue: 'Active Queue',
    navHistory: 'History',
    navSettings: 'Settings',
    logoutBtn: 'Sign Out',
    loginTitle: 'Administrative Sign In',
    loginSubtitle: 'Zilla Parishad Nanded — Queue Management',
    usernameLabel: 'Official Email or Username',
    passwordLabel: 'Password',
    loginBtn: 'Sign In',

    networkOffline: 'You are currently offline. Check your internet connection.',
    networkOnline: 'Internet connection restored.'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('zp_language');
    if (saved === 'mr' || saved === 'en') return saved;
    return 'mr';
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
    return translations[language]?.[key] ?? translations.mr?.[key] ?? key;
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
