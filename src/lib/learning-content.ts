export interface Lesson {
  id: string;
  icon: string;
  title: string;
  tag: string;
  summary: string;
  points: string[];
  dos: string[];
  donts: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: "otp",
    icon: "🔑",
    title: "OTP Safety",
    tag: "Most abused",
    summary: "One-Time Passwords are the master key to your money. Banks NEVER ask for OTPs — anyone who does is a scammer.",
    points: [
      "An OTP authorises a transaction instantly. Sharing it is the same as signing a blank cheque.",
      "Real banks, RBI and UPI apps never call or message asking for your OTP.",
      "Scammers create urgency — 'account will be blocked in 10 minutes' — so you share without thinking.",
      "Turn on transaction alerts via SMS + email so you spot misuse within seconds.",
    ],
    dos: ["Delete OTP SMS after use", "Enable SIM-lock + app lock on banking apps", "Call 1930 immediately if you shared an OTP by mistake"],
    donts: ["Never read out OTP on a call", "Never enter OTP on a link sent by a stranger", "Never share screen while OTP is visible"],
  },
  {
    id: "upi",
    icon: "💸",
    title: "UPI Fraud Awareness",
    tag: "UPI / GPay / PhonePe",
    summary: "You need a UPI PIN only to SEND money — never to RECEIVE it. Any 'receive' request asking for a PIN is fraud.",
    points: [
      "Collect requests that ask you to enter your UPI PIN to 'receive' cashback, refund or prize are always scams.",
      "Check the payee name and UPI ID carefully — scammers use names like 'PhonePe Refund' with private IDs.",
      "Small test debits (₹1–₹5) followed by a big collect request is a known trap — decline both.",
      "QR codes are for paying, not receiving. Never scan a QR to get money.",
    ],
    dos: ["Decline unknown collect requests", "Verify UPI ID with the person on a separate call", "Set a daily UPI limit in your app"],
    donts: ["Never enter PIN to receive money", "Never scan QR codes from strangers", "Never approve 'refund' collect requests"],
  },
  {
    id: "phishing",
    icon: "🎣",
    title: "Phishing Links",
    tag: "SMS / WhatsApp / Email",
    summary: "Fake bank links steal your login in seconds. Always type the bank address yourself instead of tapping links.",
    points: [
      "Look for misspellings: sb1-online, hdfc-secure-login, icici-kyc-update are impersonations.",
      "Shortened links (bit.ly, tinyurl) hide the real site — expand them first.",
      "Banks never send KYC-update or account-blocked links over SMS or WhatsApp.",
      "Hover / long-press a link to preview the real domain before opening it.",
    ],
    dos: ["Type bank URLs manually", "Use the official app from Play Store / App Store", "Report phishing SMS on 1930 / cybercrime.gov.in"],
    donts: ["Don't tap KYC / refund links", "Don't download APK files from links", "Don't enter passwords on forwarded pages"],
  },
  {
    id: "customercare",
    icon: "📞",
    title: "Fake Customer-Care Calls",
    tag: "Voice fraud",
    summary: "Fraudsters buy ads showing fake helpline numbers. Calling them hands your phone — and money — to criminals.",
    points: [
      "Always take helpline numbers from the back of your card or the official bank website, never Google ads.",
      "Fake agents ask you to install AnyDesk / TeamViewer for 'support' — this gives them full control of your screen.",
      "They may quote your name, last digits of your account, or a recent order to sound genuine.",
      "Banks never ask you to transfer money to a 'safe / verification account'.",
    ],
    dos: ["Hang up and call back on the official number", "Ask for employee ID and verify via branch", "Record the number and report it"],
    donts: ["Never install screen-sharing apps on request", "Never share CVV, OTP or PIN on a call", "Never transfer to a 'safe account'"],
  },
  {
    id: "safe-banking",
    icon: "🏦",
    title: "Safe Online Banking Practices",
    tag: "Everyday habits",
    summary: "A few consistent habits block 95% of digital banking fraud. Make them automatic.",
    points: [
      "Use a separate, strong password for banking + turn on 2-factor authentication everywhere.",
      "Avoid banking on public Wi-Fi. If you must, use mobile data + verify HTTPS lock icon.",
      "Review statements weekly and set ₹1 transaction alerts — small unknown debits are early warnings.",
      "Keep your phone OS, browser and banking apps updated; updates patch security holes.",
    ],
    dos: ["Use biometric + app lock", "Log out after net-banking sessions", "Keep card limits low for online use"],
    donts: ["Don't save passwords in browsers on shared devices", "Don't reuse banking passwords", "Don't keep Bluetooth / screen-share apps always on"],
  },
  {
    id: "report",
    icon: "🚨",
    title: "Report Cybercrime in India",
    tag: "1930 • cybercrime.gov.in",
    summary: "Speed matters: reporting within the 'golden hours' can freeze the fraudster's account and recover money.",
    points: [
      "Call the National Cyber Helpline 1930 immediately (available 24×7). Keep transaction ID, amount, time ready.",
      "File a complaint at cybercrime.gov.in → Report Cyber Crime → Financial Fraud.",
      "Also inform your bank's fraud cell and request a lien / reversal on the transaction.",
      "Save screenshots, SMS, UPI IDs, call recordings and transaction references as evidence — use the Evidence Vault below.",
    ],
    dos: ["Call 1930 first, then file online", "Note the acknowledgement number", "Visit nearest cyber cell with ID + statements if asked"],
    donts: ["Don't delay hoping money returns itself", "Don't delete scammer messages", "Don't pay anyone who promises 'recovery for a fee'"],
  },
];

export interface RiskOption {
  id: string;
  label: string;
  why: string;
  weight: number;
}

export const RISK_OPTIONS: RiskOption[] = [
  { id: "otp", label: "Shared OTP / CVV / PIN with someone", why: "OTP + CVV together allow instant withdrawal. This single action can empty an account in minutes.", weight: 30 },
  { id: "link", label: "Clicked a bank / KYC / refund link from SMS or WhatsApp", why: "Phishing links capture logins or install malware. Even opening them can expose device details.", weight: 18 },
  { id: "remote", label: "Installed AnyDesk / TeamViewer / screen-share app on someone's request", why: "Remote-access apps hand full screen + OTP visibility to the scammer. Banks never ask for this.", weight: 25 },
  { id: "care", label: "Called a customer-care number found on Google / social media", why: "Top search results are often paid fake numbers that route to fraud call centres.", weight: 15 },
  { id: "collect", label: "Approved a UPI collect request or scanned QR to 'receive' money", why: "Receiving money never needs a PIN or QR scan. Approving means you authorised a debit.", weight: 27 },
  { id: "advance", label: "Paid advance for a job, prize, loan or online purchase to a stranger", why: "Advance-fee fraud relies on small upfront payments that are never returned.", weight: 20 },
  { id: "kyc", label: "Shared Aadhaar / PAN photo or bank statement on WhatsApp", why: "ID documents enable SIM-swap and loan fraud in your name long after the first scam.", weight: 14 },
  { id: "wifi", label: "Used public Wi-Fi for banking without VPN", why: "Open Wi-Fi can be sniffed to steal session cookies and credentials.", weight: 8 },
];
