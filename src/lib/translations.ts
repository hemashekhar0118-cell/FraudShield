export type Lang = "en" | "kn" | "hi" | "te";

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
];

type Dict = Record<string, string>;

const en: Dict = {
  dashboard: "Dashboard",
  messageDetector: "Message Detector",
  urlScanner: "URL Scanner",
  upiChecker: "UPI Safety",
  voiceAnalyzer: "Voice Scam Check",
  riskAssessment: "Risk Assessment",
  history: "Scam History",
  evidence: "Evidence Vault",
  learning: "Safety Learning",
  profile: "Profile & Settings",
  welcome: "Welcome back",
  welcomeSub: "Your banking shield is active. Run a quick check before you trust any message, link or payment request.",
  totalScans: "Total scans",
  threats: "Threats detected",
  safeChecks: "Likely-safe checks",
  apiLive: "Detection service",
  quickTools: "Quick access to security tools",
  recentActivity: "Recent scan activity",
  noScans: "No scans yet — run your first check to build your protection history.",
  tagline: "AI-powered banking fraud awareness & detection",
};

const kn: Dict = {
  dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
  messageDetector: "ಸಂದೇಶ ಪರಿಶೀಲನೆ",
  urlScanner: "URL ಸ್ಕ್ಯಾನರ್",
  upiChecker: "UPI ಸುರಕ್ಷತೆ",
  voiceAnalyzer: "ಧ್ವನಿ ವಂಚನೆ ಪರಿಶೀಲನೆ",
  riskAssessment: "ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ",
  history: "ವಂಚನೆ ಇತಿಹಾಸ",
  evidence: "ಸಾಕ್ಷ್ಯ ಸಂಗ್ರಹ",
  learning: "ಸುರಕ್ಷತಾ ಕಲಿಕೆ",
  profile: "ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್",
  welcome: "ಮರಳಿ ಸ್ವಾಗತ",
  welcomeSub: "ನಿಮ್ಮ ಬ್ಯಾಂಕಿಂಗ್ ರಕ್ಷಣೆ ಸಕ್ರಿಯವಾಗಿದೆ. ಯಾವುದೇ ಸಂದೇಶ, ಲಿಂಕ್ ಅಥವಾ ಪಾವತಿ ವಿನಂತಿಯನ್ನು ನಂಬುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.",
  totalScans: "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು",
  threats: "ಪತ್ತೆಯಾದ ಬೆದರಿಕೆಗಳು",
  safeChecks: "ಸುರಕ್ಷಿತ ಪರಿಶೀಲನೆಗಳು",
  apiLive: "ಪತ್ತೆ ಸೇವೆ",
  quickTools: "ಭದ್ರತಾ ಪರಿಕರಗಳಿಗೆ ತ್ವರಿತ ಪ್ರವೇಶ",
  recentActivity: "ಇತ್ತೀಚಿನ ಸ್ಕ್ಯಾನ್ ಚಟುವಟಿಕೆ",
  noScans: "ಇನ್ನೂ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ಇಲ್ಲ — ನಿಮ್ಮ ರಕ್ಷಣಾ ಇತಿಹಾಸವನ್ನು ನಿರ್ಮಿಸಲು ಮೊದಲ ಪರಿಶೀಲನೆ ನಡೆಸಿ.",
  tagline: "AI-ಚಾಲಿತ ಬ್ಯಾಂಕಿಂಗ್ ವಂಚನೆ ಜಾಗೃತಿ ಮತ್ತು ಪತ್ತೆ",
};

const hi: Dict = {
  dashboard: "डैशबोर्ड",
  messageDetector: "संदेश जांच",
  urlScanner: "URL स्कैनर",
  upiChecker: "UPI सुरक्षा",
  voiceAnalyzer: "वॉइस स्कैम जांच",
  riskAssessment: "जोखिम मूल्यांकन",
  history: "स्कैम इतिहास",
  evidence: "साक्ष्य संग्रह",
  learning: "सुरक्षा शिक्षा",
  profile: "प्रोफ़ाइल और सेटिंग्स",
  welcome: "वापसी पर स्वागत है",
  welcomeSub: "आपकी बैंकिंग सुरक्षा सक्रिय है। किसी भी संदेश, लिंक या भुगतान अनुरोध पर भरोसा करने से पहले जांच करें।",
  totalScans: "कुल स्कैन",
  threats: "पकड़े गए खतरे",
  safeChecks: "सुरक्षित जांचें",
  apiLive: "डिटेक्शन सेवा",
  quickTools: "सुरक्षा उपकरणों तक त्वरित पहुंच",
  recentActivity: "हाल की स्कैन गतिविधि",
  noScans: "अभी तक कोई स्कैन नहीं — अपना सुरक्षा इतिहास बनाने के लिए पहली जांच करें।",
  tagline: "AI-संचालित बैंकिंग धोखाधड़ी जागरूकता व पहचान",
};

const te: Dict = {
  dashboard: "డాష్‌బోర్డ్",
  messageDetector: "సందేశ తనిఖీ",
  urlScanner: "URL స్కానర్",
  upiChecker: "UPI భద్రత",
  voiceAnalyzer: "వాయిస్ స్కామ్ తనిఖీ",
  riskAssessment: "రిస్క్ అంచనా",
  history: "స్కామ్ చరిత్ర",
  evidence: "సాక్ష్యాల సేకరణ",
  learning: "భద్రతా అభ్యాసం",
  profile: "ప్రొఫైల్ & సెట్టింగ్‌లు",
  welcome: "తిరిగి స్వాగతం",
  welcomeSub: "మీ బ్యాంకింగ్ రక్షణ యాక్టివ్‌గా ఉంది. ఏ సందేశం, లింక్ లేదా చెల్లింపు అభ్యర్థనను నమ్మే ముందు తనిఖీ చేయండి.",
  totalScans: "మొత్తం స్కాన్‌లు",
  threats: "గుర్తించిన బెదిరింపులు",
  safeChecks: "సురక్షిత తనిఖీలు",
  apiLive: "డిటెక్షన్ సేవ",
  quickTools: "భద్రతా సాధనాలకు త్వరిత ప్రాప్యత",
  recentActivity: "ఇటీవలి స్కాన్ కార్యాచరణ",
  noScans: "ఇంకా స్కాన్‌లు లేవు — మీ రక్షణ చరిత్రను నిర్మించడానికి మొదటి తనిఖీ చేయండి.",
  tagline: "AI-ఆధారిత బ్యాంకింగ్ మోస అవగాహన & గుర్తింపు",
};

export const STRINGS: Record<Lang, Dict> = { en, kn, hi, te };

export function t(lang: Lang, key: string): string {
  return STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
}
