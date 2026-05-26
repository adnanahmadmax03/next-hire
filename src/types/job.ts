export type EmploymentType = "Full-time" | "Part-time" | "Remote" | "Contract" | "Internship";
export type ExperienceLevel = "Fresher" | "Junior" | "Mid-level" | "Senior" | "Lead";

export interface Job {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  type: EmploymentType;
  salary: string;
  experience: ExperienceLevel;
  category: string;
  description: string;
  skills: string[];
  postedAt: string;
  isHot?: boolean;
}
