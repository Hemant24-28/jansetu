import type {HelplineEntry, LanguageCode, LanguageOption} from '../types';

export const LANGUAGES: LanguageOption[] = [
  {code: 'en', name: 'English', nativeName: 'English', speechLocale: 'en-IN'},
  {code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLocale: 'hi-IN'},
  {code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechLocale: 'ta-IN'},
  {code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechLocale: 'te-IN'},
  {code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speechLocale: 'bn-IN'},
  {code: 'mr', name: 'Marathi', nativeName: 'मराठी', speechLocale: 'mr-IN'},
  {code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speechLocale: 'gu-IN'},
  {code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLocale: 'kn-IN'},
  {code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', speechLocale: 'ml-IN'},
  {code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN'},
];

export const INDIAN_STATES_AND_UTS: string[] = [
  'All India',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman & Nicobar Islands',
  'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Jammu & Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const UI_STRINGS: Record<
  LanguageCode,
  {
    navSchemes: string;
    navDocuments: string;
    navGrievances: string;
    navHelplines: string;
    savedNotes: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    regionLabel: string;
    languageLabel: string;
  }
> = {
  en: {
    navSchemes: 'Schemes',
    navDocuments: 'Documents',
    navGrievances: 'Grievances',
    navHelplines: 'Helplines',
    savedNotes: 'Saved Notes',
    heroTitle: 'Public services, explained in your language.',
    heroSubtitle:
      'Find Central and State welfare schemes, understand official notices clearly, draft formal RTI or civic applications, and reach verified Indian helplines.',
    heroPrimaryCta: 'Find Schemes',
    heroSecondaryCta: 'Read a notice',
    regionLabel: 'State / UT',
    languageLabel: 'Language',
  },
  hi: {
    navSchemes: 'योजनाएं',
    navDocuments: 'दस्तावेज़',
    navGrievances: 'शिकायत व पत्र',
    navHelplines: 'हेल्पलाइन',
    savedNotes: 'सहेजे नोट्स',
    heroTitle: 'सरकारी सेवाएं, अब आपकी अपनी भाषा में।',
    heroSubtitle:
      'केंद्र और राज्य की कल्याणकारी योजनाएं खोजें, सरकारी नोटिस को सरल भाषा में समझें, RTI या शिकायत पत्र तैयार करें और सही हेल्पलाइन नंबर जानें।',
    heroPrimaryCta: 'योजनाएं खोजें',
    heroSecondaryCta: 'नोटिस समझें',
    regionLabel: 'राज्य / केंद्रशासित प्रदेश',
    languageLabel: 'भाषा',
  },
  ta: {
    navSchemes: 'திட்டங்கள்',
    navDocuments: 'ஆவணங்கள்',
    navGrievances: 'புகார் கடிதம்',
    navHelplines: 'உதவி எண்கள்',
    savedNotes: 'சேமித்தவை',
    heroTitle: 'அரசு சேவைகள், உங்கள் மொழியில் எளிதாக.',
    heroSubtitle:
      'மத்திய மற்றும் மாநில நலத்திட்டங்களைக் கண்டறியுங்கள், அரசு அறிவிப்புகளை எளிய மொழியில் புரிந்துகொள்ளுங்கள், RTI மற்றும் புகார் கடிதங்களை உருவாக்குங்கள்.',
    heroPrimaryCta: 'திட்டங்கள் காண',
    heroSecondaryCta: 'அறிவிப்பு படிக்க',
    regionLabel: 'மாநிலம்',
    languageLabel: 'மொழி',
  },
  te: {
    navSchemes: 'పథకాలు',
    navDocuments: 'పత్రాలు',
    navGrievances: 'ఫిర్యాదులు',
    navHelplines: 'హెల్ప్‌లైన్',
    savedNotes: 'సేవ్ చేసినవి',
    heroTitle: 'ప్రభుత్వ సేవలు, మీ స్వంత భాషలో స్పష్టంగా.',
    heroSubtitle:
      'కేంద్ర, రాష్ట్ర సంక్షేమ పథకాలను తెలుసుకోండి, ప్రభుత్వ నోటీసులను సులభంగా అర్థం చేసుకోండి మరియు RTI లేదా ఫిర్యాదు లేఖలను రూపొందించండి.',
    heroPrimaryCta: 'పథకాలు వెతకండి',
    heroSecondaryCta: 'నోటీసు చదవండి',
    regionLabel: 'రాష్ట్రం',
    languageLabel: 'భాష',
  },
  bn: {
    navSchemes: 'প্রকল্প',
    navDocuments: 'নথিপত্র',
    navGrievances: 'আবেদন ও অভিযোগ',
    navHelplines: 'হেল্পলাইন',
    savedNotes: 'সংরক্ষিত নোট',
    heroTitle: 'সরকারি পরিষেবা, আপনার নিজের ভাষায় সহজভাবে।',
    heroSubtitle:
      'কেন্দ্রীয় ও রাজ্য প্রকল্প খুঁজুন, সরকারি নোটিশ সহজ ভাষায় বুঝুন, RTI বা অভিযোগপত্র তৈরি করুন এবং যাচাইকৃত জরুরি নম্বর জানুন।',
    heroPrimaryCta: 'প্রকল্প খুঁজুন',
    heroSecondaryCta: 'নোটিশ বুঝুন',
    regionLabel: 'রাজ্য',
    languageLabel: 'ভাষা',
  },
  mr: {
    navSchemes: 'योजना',
    navDocuments: 'कागदपत्रे',
    navGrievances: 'तक्रार अर्ज',
    navHelplines: 'हेल्पलाईन',
    savedNotes: 'जतन नोंदी',
    heroTitle: 'सरकारी सेवा, आता तुमच्या स्वतःच्या भाषेत.',
    heroSubtitle:
      'केंद्र आणि राज्य योजना शोधा, सरकारी नोटीस सोप्या भाषेत समजून घ्या, RTI किंवा तक्रार अर्ज तयार करा आणि अधिकृत हेल्पलाईन नंबर मिळवा.',
    heroPrimaryCta: 'योजना शोधा',
    heroSecondaryCta: 'नोटीस वाचा',
    regionLabel: 'राज्य',
    languageLabel: 'भाषा',
  },
  gu: {
    navSchemes: 'યોજનાઓ',
    navDocuments: 'દસ્તાવેજો',
    navGrievances: 'અરજી અને ફરિયાદ',
    navHelplines: 'હેલ્પલાઇન',
    savedNotes: 'સાચવેલી નોંધ',
    heroTitle: 'સરકારી સેવાઓ, હવે તમારી પોતાની ભાષામાં.',
    heroSubtitle:
      'કેન્દ્ર અને રાજ્યની કલ્યાણકારી યોજનાઓ શોધો, સરકારી નોટિસ સરળ ભાષામાં સમજો અને RTI અથવા ફરિયાદ અરજી તૈયાર કરો.',
    heroPrimaryCta: 'યોજનાઓ શોધો',
    heroSecondaryCta: 'નોટિસ સમજો',
    regionLabel: 'રાજ્ય',
    languageLabel: 'ભાષા',
  },
  kn: {
    navSchemes: 'ಯೋಜನೆಗಳು',
    navDocuments: 'ದಾಖಲೆಗಳು',
    navGrievances: 'ದೂರು ಅರ್ಜಿ',
    navHelplines: 'ಸಹಾಯವಾಣಿ',
    savedNotes: 'ಉಳಿಸಿದ ಟಿಪ್ಪಣಿ',
    heroTitle: 'ಸರ್ಕಾರಿ ಸೇವೆಗಳು, ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಸರಳವಾಗಿ.',
    heroSubtitle:
      'ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ, ಸರ್ಕಾರಿ ನೋಟಿಸ್‌ಗಳನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ ಮತ್ತು RTI ಅಥವಾ ದೂರು ಅರ್ಜಿಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ.',
    heroPrimaryCta: 'ಯೋಜನೆ ಹುಡುಕಿ',
    heroSecondaryCta: 'ನೋಟಿಸ್ ಓದಿ',
    regionLabel: 'ರಾಜ್ಯ',
    languageLabel: 'ಭಾಷೆ',
  },
  ml: {
    navSchemes: 'പദ്ധതികൾ',
    navDocuments: 'രേഖകൾ',
    navGrievances: 'പരാതികൾ',
    navHelplines: 'ഹെൽപ്പ് ലൈൻ',
    savedNotes: 'സൂക്ഷിച്ചവ',
    heroTitle: 'പൊതുസേവനങ്ങൾ, നിങ്ങളുടെ ഭാഷയിൽ വ്യക്തമായി.',
    heroSubtitle:
      'കേന്ദ്ര-സംസ്ഥാന ക്ഷേമപദ്ധതികൾ കണ്ടെത്തുക, സർക്കാർ നോട്ടീസുകൾ ലളിതമായി മനസ്സിലാക്കുക, RTI അപേക്ഷകളും പരാതികളും തയ്യാറാക്കുക.',
    heroPrimaryCta: 'പദ്ധതികൾ കാണുക',
    heroSecondaryCta: 'നോട്ടീസ് വായിക്കുക',
    regionLabel: 'സംസ്ഥാനം',
    languageLabel: 'ഭാഷ',
  },
  pa: {
    navSchemes: 'ਯੋਜਨਾਵਾਂ',
    navDocuments: 'ਦਸਤਾਵੇਜ਼',
    navGrievances: 'ਸ਼ਿਕਾਇਤ ਅਰਜ਼ੀ',
    navHelplines: 'ਹੈਲਪਲਾਈਨ',
    savedNotes: 'ਸੰਭਾਲੇ ਨੋਟ',
    heroTitle: 'ਸਰਕਾਰੀ ਸੇਵਾਵਾਂ, ਹੁਣ ਤੁਹਾਡੀ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ।',
    heroSubtitle:
      'ਕੇਂਦਰੀ ਅਤੇ ਰਾਜ ਭਲਾਈ ਯੋਜਨਾਵਾਂ ਲੱਭੋ, ਸਰਕਾਰੀ ਨੋਟਿਸ ਸੌਖੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸਮਝੋ ਅਤੇ RTI ਜਾਂ ਸ਼ਿਕਾਇਤ ਪੱਤਰ ਤਿਆਰ ਕਰੋ।',
    heroPrimaryCta: 'ਯੋਜਨਾਵਾਂ ਲੱਭੋ',
    heroSecondaryCta: 'ਨੋਟਿਸ ਪੜ੍ਹੋ',
    regionLabel: 'ਰਾਜ',
    languageLabel: 'ਭਾਸ਼ਾ',
  },
};

export const SCHEME_PRESETS = [
  {
    label: 'Small Farmer · Uttar Pradesh',
    state: 'Uttar Pradesh',
    ageGroup: 'Adult (18–59)',
    occupation: 'Farmer / Agricultural Worker',
    incomeSlab: 'Below ₹1.5 Lakh',
    category: 'OBC',
    gender: 'Male',
    goal: 'Crop insurance, annual income support, and solar irrigation pump subsidy',
  },
  {
    label: 'College Student · Tamil Nadu',
    state: 'Tamil Nadu',
    ageGroup: 'Youth (15–24)',
    occupation: 'Student',
    incomeSlab: 'Below ₹3 Lakh',
    category: 'SC',
    gender: 'Female',
    goal: 'Higher education engineering scholarship and hostel financial support',
  },
  {
    label: 'Senior Citizen · West Bengal',
    state: 'West Bengal',
    ageGroup: 'Senior (60+)',
    occupation: 'Retired / Senior Citizen',
    incomeSlab: 'Below ₹1.5 Lakh',
    category: 'General',
    gender: 'Any',
    goal: 'Monthly old-age pension and cashless hospitalisation cover',
  },
  {
    label: 'Women Artisan · Rajasthan',
    state: 'Rajasthan',
    ageGroup: 'Adult (18–59)',
    occupation: 'Artisan / Self-Employed',
    incomeSlab: '₹1.5 – ₹3 Lakh',
    category: 'General',
    gender: 'Female',
    goal: 'Collateral-free micro-enterprise loan, skill training, and toolkit grant',
  },
];

export const SAMPLE_NOTICES = [
  {
    label: 'Municipal Property Tax Notice',
    text: `MUNICIPAL CORPORATION — DEMAND NOTICE UNDER SECTION 154
Notice No.: MC/PT/2026-27/048921 | Assessment Year: 2026–27
Owner Name: Rajeshwar Rao | Ward No.: 14, Zone B
Arrears for FY 2025-26: ₹3,450 | Current Demand: ₹4,200 | Interest @ 1.5% p.m.: ₹210
Total Amount Payable: ₹7,860
Please remit the above demand within 30 days of receipt (on or before 31 January 2027) at any Ward Citizen Facilitation Centre or online portal to avoid coercive recovery proceedings or attachment of property under Rule 12(b). If you dispute the assessed Carpet Area, file written objections with documentary proof of sale deed and previous paid challan within 15 days before the Assistant Revenue Officer.`,
  },
  {
    label: 'Electricity Disconnection Warning',
    text: `STATE POWER DISTRIBUTION COMPANY LTD.
NOTICE OF INTENDED DISCONNECTION (Section 56, Electricity Act 2003)
Consumer No.: 40019283746 | Tariff: LT-1 Domestic
Billing Cycle: Oct–Nov 2026 | Overdue Amount: ₹2,940 (incl. DPS ₹85)
Due Date Expired: 10 December 2026
You are hereby notified that supply to your premises is liable to be disconnected after expiry of 15 clear days from the date of this notice unless the outstanding dues of ₹2,940 are cleared in full. Reconnection fee of ₹350 will apply post-disconnection. For meter reading discrepancy or instalment request, visit the Sub-Divisional Engineer with your last paid receipt or call 1912.`,
  },
  {
    label: 'Ration Card e-KYC Reminder',
    text: `DEPARTMENT OF FOOD & CIVIL SUPPLIES — PUBLIC NOTICE
Ref: FCS/PDS/eKYC/2026/119
All Priority Household (PHH) and Antyodaya Anna Yojana (AAY) ration card holders are requested to complete mandatory Aadhaar-based biometric e-KYC for every family member listed on the ration card at their nearest Fair Price Shop (FPS) using the e-PoS machine before 28 February 2027. Members whose e-KYC remains incomplete may face temporary suspension of subsidised foodgrain entitlement from the following allocation cycle. Bring original ration card and Aadhaar cards of all listed members. For assistance call 1967.`,
  },
];

export const HELPLINES: HelplineEntry[] = [
  {
    number: '112',
    name: 'National Emergency Response (ERSS)',
    category: 'Emergency',
    description: 'Single pan-India emergency number connecting police, fire, and ambulance services.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://112.gov.in',
  },
  {
    number: '108',
    name: 'Ambulance & Medical Emergency',
    category: 'Emergency',
    description: 'Free emergency medical transport across most Indian states and union territories.',
    availability: '24 × 7 · Toll-free',
  },
  {
    number: '1078',
    name: 'NDMA Disaster Helpline',
    category: 'Emergency',
    description: 'National Disaster Management Authority assistance during floods, cyclones, and earthquakes.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://ndma.gov.in',
  },
  {
    number: '181',
    name: 'Women Helpline',
    category: 'Women & Child',
    description: 'Immediate support, shelter guidance, legal advice, and crisis referral for women.',
    availability: '24 × 7 · Toll-free',
  },
  {
    number: '1098',
    name: 'Childline India',
    category: 'Women & Child',
    description: 'Emergency care, rescue, and protection helpline for children in distress.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://www.childlineindia.org',
  },
  {
    number: '1930',
    name: 'National Cyber Crime Helpline',
    category: 'Consumer & Cyber',
    description: 'Report UPI, banking, phishing, or online financial fraud immediately to freeze funds.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://cybercrime.gov.in',
  },
  {
    number: '1915',
    name: 'National Consumer Helpline',
    category: 'Consumer & Cyber',
    description: 'Register complaints about defective goods, overcharging, or unfair service practices.',
    availability: '08:00 – 20:00 · Toll-free',
    portal: 'https://consumerhelpline.gov.in',
  },
  {
    number: '1800-180-1551',
    name: 'Kisan Call Centre',
    category: 'Farmer & Rural',
    description: 'Crop advisory, weather guidance, pest control, and agricultural scheme support in 22 languages.',
    availability: '06:00 – 22:00 · Toll-free',
    portal: 'https://dackkms.gov.in',
  },
  {
    number: '1967',
    name: 'Public Distribution System (Ration)',
    category: 'Farmer & Rural',
    description: 'Centralized helpline for ration card, e-KYC, and Fair Price Shop grievances.',
    availability: 'Working hours · Toll-free',
  },
  {
    number: '14416',
    name: 'Tele-MANAS Mental Health',
    category: 'Health & Senior',
    description: 'Confidential free mental health counselling available in 20+ regional Indian languages.',
    availability: '24 × 7 · Toll-free',
  },
  {
    number: '14567',
    name: 'Elderline (Senior Citizens)',
    category: 'Health & Senior',
    description: 'Information, pension guidance, legal support, and rescue assistance for elders.',
    availability: '08:00 – 20:00 · Toll-free',
  },
  {
    number: '14555',
    name: 'Ayushman Bharat (PM-JAY)',
    category: 'Health & Senior',
    description: 'Check eligibility, hospital empanelment, and cashless health cover up to ₹5 lakh.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://pmjay.gov.in',
  },
  {
    number: '15100',
    name: 'NALSA Free Legal Aid',
    category: 'Civic & Legal',
    description: 'National Legal Services Authority providing free legal advice and representation.',
    availability: 'Working hours · Toll-free',
    portal: 'https://nalsa.gov.in',
  },
  {
    number: '1947',
    name: 'Aadhaar (UIDAI) Helpline',
    category: 'Civic & Legal',
    description: 'Aadhaar update status, enrolment centres, and card verification support.',
    availability: '24 × 7 · Toll-free',
    portal: 'https://myaadhaar.uidai.gov.in',
  },
  {
    number: '1912',
    name: 'Electricity Complaints',
    category: 'Civic & Legal',
    description: 'Report power outages, transformer faults, or billing issues across most DISCOMs.',
    availability: '24 × 7',
  },
  {
    number: '139',
    name: 'RailMadad (Indian Railways)',
    category: 'Civic & Legal',
    description: 'PNR enquiries, medical help, cleanliness, and passenger safety on trains.',
    availability: '24 × 7',
    portal: 'https://railmadad.indianrailways.gov.in',
  },
];

export const HERO_IMAGE = '/src/assets/images/hero_civic_center_1797659773995.jpg';
export const SCHEMES_IMAGE = '/src/assets/images/module_schemes_rural_1797659775237.jpg';
export const DOCUMENTS_IMAGE = '/src/assets/images/module_documents_desk_1797659775252.jpg';
export const GRIEVANCES_IMAGE = '/src/assets/images/module_grievance_post_1797659775110.jpg';
