import type { PortfolioData } from "@/types/portfolio";

/**
 * Everything on the page, and on the résumé at /resume, comes from this file.
 */
export const portfolioData: PortfolioData = {
  name: "Mohammed Saif",
  headline: "Web and UI Head at E-Cell MJCET. Computer science student and web developer in Hyderabad.",
  statement:
    "I build for the web and the devices behind it, pairing front-end craft with back-end logic. I also lead: today I run web and UI for the Entrepreneurship Cell at my college.",
  facts: [
    { label: "Now", value: "Web and UI Head, Entrepreneurship Cell, MJCET" },
    { label: "Studying", value: "B.E. Computer Science Engineering, class of 2028" },
    { label: "Based in", value: "Hyderabad, India" },
    { label: "Open to", value: "Internships, freelance work and collaborations" },
  ],
  email: "mohammedsaifms2006@gmail.com",
  resume: "/Mohammed-Saif-Resume.pdf",

  experience: [
    { title: "Web and UI Head", organisation: "Entrepreneurship Cell, MJCET", start: "2026-09" },
    { title: "Core Team, Tech", organisation: "Entrepreneurship Cell, MJCET", start: "2026-03", end: "2026-09" },
    { title: "Campus Representative", organisation: "GeeksforGeeks", start: "2026-06", end: "2026-12" },
    { title: "Chief Technology Officer", organisation: "Sticker Verse", start: "2026-06", end: "2026-09" },
    {
      title: "Web Dev Team Member",
      organisation: "TSIG, Technology Special Interest Group",
      start: "2025-11",
      end: "2026-08",
    },
    {
      title: "Cyber Security Team Member",
      organisation: "Google Developer Groups on Campus, MJCET",
      start: "2025-11",
      end: "2026-07",
    },
    {
      title: "Project Manager Team Lead",
      organisation: "Central Institute of Tool Design",
      start: "2024-11",
      end: "2025-05",
    },
  ],

  education: [
    {
      degree: "B.E. Computer Science Engineering",
      institution: "Muffakham Jah College of Engineering & Technology",
      period: "2025 to 2028",
    },
    {
      degree: "Diploma, Computer Science Engineering",
      institution: "Brilliant Grammar School Educational Society Group of Institutions",
      period: "2022 to 2025",
      result: "First Class",
    },
    { degree: "10th, SSC", institution: "Loyola High School", period: "2021 to 2022", result: "80%" },
  ],

  projects: [
    {
      title: "Smart home automation",
      description:
        "A cloud-enabled system that controls a home in real time. It manages sensors, actuators and remote dashboards with live data, from a Raspberry Pi up to the browser.",
      highlights: [
        "Four LEDs on a Raspberry Pi can be switched from any browser, one at a time or all together.",
        "The dashboard is hosted in the cloud, so it works away from home.",
      ],
      tech: ["Raspberry Pi", "Flask", "MongoDB", "cloud hosting"],
      link: "https://iot-homeautomation.onrender.com/",
    },
    {
      title: "Resource Hub",
      description:
        "A curated library for people learning web development, organised so a beginner can start today.",
      highlights: [
        "31 hand-picked links in five sections: courses, front-end tools, AI coding tools, hosting platforms and free API keys.",
        "Each entry says in one line what it is for.",
      ],
      tech: ["HTML", "CSS", "JavaScript"],
      link: "https://web-development-resource-hub.vercel.app/",
    },
  ],

  skills: [
    { label: "Front end", skills: ["Front-end development", "HTML", "CSS", "JavaScript"] },
    { label: "Back end and data", skills: ["Python", "Flask", "MongoDB", "Cloud"] },
    { label: "Hardware and networks", skills: ["Internet of Things", "Raspberry Pi", "Networking"] },
    { label: "People", skills: ["Team management"] },
  ],

  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mohammedsaif923" },
    { label: "GitHub", href: "https://github.com/ms-923" },
    { label: "CodeCrafted Labs", href: "https://codecraftedlabs.vercel.app/" },
    { label: "Instagram", href: "https://www.instagram.com/md.saif____" },
  ],
};
