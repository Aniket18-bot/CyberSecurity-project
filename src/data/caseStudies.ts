export interface CaseStudyStep {
  timestamp: string;
  title: string;
  description: string;
  /** If present, user makes a choice at this step */
  choices?: {
    text: string;
    correct: boolean;
    feedback: string;
  }[];
}

export interface CaseStudy {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  impact: string;
  steps: CaseStudyStep[];
  lessons: string[];
}

export const caseStudies: CaseStudy[] = [
  {
    id: "solarwinds",
    title: "SolarWinds Supply Chain Attack",
    category: "malware",
    year: "2020",
    summary: "Russian hackers compromised SolarWinds' Orion software update mechanism, inserting malicious code into updates sent to 18,000+ organizations including US government agencies.",
    impact: "18,000 organizations compromised, including US Treasury, Commerce, and Homeland Security departments.",
    steps: [
      {
        timestamp: "Sep 2019",
        title: "Initial Compromise",
        description: "Attackers gain access to SolarWinds' build environment through compromised credentials. They begin testing code injection into the Orion software build process.",
      },
      {
        timestamp: "Feb 2020",
        title: "Malicious Code Inserted",
        description: "The SUNBURST backdoor is injected into the Orion software update. It's designed to lie dormant for 2 weeks after installation before activating.",
      },
      {
        timestamp: "Mar 2020",
        title: "Trojanized Update Released",
        description: "SolarWinds unknowingly distributes the compromised update to ~18,000 customers. The update is digitally signed, appearing legitimate.",
        choices: [
          { text: "The digital signature should have been enough to trust the update", correct: false, feedback: "Supply chain attacks exploit trust in legitimate vendors. Digital signatures only prove the update came from SolarWinds — not that the code inside was safe." },
          { text: "Organizations should verify update integrity beyond just signatures", correct: true, feedback: "Correct! Defense-in-depth means not relying solely on vendor trust. Network monitoring, behavioral analysis, and zero-trust architecture can catch anomalies." },
        ],
      },
      {
        timestamp: "Jun–Dec 2020",
        title: "Lateral Movement",
        description: "Attackers use the backdoor to move laterally within victim networks, stealing emails and documents. They specifically target government agencies and cybersecurity firms.",
        choices: [
          { text: "Network segmentation would have limited the damage", correct: true, feedback: "Yes! Proper network segmentation and zero-trust principles limit lateral movement even after initial compromise." },
          { text: "Antivirus should have caught the malware", correct: false, feedback: "SUNBURST was specifically designed to evade antivirus by mimicking legitimate SolarWinds traffic and using obfuscation techniques." },
        ],
      },
      {
        timestamp: "Dec 2020",
        title: "Discovery",
        description: "FireEye discovers the breach while investigating the theft of their own red team tools. They trace it back to the SolarWinds update.",
      },
    ],
    lessons: [
      "Supply chain attacks exploit inherent trust in software vendors",
      "Zero-trust architecture limits damage from compromised software",
      "Monitor network traffic for anomalies, even from trusted applications",
      "Regular security audits of build environments are essential",
    ],
  },
  {
    id: "colonial-pipeline",
    title: "Colonial Pipeline Ransomware",
    category: "ransomware",
    year: "2021",
    summary: "The DarkSide ransomware group shut down the largest fuel pipeline in the US, causing gas shortages across the East Coast. Entry point: a single compromised VPN password.",
    impact: "5,500 miles of pipeline shut down. $4.4M ransom paid. Gas shortages and panic buying across southeastern US.",
    steps: [
      {
        timestamp: "Apr 29, 2021",
        title: "Credential Compromise",
        description: "Attackers obtain a VPN account password that was reused from a previous data breach. The account lacked multi-factor authentication.",
        choices: [
          { text: "MFA should have been enabled on all remote access", correct: true, feedback: "Absolutely! MFA would have prevented this attack entirely. A single reused password without MFA led to one of the most disruptive cyberattacks in US history." },
          { text: "Password complexity requirements would have prevented this", correct: false, feedback: "The password may have been complex — it was reused from a breach. No amount of complexity helps if the password is already in attacker databases." },
        ],
      },
      {
        timestamp: "May 6, 2021",
        title: "Ransomware Deployed",
        description: "After days of reconnaissance, DarkSide deploys ransomware encrypting critical business systems. They exfiltrate ~100GB of data before encrypting.",
      },
      {
        timestamp: "May 7, 2021",
        title: "Pipeline Shutdown",
        description: "Colonial Pipeline shuts down all pipeline operations as a precaution — they can't determine if operational technology (OT) systems are also compromised.",
        choices: [
          { text: "They should have kept the pipeline running while investigating", correct: false, feedback: "Without knowing if OT systems were compromised, running the pipeline could have been dangerous. Separating IT and OT networks would have prevented this dilemma." },
          { text: "IT/OT network segmentation would have avoided the shutdown", correct: true, feedback: "Correct! If operational technology was properly isolated from IT systems, the ransomware couldn't have threatened pipeline operations." },
        ],
      },
      {
        timestamp: "May 8, 2021",
        title: "Ransom Payment",
        description: "Colonial pays 75 Bitcoin (~$4.4M) to DarkSide. The FBI later recovers ~$2.3M of the ransom from DarkSide's cryptocurrency wallet.",
      },
      {
        timestamp: "May 12, 2021",
        title: "Pipeline Restart",
        description: "After 6 days, the pipeline gradually restarts operations. The incident triggers executive orders on improving US cybersecurity infrastructure.",
      },
    ],
    lessons: [
      "Multi-factor authentication is non-negotiable for remote access",
      "Never reuse passwords across services",
      "IT and OT networks must be segmented",
      "Incident response plans should be tested regularly",
      "The FBI can sometimes recover ransomware payments",
    ],
  },
  {
    id: "mgm-social-engineering",
    title: "MGM Resorts Social Engineering Attack",
    category: "social-engineering",
    year: "2023",
    summary: "The ALPHV/Scattered Spider group called MGM's IT help desk, impersonated an employee found on LinkedIn, and gained admin access to the entire network in just 10 minutes.",
    impact: "$100M+ in losses. Casino systems, hotel key cards, and booking systems down for 10 days.",
    steps: [
      {
        timestamp: "Sep 10, 2023",
        title: "LinkedIn Reconnaissance",
        description: "Attackers identify MGM employees on LinkedIn, gathering names, job titles, and other details to build convincing pretexts for social engineering calls.",
      },
      {
        timestamp: "Sep 11, 2023",
        title: "Help Desk Vishing Call",
        description: "An attacker calls MGM's IT help desk, impersonates an employee, and convinces them to reset MFA credentials. The entire call takes about 10 minutes.",
        choices: [
          { text: "Help desks should verify identity through callback to known numbers", correct: true, feedback: "Exactly! Identity verification through a separate channel (callback, manager approval) is essential. Social engineering exploits helpful behavior." },
          { text: "The caller knew enough details, so the help desk acted correctly", correct: false, feedback: "Knowing someone's name and job title (from LinkedIn) isn't identity verification. Strict help desk procedures with multi-step verification prevent this." },
        ],
      },
      {
        timestamp: "Sep 11-12, 2023",
        title: "Privilege Escalation",
        description: "With initial access, attackers escalate privileges and deploy the ALPHV ransomware across MGM's network, hitting Okta and Azure AD environments.",
        choices: [
          { text: "Least-privilege access would have limited the blast radius", correct: true, feedback: "Yes! If initial access only granted limited permissions, attackers couldn't have escalated to domain admin and deployed ransomware network-wide." },
          { text: "Better antivirus would have stopped the ransomware", correct: false, feedback: "The attackers had admin credentials — they could disable security tools. The failure was in access control and identity verification, not endpoint protection." },
        ],
      },
      {
        timestamp: "Sep 12-21, 2023",
        title: "Widespread Disruption",
        description: "Casino slot machines, hotel room key cards, reservation systems, and the MGM website all go down. Guests can't check in electronically. The outage lasts 10 days.",
      },
      {
        timestamp: "Oct 2023",
        title: "Recovery & Response",
        description: "MGM refuses to pay the ransom and spends months rebuilding systems. Total estimated losses exceed $100 million.",
      },
    ],
    lessons: [
      "Help desk procedures must include robust identity verification",
      "Limit publicly available employee information on social media",
      "Implement least-privilege access and just-in-time admin access",
      "Social engineering is often more effective than technical hacking",
      "MFA reset procedures are a critical attack surface",
    ],
  },
  {
    id: "deepfake-ceo-fraud",
    title: "Hong Kong Deepfake Video Call Fraud",
    category: "ai-fraud",
    year: "2024",
    summary: "Scammers used AI deepfake technology to impersonate a company's CFO and other executives in a video call, convincing a finance employee to transfer $25.6 million.",
    impact: "$25.6 million stolen through AI-generated deepfake video call impersonating multiple executives.",
    steps: [
      {
        timestamp: "Jan 2024",
        title: "Initial Phishing Email",
        description: "The finance employee receives an email claiming to be from the company's UK-based CFO requesting a secret transaction. The employee is initially suspicious.",
      },
      {
        timestamp: "Jan 2024",
        title: "Deepfake Video Call",
        description: "To dispel suspicion, scammers arrange a video conference call using deepfake technology. Multiple 'colleagues' appear on the call — all AI-generated from public footage.",
        choices: [
          { text: "If you can see someone on video, their identity is confirmed", correct: false, feedback: "Deepfake technology can now create convincing real-time video of anyone using publicly available footage. Video calls no longer guarantee identity." },
          { text: "Always verify large transactions through separate, pre-established channels", correct: true, feedback: "Correct! No matter how convincing the video call, large financial transactions should require verification through pre-established procedures and channels." },
        ],
      },
      {
        timestamp: "Jan 2024",
        title: "Wire Transfers Executed",
        description: "Convinced by the deepfake video call, the employee makes 15 transfers totaling HK$200 million ($25.6M USD) to five different bank accounts.",
        choices: [
          { text: "Multi-person authorization for large transfers would have prevented this", correct: true, feedback: "Yes! Requiring multiple independent approvals for large transactions is a fundamental financial control that can catch social engineering attacks." },
          { text: "Training employees to spot deepfakes is sufficient protection", correct: false, feedback: "While training helps, deepfakes are becoming increasingly difficult to detect. Technical controls (multi-approval, transaction limits) are more reliable." },
        ],
      },
      {
        timestamp: "Feb 2024",
        title: "Discovery",
        description: "The fraud is discovered when the employee contacts the company's head office. By then, the money has been distributed across multiple accounts and is largely unrecoverable.",
      },
    ],
    lessons: [
      "AI deepfakes can impersonate anyone convincingly in real-time video",
      "Financial controls must not rely solely on visual/voice verification",
      "Multi-person authorization is essential for large transactions",
      "Create secret verification codes for high-value requests",
      "Public video/audio footage can be weaponized for deepfake creation",
    ],
  },
];
