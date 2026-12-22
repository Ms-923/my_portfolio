/** "YYYY-MM" */
export type YearMonth = `${number}-${number}`;

export interface Role {
  title: string;
  organisation: string;
  start: YearMonth;
  /** Leave out for a role you still hold */
  end?: YearMonth;
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
  result?: string;
}

export interface Project {
  title: string;
  description: string;
  highlights: string[];
  tech: string[];
  link?: string;
}

export interface SkillGroup {
  label: string;
  skills: string[];
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface PortfolioData {
  name: string;
  headline: string;
  statement: string;
  facts: { label: string; value: string }[];
  email: string;
  /** Path of the résumé in /public. Remove it and every résumé button disappears. */
  resume?: string;
  /** Newest first */
  experience: Role[];
  education: Education[];
  projects: Project[];
  skills: SkillGroup[];
  social: SocialLink[];
}
