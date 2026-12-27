/**
 * All profile content lives here. Edit this file to update the page.
 *
 * Anything wrapped in todo("...") shows as an editable placeholder.
 * Replace the whole todo(...) call with a plain string to publish it.
 */
import {
  Bot,
  Braces,
  Cog,
  Crosshair,
  FileCode2,
  Globe,
  Microscope,
  Network,
  Terminal,
  Workflow,
} from "lucide-react";
import {
  todo,
  type Capability,
  type ContactLink,
  type Editable,
  type FootprintEntry,
  type Milestone,
  type Portrait,
} from "./types";
import { portraitLevels } from "./portrait-levels";

export const identity = {
  name: "mxjoi",
  title: "Cybersecurity Researcher & Developer",
  intro:
    "I study how systems break so they can be built to hold. My work centres on penetration testing, network security and Linux, sharpened through hands-on labs and capture-the-flag challenges.",
  personnelId: "MXJ-001",
  classification: "PUBLIC PROFILE",
  /** Shown over the portrait. Three short facts fit best. */
  facts: [
    { label: "GitHub", value: "mxjoi" },
    { label: "Main system", value: "Kali Linux" },
    { label: "Practice", value: "TryHackMe" },
  ],
  status: "ACTIVE",
  /**
   * The portrait is drawn in letters and symbols from brightness levels. No photograph
   * is published. Set to null to show a placeholder instead.
   */
  portrait: {
    levels: portraitLevels,
    eyes: { left: 35, top: 20, width: 32, height: 17 },
    mouth: { left: 46, top: 54, width: 21, height: 17 },
    face: { left: 3, top: 15, width: 64, height: 71 },
  } as Portrait | null,
};

export const personal: {
  about: Editable;
  interests: string[];
  philosophy: Editable;
  objective: Editable;
} = {
  about:
    "I am a motivated, detail-oriented cybersecurity enthusiast with a strong interest in penetration testing and system administration. I keep building my skills in Linux environments, network security and security tooling through practice on platforms such as TryHackMe and Hack The Box.",
  interests: [
    "Web application security",
    "Network penetration testing",
    "Linux privilege escalation",
    "SOC and blue team fundamentals",
    "CTF problem solving",
    "AI and machine learning",
  ],
  philosophy: todo(
    "Add your technical philosophy: two or three sentences on how you approach security and code.",
  ),
  objective:
    "To become a professional cybersecurity specialist who can identify vulnerabilities, strengthen system defences and help protect digital infrastructure.",
};

export const capabilities: Capability[] = [
  {
    id: "research",
    name: "Cybersecurity Research",
    kind: "Practice",
    icon: Microscope,
    summary: "Working through labs and CTF challenges, then writing up what was found.",
    tools: ["TryHackMe", "Hack The Box"],
    links: ["web", "pentest", "linux", "network", "ai"],
  },
  {
    id: "web",
    name: "Web Application Security",
    kind: "Practice",
    icon: Globe,
    summary: "Mapping web applications and testing them for weaknesses.",
    tools: ["Burp Suite", "sqlmap", "ffuf", "Gobuster", "Nikto", "WPScan"],
    links: ["research", "pentest", "javascript"],
  },
  {
    id: "pentest",
    name: "Penetration Testing",
    kind: "Practice",
    icon: Crosshair,
    summary: "Authorised testing in lab environments, from enumeration to reporting.",
    tools: ["Metasploit", "Hydra", "John the Ripper", "Hashcat"],
    links: ["research", "web", "linux", "network"],
  },
  {
    id: "linux",
    name: "Linux / Kali Linux",
    kind: "Platform",
    icon: Terminal,
    summary: "Kali Linux is the primary operating system for security work.",
    tools: ["Kali Linux", "Bash", "Git"],
    links: ["research", "pentest", "python", "automation", "network"],
  },
  {
    id: "rust",
    name: "Rust",
    kind: "Language",
    icon: Cog,
    summary: "Used for low-level development, with public code on GitHub.",
    tools: ["Cargo"],
    links: ["research"],
  },
  {
    id: "python",
    name: "Python",
    kind: "Language",
    icon: FileCode2,
    summary: "Used for scripting, CTF solutions and data work.",
    tools: ["Pandas", "TensorFlow"],
    links: ["research", "linux", "ai", "automation"],
  },
  {
    id: "javascript",
    name: "JavaScript / TypeScript",
    kind: "Language",
    icon: Braces,
    summary: "Used for building web interfaces.",
    tools: ["HTML", "CSS"],
    links: ["web"],
  },
  {
    id: "ai",
    name: "AI / Local LLM",
    kind: "Practice",
    icon: Bot,
    summary: "A current learning focus alongside security.",
    tools: [],
    links: ["research", "python", "automation"],
  },
  {
    id: "automation",
    name: "Security Automation",
    kind: "Practice",
    icon: Workflow,
    summary: "Scripting repeatable security checks.",
    tools: [],
    links: ["linux", "python", "ai"],
  },
  {
    id: "network",
    name: "Network Security",
    kind: "Practice",
    icon: Network,
    summary: "Discovering, capturing and analysing network traffic.",
    tools: ["Nmap", "Wireshark", "tcpdump", "Netcat", "Aircrack-ng"],
    links: ["research", "pentest", "linux"],
  },
];

/**
 * CVEs, projects and completed work. List a CVE here only if you found it and it is
 * already public. Known CVEs used in a lab belong in the "work" entry for that lab.
 */
export const footprint: FootprintEntry[] = [
  {
    id: "cve-first",
    kind: "cve",
    title: todo("Add a CVE you found: its number and the affected product"),
    detail: todo("Say what the flaw allowed and how it was fixed. Link the public advisory."),
    date: todo("Add date"),
  },
  {
    id: "identity-database",
    kind: "project",
    title: "mxjoi Identity Database",
    detail: "This site: an interactive identity record built as a static web page.",
    date: "Dec 2026",
    context: "TypeScript",
    href: "https://github.com/mxjoi/mxjoi.github.io",
  },
  {
    id: "heveg0x",
    kind: "project",
    title: "heveg0x",
    detail: "A Rust project, with a guide to building 64-bit Windows programs from Linux.",
    date: "Oct 2026",
    context: "Rust",
    href: "https://github.com/mxjoi/heveg0x",
  },
  {
    id: "htb-stream",
    kind: "work",
    title: "Stream write-up",
    detail:
      "Worked from an exposed Spring Boot heap dump to a ClickHouse database, then an XXE flaw in a file parser.",
    date: "Oct 2026",
    context: "Hack The Box",
    href: "https://github.com/mxjoi/CTFs/tree/main/HTB/Stream",
  },
  {
    id: "ad-pivoting",
    kind: "work",
    title: "Active Directory pivoting and domain trust",
    detail: "Reached internal hosts through Ligolo-ng and followed the trust between a child and parent domain.",
    date: "Sep 2026",
    context: "CWF lab",
    href: "https://github.com/mxjoi/CTFs/tree/main/Cyberwarfare/AD-Ligolo-Pivoting",
  },
  {
    id: "htb-wingdata",
    kind: "work",
    title: "WingData write-up",
    detail:
      "Used the known flaw CVE-2025-47812 in Wing FTP Server for access, then analysed an insecure tar extraction.",
    date: "Apr 2026",
    context: "Hack The Box",
    href: "https://github.com/mxjoi/CTFs/tree/main/HTB/WingData",
  },
  {
    id: "badblue",
    kind: "work",
    title: "BadBlue 2.7 exploitation",
    detail: "Took a vulnerable Windows 7 lab machine from service enumeration to administrator access.",
    date: "Mar 2026",
    context: "CCP lab",
    href: "https://github.com/mxjoi/CCP-Lab-Write-Up-BadBlue-Exploitation",
  },
];

export const timeline: Milestone[] = [
  {
    date: "Mar 2023",
    type: "Development",
    title: "Joined GitHub",
    detail: "Opened the account that now holds my public work.",
    href: "https://github.com/mxjoi",
  },
  {
    date: "2025",
    type: "Learning",
    title: "Cisco Networking Academy Learn-A-Thon",
    detail: "Took part in the 2025 Learn-A-Thon.",
  },
  {
    date: "Mar 2026",
    type: "Research",
    title: "BadBlue exploitation lab write-up",
    detail: "Published a write-up of a lab exercise.",
    href: "https://github.com/mxjoi/CCP-Lab-Write-Up-BadBlue-Exploitation",
  },
  {
    date: "Apr 2026",
    type: "Research",
    title: "CTF repository",
    detail: "Started collecting capture-the-flag work in one public place.",
    href: "https://github.com/mxjoi/CTFs",
  },
  {
    date: "Oct 2026",
    type: "Development",
    title: "First public Rust repository",
    detail: todo("Add one line about what this project does."),
  },
  {
    date: todo("Add date"),
    type: "Learning",
    title: "Cisco Networking Academy, Endpoint Security",
    detail: todo("Confirm the date this badge was earned."),
  },
  {
    date: todo("Add date"),
    type: "Research",
    title: todo("Add your next milestone"),
    detail: todo("Describe what you learned, built or published."),
  },
];

export const contact: {
  email: string | null;
  links: ContactLink[];
  action: { label: string; href: string };
} = {
  /** Set an address, for example "name@example.com", to switch the main button to email. */
  email: null,
  links: [
    { label: "GitHub", value: "mxjoi", href: "https://github.com/mxjoi" },
    {
      label: "LinkedIn",
      value: "hkahkrang-aumarhkum",
      href: "https://linkedin.com/in/hkahkrang-aumarhkum",
    },
    { label: "X", value: "@dbx_1uke", href: "https://x.com/dbx_1uke" },
    {
      label: "TryHackMe",
      value: "0xforwh4t",
      href: "https://tryhackme.com/p/0xforwh4t",
    },
  ],
  /** Used while `email` is empty. */
  action: {
    label: "Connect on LinkedIn",
    href: "https://linkedin.com/in/hkahkrang-aumarhkum",
  },
};
