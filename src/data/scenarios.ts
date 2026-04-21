export interface ScenarioChoice {
  text: string;
  outcome: "safe" | "partial" | "breach";
  feedback: string;
  points: number;
}

export interface Scenario {
  id: string;
  title: string;
  category: "phishing" | "malware" | "social-engineering" | "ai-fraud" | "ransomware";
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  situation: string;
  choices: ScenarioChoice[];
  tip: string;
  icon: string;
}

export const scenarios: Scenario[] = [
  // ── PHISHING ──────────────────────────────────────────
  {
    id: "phish-01",
    title: "Suspicious Email from IT",
    category: "phishing",
    difficulty: "beginner",
    description: "You receive an email claiming to be from your IT department.",
    situation: `You receive an email with the subject line "URGENT: Password Reset Required". The email says:\n\n"Dear Employee,\n\nYour account will be deactivated in 24 hours unless you reset your password immediately. Click the link below to verify your identity:\n\nhttps://company-security-update.xyz/reset\n\nIT Support Team"\n\nThe sender address shows: itsupport@c0mpany-mail.net`,
    choices: [
      { text: "Click the link and reset your password immediately", outcome: "breach", feedback: "This is a phishing email! The domain 'c0mpany-mail.net' uses a zero instead of 'o' and the link goes to an external site. Never click suspicious links.", points: 0 },
      { text: "Forward the email to colleagues to warn them", outcome: "partial", feedback: "While your intent is good, forwarding phishing emails can accidentally spread the threat. Instead, report it directly to your IT security team.", points: 30 },
      { text: "Report the email to IT security and delete it", outcome: "safe", feedback: "Excellent! You correctly identified the phishing attempt. The spoofed domain, urgency tactics, and suspicious link are all red flags. Always report and delete.", points: 100 },
      { text: "Reply to the email asking if it's legitimate", outcome: "partial", feedback: "Replying to a phishing email confirms your address is active and can lead to more targeted attacks. Contact IT through official channels instead.", points: 20 },
    ],
    tip: "Always check the sender's email domain carefully. Legitimate companies never use urgency to force immediate action on security matters.",
    icon: "Mail",
  },
  {
    id: "phish-02",
    title: "QR Code on a Flyer",
    category: "phishing",
    difficulty: "intermediate",
    description: "A flyer in a coffee shop offers free Wi-Fi via a QR code.",
    situation: `You're at a coffee shop and notice a printed flyer on the table:\n\n"FREE PREMIUM WI-FI!\nScan this QR code for instant high-speed access.\nNo password needed – just scan and surf!"\n\nThe QR code has a small sticker placed over what appears to be the original code. The flyer doesn't have any official branding from the coffee shop.`,
    choices: [
      { text: "Scan the QR code to get free Wi-Fi", outcome: "breach", feedback: "The sticker over the original code is a huge red flag – attackers replace legitimate QR codes with malicious ones. Scanning could redirect you to a credential-harvesting site or trigger a malware download.", points: 0 },
      { text: "Ask the barista if the flyer is from the shop", outcome: "safe", feedback: "Smart move! Verifying with staff is the safest approach. QR code tampering (\"quishing\") is a growing attack vector where criminals paste malicious codes over legitimate ones.", points: 100 },
      { text: "Scan it but don't enter any personal info", outcome: "partial", feedback: "Even without entering info, scanning a malicious QR code can redirect to exploit pages or trigger automatic downloads. It's best to verify first.", points: 30 },
    ],
    tip: "Never scan QR codes from untrusted sources. Attackers can place stickers with malicious codes over legitimate ones. Always verify with the establishment.",
    icon: "QrCode",
  },
  {
    id: "phish-03",
    title: "Delivery Notification SMS",
    category: "phishing",
    difficulty: "beginner",
    description: "You get a text about a package that needs address confirmation.",
    situation: `You receive an SMS:\n\n"UPS: Your package #UPS9374826 could not be delivered. Please confirm your address and pay the $1.99 redelivery fee here: http://ups-redelivery.info/confirm"\n\nYou weren't expecting any deliveries today.`,
    choices: [
      { text: "Click the link and pay the small fee", outcome: "breach", feedback: "This is smishing (SMS phishing). The domain 'ups-redelivery.info' isn't official UPS. The small fee is designed to harvest your credit card details.", points: 0 },
      { text: "Go to the official UPS website and check tracking", outcome: "safe", feedback: "Exactly right! Always navigate to the official site directly. Legitimate delivery services don't send payment links via SMS for redelivery.", points: 100 },
      { text: "Reply STOP to unsubscribe", outcome: "partial", feedback: "Replying confirms your number is active and monitored, leading to more scam messages. Ignore and delete instead.", points: 20 },
    ],
    tip: "Legitimate delivery companies won't ask for payment via SMS links. Always track packages through official websites or apps.",
    icon: "MessageSquare",
  },

  // ── MALWARE ───────────────────────────────────────────
  {
    id: "malware-01",
    title: "Free Software Download",
    category: "malware",
    difficulty: "beginner",
    description: "A website offers a free premium version of popular software.",
    situation: `You find a website offering a free download of a premium video editing software that normally costs $299. The site says:\n\n"Download Premium Video Editor PRO - 100% FREE! No registration needed! Direct download link below."\n\nThe website URL is: free-software-downloads-2024.com\nThe download button is large and flashing.`,
    choices: [
      { text: "Download it - free software is great!", outcome: "breach", feedback: "This is almost certainly malware disguised as free software. Pirated software is one of the most common malware distribution methods.", points: 0 },
      { text: "Search for reviews of this website first", outcome: "partial", feedback: "Good instinct to research, but legitimate premium software is never offered for free on third-party sites. The safest choice is to avoid it entirely.", points: 40 },
      { text: "Close the website and only download from official sources", outcome: "safe", feedback: "Perfect decision! If software is normally paid, a free version from an unknown site is almost always malware.", points: 100 },
    ],
    tip: "If it seems too good to be true, it probably is. Only download software from official sources and verified app stores.",
    icon: "Download",
  },
  {
    id: "malware-02",
    title: "USB Drive in the Parking Lot",
    category: "malware",
    difficulty: "intermediate",
    description: "You find a USB drive labeled 'Confidential - Salary Data' in your office parking lot.",
    situation: `Walking into work, you find a USB flash drive on the ground near the building entrance. It has a label that reads:\n\n"Q4 Salary Review – CONFIDENTIAL – HR Department"\n\nA colleague suggests plugging it in to find the owner. Your curiosity is piqued – you'd love to know what others are earning.`,
    choices: [
      { text: "Plug it into your work computer to find the owner", outcome: "breach", feedback: "This is a classic USB drop attack (\"baiting\"). Attackers deliberately leave infected drives in public areas. Plugging it in can auto-execute malware, install keyloggers, or give remote access to your system.", points: 0 },
      { text: "Plug it into a personal device instead of your work computer", outcome: "partial", feedback: "Using a personal device doesn't make it safe – the malware can still steal your personal data, passwords, and spread to other devices on your network.", points: 15 },
      { text: "Turn the USB drive in to IT security without plugging it in", outcome: "safe", feedback: "Excellent! Never plug in unknown USB devices. IT security has isolated sandboxed environments to safely analyze suspicious devices.", points: 100 },
    ],
    tip: "Never plug unknown USB drives into any device. USB drop attacks exploit human curiosity. Always hand unknown devices to IT security.",
    icon: "Usb",
  },
  {
    id: "malware-03",
    title: "Browser Extension for Discounts",
    category: "malware",
    difficulty: "intermediate",
    description: "A popup recommends a browser extension that finds coupon codes automatically.",
    situation: `While shopping online, a popup appears:\n\n"🎉 SaveMax Extension – Automatically finds and applies the BEST coupon codes at checkout! Trusted by 2 million users!"\n\nThe extension requests permissions to:\n• Read and change all data on all websites\n• Read your browsing history\n• Manage your downloads`,
    choices: [
      { text: "Install it – saving money sounds great", outcome: "breach", feedback: "The excessive permissions are a major red flag. 'Read and change all data on all websites' means it can steal passwords, credit card info, and inject malicious code into every page you visit.", points: 0 },
      { text: "Install it but restrict its permissions in settings", outcome: "partial", feedback: "Some browsers allow permission restriction, but a malicious extension can still find ways to exfiltrate data. The permissions requested are far beyond what a coupon tool needs.", points: 25 },
      { text: "Decline and only install extensions from verified stores with minimal permissions", outcome: "safe", feedback: "Great choice! Always check what permissions an extension requests. A coupon tool should never need access to ALL your data on ALL websites.", points: 100 },
    ],
    tip: "Always review browser extension permissions carefully. If an extension asks for more access than its function requires, it's likely malicious or overly invasive.",
    icon: "Puzzle",
  },

  // ── SOCIAL ENGINEERING ────────────────────────────────
  {
    id: "se-01",
    title: "Phone Call from 'Bank Security'",
    category: "social-engineering",
    difficulty: "intermediate",
    description: "Someone claiming to be from your bank calls about suspicious activity.",
    situation: `You receive a phone call from someone claiming to be from your bank's fraud department. The caller says:\n\n"We've detected unauthorized transactions on your account totaling $2,847. To secure your account, I need to verify your identity. Can you please confirm your account number, date of birth, and the last 4 digits of your Social Security Number?"\n\nThe caller ID shows your bank's name.`,
    choices: [
      { text: "Provide the information - they need to secure your account", outcome: "breach", feedback: "This is a social engineering attack! Caller ID can be spoofed. Your real bank would never ask for your full account details over an incoming call.", points: 0 },
      { text: "Hang up and call your bank using the number on your card", outcome: "safe", feedback: "Perfect response! Always hang up and call back using a verified number. Your real bank will have a record of any genuine fraud alerts.", points: 100 },
      { text: "Give only your name but refuse other details", outcome: "partial", feedback: "Better than giving full details, but even confirming your name validates the attacker's information. The safest approach is to hang up and call back on a verified number.", points: 40 },
    ],
    tip: "Banks will never ask for sensitive information on incoming calls. Always hang up and call back using the official number on your card or bank statement.",
    icon: "Phone",
  },
  {
    id: "se-02",
    title: "Tailgating at the Office",
    category: "social-engineering",
    difficulty: "beginner",
    description: "A stranger asks you to hold the door to the secure office area.",
    situation: `You badge into your office's secure area. A person in business attire, carrying a laptop bag and coffee, rushes up behind you:\n\n"Hey! Can you hold the door? I left my badge at my desk and I'm already late for a meeting with the VP. Thanks so much!"\n\nYou don't recognize them, but they seem friendly and professional.`,
    choices: [
      { text: "Hold the door – they look like they work here", outcome: "breach", feedback: "This is 'tailgating' – one of the most common physical security breaches. Attackers dress professionally to blend in. Once inside, they can steal data, plant devices, or access systems.", points: 0 },
      { text: "Politely direct them to the reception desk to get a visitor pass", outcome: "safe", feedback: "Perfect! Never let anyone bypass security controls, no matter how professional they look. Reception can verify their identity and issue proper access.", points: 100 },
      { text: "Ask for their name so you can verify with the receptionist", outcome: "partial", feedback: "Better than letting them in, but a prepared attacker will have a fake name ready. Direct them to reception where proper ID verification happens.", points: 50 },
    ],
    tip: "Never hold secure doors for anyone you don't personally recognize. Politely redirect them to reception. Physical security is just as important as digital security.",
    icon: "DoorOpen",
  },
  {
    id: "se-03",
    title: "Urgent Wire Transfer Request",
    category: "social-engineering",
    difficulty: "advanced",
    description: "Your CEO emails asking for an emergency wire transfer.",
    situation: `You receive an email from what appears to be your CEO's email address:\n\n"Hi,\n\nI'm in a confidential meeting and need you to process an urgent wire transfer of $45,000 to a new vendor. This is time-sensitive and I can't take calls right now. I'll explain later.\n\nPlease don't discuss this with anyone else.\n\nThanks,\n[CEO Name]"\n\nThe email signature and formatting look identical to your CEO's usual emails.`,
    choices: [
      { text: "Process the transfer immediately – the CEO needs it done", outcome: "breach", feedback: "This is a Business Email Compromise (BEC) attack. Attackers spoof or hack executive email accounts. The secrecy and urgency are classic manipulation tactics.", points: 0 },
      { text: "Call the CEO on their known phone number to verify", outcome: "safe", feedback: "Excellent! Always verify unusual financial requests through a separate communication channel. BEC attacks cost businesses billions annually.", points: 100 },
      { text: "Email back asking for more details", outcome: "partial", feedback: "If the email is compromised, the attacker will respond with convincing details. Always verify through a different channel (phone call, in-person) – never through the same potentially compromised channel.", points: 25 },
    ],
    tip: "Business Email Compromise (BEC) is one of the costliest cybercrimes. Always verify unusual financial requests through a separate, trusted communication channel.",
    icon: "Mail",
  },

  // ── AI FRAUD ──────────────────────────────────────────
  {
    id: "ai-01",
    title: "AI-Generated Job Offer",
    category: "ai-fraud",
    difficulty: "advanced",
    description: "You receive a personalized video message from a recruiter.",
    situation: `You receive a LinkedIn message with a video from a recruiter at a well-known tech company. The video shows a person who appears to be a senior HR manager, calling you by name and offering a remote position with a $150,000 salary.\n\nThe message asks you to:\n1. Fill out a "pre-employment" form with your SSN and bank details\n2. Download their "secure communication app"\n3. Pay a $200 "background check fee"`,
    choices: [
      { text: "Fill out the form - this is an amazing opportunity", outcome: "breach", feedback: "This is an AI deepfake scam! The video was AI-generated. Legitimate companies never ask for SSN or bank details before hiring, and never charge fees to applicants.", points: 0 },
      { text: "Verify the recruiter's identity through the company's official website", outcome: "safe", feedback: "Excellent! Always verify job offers through official company channels. AI-generated deepfakes are increasingly realistic.", points: 100 },
      { text: "Accept but refuse to pay the fee", outcome: "partial", feedback: "While refusing the fee is smart, the downloaded 'app' is likely malware, and any information you provide can be used for identity theft.", points: 25 },
    ],
    tip: "AI-generated deepfakes can create convincing videos of real or fake people. Always verify job offers through official company websites and never pay fees to get hired.",
    icon: "Bot",
  },
  {
    id: "ai-02",
    title: "Deepfake Voice Call from Family",
    category: "ai-fraud",
    difficulty: "advanced",
    description: "You get a frantic call from someone who sounds exactly like your child.",
    situation: `Your phone rings and you hear your teenager's voice, crying:\n\n"Mom/Dad, I've been in a car accident! I'm hurt and I need you to send money right now for the hospital. Please don't call my regular phone – it's broken. Send $3,000 via Zelle to this number..."\n\nThe voice sounds exactly like your child. The caller is emotional and begging you to hurry.`,
    choices: [
      { text: "Send the money immediately – your child is in danger", outcome: "breach", feedback: "This is an AI voice cloning scam. Attackers can clone anyone's voice from just a few seconds of social media audio. Always verify through a separate channel before sending money.", points: 0 },
      { text: "Hang up and call your child's actual phone number", outcome: "safe", feedback: "Perfect response! AI can now clone voices with frightening accuracy. Always verify emergency calls by contacting the person directly through known channels.", points: 100 },
      { text: "Ask the caller a personal question only your child would know", outcome: "partial", feedback: "Better than sending money blindly, but sophisticated attackers may research personal details from social media. The safest step is to call back on a known number.", points: 40 },
    ],
    tip: "AI voice cloning can replicate anyone's voice from short audio clips. If you get an emergency call asking for money, always verify by calling the person back on their known number.",
    icon: "PhoneCall",
  },
  {
    id: "ai-03",
    title: "AI-Written Spear Phishing",
    category: "ai-fraud",
    difficulty: "intermediate",
    description: "A perfectly written email references your recent conference talk.",
    situation: `You receive an email after presenting at a cybersecurity conference:\n\n"Hi [Your Name],\n\nGreat presentation on Zero Trust Architecture at CyberCon yesterday! I especially liked your point about micro-segmentation. I wrote a follow-up article referencing your talk – would love your feedback before I publish:\n\n[View Draft Article - Google Docs]\n\nBest,\nDr. Sarah Chen\nCybersecurity Researcher, MIT"\n\nThe email is well-written with no grammar errors. The link goes to a Google Docs-lookalike URL.`,
    choices: [
      { text: "Click the link – it's relevant to your work", outcome: "breach", feedback: "This is AI-powered spear phishing. Attackers use AI to craft highly personalized emails using public information about your talks and interests. The link leads to a credential-harvesting page.", points: 0 },
      { text: "Search for 'Dr. Sarah Chen MIT' to verify the sender exists", outcome: "partial", feedback: "Good instinct, but attackers may use real names. The key red flag is the URL – hover over links to check they go where they claim.", points: 50 },
      { text: "Hover over the link to check the real URL, and verify the sender independently", outcome: "safe", feedback: "Excellent! Always inspect URLs before clicking. AI makes phishing emails more convincing than ever – verification through independent channels is essential.", points: 100 },
    ],
    tip: "AI enables attackers to write flawless, highly personalized phishing emails. Always hover over links to check URLs and verify senders through independent channels.",
    icon: "Brain",
  },

  // ── RANSOMWARE ────────────────────────────────────────
  {
    id: "ransom-01",
    title: "Locked Out of Your Files",
    category: "ransomware",
    difficulty: "intermediate",
    description: "Your computer displays a ransom message demanding payment.",
    situation: `You turn on your work computer and see a full-screen message:\n\n"YOUR FILES HAVE BEEN ENCRYPTED\n\nAll your documents, photos, and databases are now encrypted with military-grade encryption. To recover your files, you must pay 0.5 Bitcoin ($15,000) within 48 hours.\n\nSend payment to: bc1q84x...k9f2\n\nWARNING: Do not attempt to decrypt files yourself or contact law enforcement."`,
    choices: [
      { text: "Pay the ransom to recover your files", outcome: "breach", feedback: "Never pay ransomware! There's no guarantee you'll get your files back, and paying funds criminal organizations.", points: 0 },
      { text: "Try to decrypt the files yourself using online tools", outcome: "partial", feedback: "Some ransomware has known decryption tools, but attempting this without expertise could worsen the situation. Disconnect and contact IT first.", points: 30 },
      { text: "Disconnect from network, report to IT security, and restore from backups", outcome: "safe", feedback: "Perfect response! Disconnecting prevents further spread. Regular backups are the best defense against ransomware.", points: 100 },
    ],
    tip: "Regular backups are your best defense against ransomware. Never pay the ransom – it funds criminals and doesn't guarantee recovery.",
    icon: "Lock",
  },
  {
    id: "ransom-02",
    title: "Suspicious Email Attachment",
    category: "ransomware",
    difficulty: "beginner",
    description: "A client sends an unexpected invoice as a macro-enabled document.",
    situation: `You receive an email from a client's address:\n\n"Hi,\n\nPlease find attached the updated invoice for last month's services. Let me know if you have questions.\n\nBest regards"\n\nAttachment: Invoice_March_2024.docm\n\nWhen you open the file, Microsoft Word shows a yellow bar: "SECURITY WARNING: Macros have been disabled. Click 'Enable Content' to view this document properly."`,
    choices: [
      { text: "Click 'Enable Content' to see the invoice", outcome: "breach", feedback: "Enabling macros in an unexpected .docm file is extremely dangerous. Macro-enabled documents are one of the top ransomware delivery methods. The macros download and execute ransomware.", points: 0 },
      { text: "Contact the client through a separate channel to verify they sent it", outcome: "safe", feedback: "Perfect! Verifying unexpected attachments through a different channel (phone, separate email) is crucial. The client's email may have been compromised.", points: 100 },
      { text: "Open it but don't enable macros", outcome: "partial", feedback: "Not enabling macros is good, but some advanced malware can exploit vulnerabilities even without macros. It's safest to verify with the sender first.", points: 50 },
    ],
    tip: "Never enable macros in unexpected email attachments. The .docm extension indicates macro-enabled content – a favorite delivery method for ransomware. Verify with the sender first.",
    icon: "FileWarning",
  },
  {
    id: "ransom-03",
    title: "Public Wi-Fi File Sharing",
    category: "ransomware",
    difficulty: "intermediate",
    description: "Your laptop prompts you to accept a file while on public Wi-Fi at the airport.",
    situation: `You're working on your laptop at the airport using the free Wi-Fi. Suddenly a notification appears:\n\n"AirDrop/Nearby Share: 'Airport_Free_VPN_Setup.exe' from 'Airport IT Support'\n\nWould you like to accept this file?"\n\nYou notice your file sharing was left enabled from a previous session.`,
    choices: [
      { text: "Accept it – airport IT is providing a VPN for travelers", outcome: "breach", feedback: "This is an attacker using proximity-based file sharing to distribute malware. Airport IT would never push executable files to passengers. The .exe file is almost certainly ransomware or a trojan.", points: 0 },
      { text: "Decline the file and disable file sharing", outcome: "safe", feedback: "Correct! Always decline unexpected file transfers and disable sharing features (AirDrop, Nearby Share) when on public networks.", points: 100 },
      { text: "Accept but scan with antivirus before opening", outcome: "partial", feedback: "Better than opening immediately, but new malware often evades antivirus. The safest approach is to never accept files from unknown sources on public networks.", points: 30 },
    ],
    tip: "Always disable file sharing (AirDrop, Nearby Share, Bluetooth) on public networks. Never accept files from unknown sources, and be skeptical of anything claiming to be from 'IT support' in public spaces.",
    icon: "Wifi",
  },
];

export const categoryInfo = {
  phishing: { label: "Phishing", color: "neon-cyan", description: "Identify and avoid deceptive emails and messages" },
  malware: { label: "Malware", color: "neon-red", description: "Recognize and prevent malicious software threats" },
  "social-engineering": { label: "Social Engineering", color: "neon-purple", description: "Defend against manipulation tactics" },
  "ai-fraud": { label: "AI Fraud", color: "neon-green", description: "Spot AI-generated scams and deepfakes" },
  ransomware: { label: "Ransomware", color: "neon-red", description: "Handle file encryption attacks safely" },
};

export const badges = [
  { id: "first-mission", name: "First Mission", description: "Complete your first scenario", icon: "🛡️", requirement: 1 },
  { id: "quick-learner", name: "Quick Learner", description: "Get 3 perfect scores in a row", icon: "⚡", requirement: 3 },
  { id: "phish-hunter", name: "Phish Hunter", description: "Complete all phishing scenarios", icon: "🎣", requirement: 1 },
  { id: "guardian", name: "Digital Guardian", description: "Complete 5 scenarios", icon: "🏆", requirement: 5 },
  { id: "elite", name: "Cyber Elite", description: "Score 100% on all scenarios", icon: "💎", requirement: 5 },
];
