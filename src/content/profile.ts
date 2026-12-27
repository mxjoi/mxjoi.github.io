/**
 * All profile content lives here. Edit this file to update the page.
 *
 * Anything wrapped in todo("...") shows as a line of dashes on the page. The note is only for you.
 * Replace the whole todo(...) call with a plain string to publish it.
 */
import { Bot, Braces, Cog, Crosshair, Globe, Microscope, Network, Workflow } from "lucide-react";
import {
  todo,
  type Capability,
  type ContactLink,
  type Editable,
  type FootprintEntry,
  type Portrait,
  type WriteUpPlatform,
} from "./types";
import { portraitLevels } from "./portrait-levels";

export const identity = {
  name: "mxjoi",
  title: "Cybersecurity Researcher",
  /** One entry per paragraph. The first two are also the description search engines show. */
  intro: [
    "I study how systems break so they can be built to hold.",
    "My work focuses on penetration testing, network security, and Linux, strengthened through hands-on security research, practical labs, and Capture The Flag (CTF) challenges.",
    "I believe in learning by breaking, understanding by investigating, and building more secure systems through knowledge and practice.",
  ],
  /** Shown over the portrait. Three short facts fit best. */
  facts: [
    { label: "GitHub", value: "mxjoi" },
    { label: "Username", value: "Hkahkrang Aumar Hkum" },
    { label: "Worked at", value: "Creatigon.com" },
  ],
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
  about: "i did something awful actually it's my first time on earth.",
  interests: [
    "Web application security",
    "Network penetration testing",
    "Windows & Linux privilege escalation",
    "CTF",
    "AI & ML",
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
    tools: null,
    toolsLabel: "Platforms",
    links: ["web", "pentest", "network", "ai"],
  },
  {
    id: "web",
    name: "Web Application Security",
    kind: "Practice",
    icon: Globe,
    summary: "Mapping web applications and testing them for weaknesses. Also building web interfaces.",
    tools: [
      "Burp Suite",
      "sqlmap",
      "ffuf",
      "Gobuster",
      "Nikto",
      "WPScan",
      "JavaScript / TypeScript",
      "HTML",
      "CSS",
    ],
    links: ["research", "pentest", "javascript"],
  },
  {
    id: "pentest",
    name: "Penetration Testing",
    kind: "Practice",
    icon: Crosshair,
    summary: "Authorised testing in lab environments, from enumeration to reporting.",
    tools: ["Metasploit", "Hydra", "John the Ripper", "Hashcat", "Bash", "Python"],
    toolsLabel: "Tools and languages",
    links: ["research", "web", "network"],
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
    tools: ["Pandas", "TensorFlow"],
    links: ["research", "automation"],
  },
  {
    id: "automation",
    name: "Security Automation",
    kind: "Practice",
    icon: Workflow,
    summary: "Scripting repeatable security checks.",
    tools: [],
    links: ["ai"],
  },
  {
    id: "network",
    name: "Network Security",
    kind: "Practice",
    icon: Network,
    summary: "Discovering, capturing and analysing network traffic.",
    tools: ["Nmap", "Wireshark", "tcpdump", "Netcat", "Aircrack-ng"],
    links: ["research", "pentest"],
  },
];

/**
 * CVEs and projects. Write-ups are added to the Footprint automatically from `writeUps`.
 * List a CVE here only if you found it and it is already public. Known CVEs used in a
 * lab belong in that lab's write-up.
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
    id: "heveg0x",
    kind: "project",
    title: "heveg0x",
    detail: "A Rust project, with a guide to building 64-bit Windows programs from Linux.",
    date: "Oct 2026",
    context: "Rust",
    href: "https://github.com/mxjoi/heveg0x",
  },
];

/** Write-ups by platform, shown in the Footprint. Only add challenges the platform allows you to publish. */
export const writeUps: WriteUpPlatform[] = [
  {
    name: "Hack The Box",
    logo: "/logos/hack-the-box.svg",
    entries: [
      {
        title: "Stream",
        detail:
          "Worked from an exposed Spring Boot heap dump to a ClickHouse database, then an XXE flaw in a file parser.",
        date: "Oct 2026",
        href: "https://github.com/mxjoi/CTFs/tree/main/HTB/Stream",
      },
      {
        title: "WingData",
        detail:
          "Used the known flaw CVE-2025-47812 in Wing FTP Server for access, then analysed an insecure tar extraction.",
        date: "Apr 2026",
        href: "https://github.com/mxjoi/CTFs/tree/main/HTB/WingData",
      },
    ],
  },
  { name: "Root-Me", logo: "/logos/root-me.svg", entries: [] },
  { name: "pwn.college", logo: "/logos/pwn-college.webp", entries: [] },
  {
    name: "TryHackMe",
    logo: "/logos/tryhackme.svg",
    entries: [
      {
        title: "Include",
        detail: "Used a file inclusion flaw to read the SSH log, then ran commands by writing PHP into it.",
        date: "Apr 2026",
        href: "https://github.com/mxjoi/CTFs/tree/main/Tryhackme/include",
      },
    ],
  },
];

export const contact: {
  email: string | null;
  links: ContactLink[];
  action: { label: string; href: string };
} = {
  /** Set an address, for example "name@example.com", to switch the main button to email. */
  email: "aumarhkum@gmail.com",
  links: [
    { label: "GitHub", value: "mxjoi", href: "https://github.com/mxjoi" },
    {
      label: "LinkedIn",
      value: "hkahkrang-aumarhkum",
      href: "https://linkedin.com/in/hkahkrang-aumarhkum",
    },
    { label: "X", value: "@dbx_1uke", href: "https://x.com/dbx_1uke" },
  ],
  /** Used while `email` is empty. */
  action: {
    label: "Connect on LinkedIn",
    href: "https://linkedin.com/in/hkahkrang-aumarhkum",
  },
};
