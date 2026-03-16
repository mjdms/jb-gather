export type ExperienceLevel = 'junior' | 'mid' | 'senior' | 'trainee' | 'intern';

export interface Salary {
  from?: number;
  to?: number;
  currency: string;
  period: 'monthly' | 'hourly';
  type: string;
}

export interface JobOffer {
  id: string;
  title: string;
  company: string;
  experienceLevel: ExperienceLevel;
  salary: Salary | 'Undisclosed';
  technologies: string[];
  location: string;
  isRemote: boolean;
  link: string;
  noExperienceRequired?: boolean;
  scrapedAt: string;
  portal: string;
}

export interface ScrapeFilters {
  keywords?: string[];
  location?: string;
  levels?: ExperienceLevel[];
  minSalary?: number;
}
