import { JOBS } from "@/data/jobs";
import { useJobFilters } from "@/hooks/useJobFilters";
import { CATEGORIES } from "@/data/categories";
import JobCard from "@/components/jobs/JobCard";
import { Search, MapPin, Filter, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";
import { EmploymentType, ExperienceLevel } from "@/types/job";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export default function JobListing() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState<any[]>(JOBS);
  const { filters, filteredJobs, setFilter, toggleArrayFilter, clearFilters } = useJobFilters(jobs);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Fetch dynamic job posts from Firestore
  useEffect(() => {
    const fetchDynamicJobs = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "jobs"));
        const fetched = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as any[];
        
        if (fetched.length > 0) {
          const merged = [...JOBS];
          fetched.forEach(fj => {
            if (!merged.some(item => item.id === fj.id)) {
              merged.push(fj);
            }
          });
          setJobs(merged);
        }
      } catch (err) {
        console.error("Error fetching dynamic jobs:", err);
      }
    };
    fetchDynamicJobs();
  }, []);

  // Handle category from URL
  useEffect(() => {
    const categorySlug = searchParams.get("category");
    if (categorySlug) {
      const category = CATEGORIES.find(c => c.slug === categorySlug);
      if (category) {
        // Init state from URL only once on mount to avoid conflicts on interaction
        setFilter("categories", [category.name]);
      }
    }
  }, []);

  const categoryNames = CATEGORIES.map(c => c.name);
  const types: EmploymentType[] = ["Full-time", "Remote", "Contract", "Internship", "Part-time"];
  const levels: ExperienceLevel[] = ["Fresher", "Junior", "Mid-level", "Senior", "Lead"];
  const locations = [...new Set(jobs.map(j => j.location))].sort();

  const handleQuickFilter = (type: string, value: any) => {
    if (type === "type") toggleArrayFilter("types", value);
    if (type === "level") toggleArrayFilter("levels", value);
    if (type === "category") toggleArrayFilter("categories", value);
  };

  const isFilterActive = (type: string, value: any) => {
    if (type === "type") return filters.types.includes(value as EmploymentType);
    if (type === "level") return filters.levels.includes(value as ExperienceLevel);
    if (type === "category") return filters.categories.includes(value);
    return false;
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="space-y-6">
          <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
            Editorial Select
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">Explore <span className="text-accent underline decoration-white/20 underline-offset-8 decoration-4">Opportunities</span></h1>
          <p className="text-[#D1DCD2] text-xl font-medium max-w-2xl leading-relaxed italic">Hand-picked engineering and design roles from India's most ambitious tech companies.</p>
        </div>

        {/* Search Bar */}
        <div className="bg-[#1E2E1D]/40 backdrop-blur-3xl p-3 rounded-[2.5rem] border border-white/10 shadow-2xl flex flex-col md:flex-row gap-2">
          <div className="flex-[1.5] relative flex items-center">
            <Search className="absolute left-6 text-accent" size={22} />
            <Input 
              placeholder="Search roles or companies..." 
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              className="pl-16 h-16 border-none bg-transparent focus-visible:ring-0 text-lg text-white font-bold placeholder:text-white/30"
            />
          </div>
          <div className="w-[1px] h-10 bg-white/10 hidden md:block self-center" />
          <div className="flex-1 relative flex items-center">
            <MapPin className="absolute left-6 text-accent" size={22} />
            <select 
              value={filters.location}
              onChange={(e) => setFilter("location", e.target.value)}
              className="w-full pl-16 h-16 bg-transparent border-none rounded-md focus:outline-none appearance-none cursor-pointer text-white font-bold text-lg"
            >
              <option value="" className="text-black">Pan India</option>
              {locations.map(loc => (
                <option key={loc} value={loc} className="text-black">{loc}</option>
              ))}
            </select>
          </div>
          <Button className="h-16 md:px-10 bg-accent hover:bg-white text-accent-foreground rounded-[1.5rem] font-black uppercase tracking-widest transition-all shadow-xl">
            Find Jobs
          </Button>
        </div>

        {/* Filters and Results */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Desktop */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-8">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold flex items-center gap-2">
                  <SlidersHorizontal size={18} /> Filters
                </h3>
                <button 
                  onClick={clearFilters}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-8">
                {/* Category */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-foreground">Category</h4>
                  <div className="space-y-2">
                    {categoryNames.map(cat => (
                      <div key={cat} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`cat-${cat}`} 
                          checked={filters.categories.includes(cat)}
                          onCheckedChange={() => toggleArrayFilter("categories", cat)}
                        />
                        <label htmlFor={`cat-${cat}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                          {cat}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Employment Type */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-foreground">Employment Type</h4>
                  <div className="space-y-2">
                    {types.map(type => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`type-${type}`}
                          checked={filters.types.includes(type)}
                          onCheckedChange={() => toggleArrayFilter("types", type)}
                        />
                        <label htmlFor={`type-${type}`} className="text-sm font-medium leading-none cursor-pointer">
                          {type}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Experience Level */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-foreground">Experience Level</h4>
                  <div className="space-y-2">
                    {levels.map(lvl => (
                      <div key={lvl} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`lvl-${lvl}`}
                          checked={filters.levels.includes(lvl)}
                          onCheckedChange={() => toggleArrayFilter("levels", lvl)}
                        />
                        <label htmlFor={`lvl-${lvl}`} className="text-sm font-medium leading-none cursor-pointer">
                          {lvl}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Minimum Salary Range */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-foreground">Minimum Salary (LPA)</h4>
                  <div className="space-y-2">
                    <select
                      value={filters.salaryRange[0]}
                      onChange={(e) => setFilter("salaryRange", [parseInt(e.target.value), 100])}
                      className="w-full h-11 px-3 bg-[#1E2E1D]/20 border border-white/10 rounded-xl focus:outline-none focus:border-accent text-sm text-foreground font-semibold cursor-pointer"
                    >
                      <option value="0" className="text-black bg-white">Any Salary</option>
                      <option value="6" className="text-black bg-white">₹6+ LPA</option>
                      <option value="12" className="text-black bg-white">₹12+ LPA</option>
                      <option value="18" className="text-black bg-white">₹18+ LPA</option>
                      <option value="24" className="text-black bg-white">₹24+ LPA</option>
                      <option value="30" className="text-black bg-white">₹30+ LPA</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <p className="font-semibold text-foreground">
                Showing <span className="text-accent">{filteredJobs.length}</span> jobs found
              </p>
              
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Remote", type: "type", value: "Remote" as EmploymentType },
                  { label: "Full-time", type: "type", value: "Full-time" as EmploymentType },
                  { label: "Senior", type: "level", value: "Senior" as ExperienceLevel },
                  { label: "Design", type: "category", value: "UI/UX Design" },
                ].map(filter => (
                  <Badge 
                    key={filter.label}
                    variant={isFilterActive(filter.type, filter.value) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer px-3 py-1 text-xs transition-all",
                      isFilterActive(filter.type, filter.value) 
                        ? "bg-accent hover:bg-accent/90 text-white border-transparent" 
                        : "hover:border-accent hover:text-accent"
                    )}
                    onClick={() => handleQuickFilter(filter.type, filter.value)}
                  >
                    {filter.label}
                  </Badge>
                ))}
                <div className="w-[1px] h-4 bg-border self-center mx-1" />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="lg:hidden h-7 text-xs flex items-center gap-1"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <Filter size={14} /> Filter
                </Button>
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {filteredJobs.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredJobs.map((job) => (
                    <motion.div
                      key={job.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2 }}
                    >
                      <JobCard job={job} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card border border-border rounded-3xl p-12 text-center space-y-6"
                >
                  <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                    <Search size={40} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-white">No matching jobs found.</h3>
                    <p className="text-muted-foreground">Try changing filters or search criteria to explore more opportunities.</p>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={clearFilters}
                    className="border-accent text-accent hover:bg-accent hover:text-white rounded-xl"
                  >
                    Reset Filters
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet (Modal-like) */}
      <AnimatePresence>
        {showMobileFilters && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm lg:hidden"
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="absolute right-0 top-0 h-full w-4/5 max-w-sm bg-background border-l p-6 shadow-2xl overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="font-bold flex items-center gap-2">
                  <Filter size={18} /> Filters
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setShowMobileFilters(false)}>
                  <X size={20} />
                </Button>
              </div>
              
              <div className="space-y-6">
                {/* Category Mobile */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Category</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {categoryNames.map(cat => (
                      <Badge 
                        key={cat}
                        variant={filters.categories.includes(cat) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer text-[11px] px-2.5 py-1 transition-all",
                          filters.categories.includes(cat) ? "bg-accent hover:bg-accent/90 text-white border-transparent" : "hover:border-accent hover:text-accent"
                        )}
                        onClick={() => toggleArrayFilter("categories", cat)}
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Employment Type Mobile */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Employment Type</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {types.map(type => (
                      <Badge 
                        key={type}
                        variant={filters.types.includes(type) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer text-[11px] px-2.5 py-1 transition-all",
                          filters.types.includes(type) ? "bg-accent hover:bg-accent/90 text-white border-transparent" : "hover:border-accent hover:text-accent"
                        )}
                        onClick={() => toggleArrayFilter("types", type)}
                      >
                        {type}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Experience Level Mobile */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Experience Level</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {levels.map(lvl => (
                      <Badge 
                        key={lvl}
                        variant={filters.levels.includes(lvl) ? "default" : "outline"}
                        className={cn(
                          "cursor-pointer text-[11px] px-2.5 py-1 transition-all",
                          filters.levels.includes(lvl) ? "bg-accent hover:bg-accent/90 text-white border-transparent" : "hover:border-accent hover:text-accent"
                        )}
                        onClick={() => toggleArrayFilter("levels", lvl)}
                      >
                        {lvl}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Minimum Salary Mobile */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Minimum Salary</h4>
                  <select
                    value={filters.salaryRange[0]}
                    onChange={(e) => setFilter("salaryRange", [parseInt(e.target.value), 100])}
                    className="w-full h-10 px-3 bg-[#1E2E1D]/20 border border-white/10 rounded-xl focus:outline-none focus:border-accent text-xs text-foreground font-semibold cursor-pointer"
                  >
                    <option value="0" className="text-black bg-white">Any Salary</option>
                    <option value="6" className="text-black bg-white">₹6+ LPA</option>
                    <option value="12" className="text-black bg-white">₹12+ LPA</option>
                    <option value="18" className="text-black bg-white">₹18+ LPA</option>
                    <option value="24" className="text-black bg-white">₹24+ LPA</option>
                    <option value="30" className="text-black bg-white">₹30+ LPA</option>
                  </select>
                </div>

                <div className="pt-4 space-y-2">
                  <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-black uppercase tracking-widest h-12 rounded-xl text-xs transition-all" onClick={() => setShowMobileFilters(false)}>
                    Show {filteredJobs.length} Jobs
                  </Button>
                  <Button variant="ghost" className="w-full text-accent font-black uppercase tracking-widest text-xs h-10 hover:bg-accent/10" onClick={clearFilters}>
                    Reset All Filters
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
