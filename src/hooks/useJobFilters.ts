import { useState, useMemo } from "react";
import { Job, EmploymentType, ExperienceLevel } from "../types/job";

export interface Filters {
  search: string;
  location: string;
  categories: string[];
  types: EmploymentType[];
  levels: ExperienceLevel[];
  salaryRange: [number, number];
}

export function useJobFilters(initialJobs: Job[]) {
  const [filters, setFilters] = useState<Filters>({
    search: "",
    location: "",
    categories: [],
    types: [],
    levels: [],
    salaryRange: [0, 50], // in LPA
  });

  const filteredJobs = useMemo(() => {
    const searchLower = filters.search.toLowerCase().trim();
    
    return initialJobs.filter((job) => {
      // 1. Search Query Match
      const matchesSearch = !searchLower || (
        job.title.toLowerCase().includes(searchLower) ||
        job.company.toLowerCase().includes(searchLower) ||
        job.category.toLowerCase().includes(searchLower) ||
        (job.skills && job.skills.some(skill => skill.toLowerCase().includes(searchLower))) ||
        job.location.toLowerCase().includes(searchLower)
      );
      
      // 2. Location Match
      const matchesLocation = !filters.location || job.location === filters.location;
      
      // 3. Category Match (AND-based with other sidebar tags, matches any checked category)
      const matchesCategory = filters.categories.length === 0 || filters.categories.includes(job.category);
      
      // 4. Employment Type Match
      const matchesType = filters.types.length === 0 || filters.types.includes(job.type);
      
      // 5. Experience Level Match
      const matchesLevel = filters.levels.length === 0 || filters.levels.includes(job.experience);
      
      // 6. Salary Range Match
      const parseSalaryRange = (s: string): [number, number] => {
        const numbers = s.match(/\d+/g);
        if (!numbers) return [0, 0];
        const min = parseInt(numbers[0]);
        const max = numbers[1] ? parseInt(numbers[1]) : min;
        return [min, max];
      };
      const [jobMin, jobMax] = parseSalaryRange(job.salary);
      const matchesSalary = jobMax >= filters.salaryRange[0] && jobMin <= filters.salaryRange[1];

      return matchesSearch && matchesLocation && matchesCategory && matchesType && matchesLevel && matchesSalary;
    });
  }, [initialJobs, filters]);

  const clearFilters = () => {
    setFilters({
      search: "",
      location: "",
      categories: [],
      types: [],
      levels: [],
      salaryRange: [0, 50],
    });
  };

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleArrayFilter = <K extends "categories" | "types" | "levels">(key: K, value: any) => {
    setFilters((prev) => {
      const current = prev[key] as any[];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  return {
    filters,
    filteredJobs,
    setFilter,
    toggleArrayFilter,
    clearFilters
  };
}
