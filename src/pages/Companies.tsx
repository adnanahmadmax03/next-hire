import { useState } from "react";
import { motion } from "motion/react";
import { Search, MapPin, Building2, Briefcase, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { COMPANIES, Company } from "@/data/companies";
import { CompanyLogo } from "@/components/CompanyLogo";

export default function Companies() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCompanies = COMPANIES.filter(company => 
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.industry.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-6 md:px-10 py-12 space-y-16 mt-20">
      {/* Header */}
      <div className="space-y-6 text-center max-w-4xl mx-auto">
        <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
          Partner Ecosystem
        </Badge>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">
          Meet the <span className="text-accent italic underline decoration-white/20 underline-offset-8">Giants</span>
        </h1>
        <p className="text-[#D1DCD2] text-xl font-medium leading-relaxed italic">
          Discover the top tech companies and startups shaping the future of industrial India.
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto bg-[#1E2E1D]/40 backdrop-blur-3xl p-3 rounded-[2.5rem] border border-white/10 shadow-2xl relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-accent" size={22} />
        <Input 
          placeholder="Search by company name or industry..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-16 h-16 border-none bg-transparent focus-visible:ring-0 text-lg text-white font-bold placeholder:text-white/30"
        />
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCompanies.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-8 hover:border-accent/50 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full shadow-lg"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-50" />
            
            <div className="flex items-start justify-between mb-8">
              <div className="w-20 h-20 bg-transparent rounded-full flex items-center justify-center overflow-hidden shadow-xl transition-all duration-300 group-hover:scale-110 border border-white/5 group-hover:border-accent/30 shrink-0">
                <CompanyLogo id={company.id} name={company.name} className="w-full h-full transition-all duration-300 filter grayscale-[15%] group-hover:grayscale-0 brightness-[95%] group-hover:brightness-100" />
              </div>
              <Link to="/jobs">
                <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
                  <ArrowUpRight size={20} />
                </div>
              </Link>
            </div>

            <div className="space-y-4 mb-8">
              <h3 className="text-2xl font-black tracking-tight text-white">{company.name}</h3>
              <div className="flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-widest text-[#D1DCD2]">
                <Badge variant="secondary" className="bg-[#1E2E1D]/50 text-accent border border-accent/10 px-3 py-1">
                  <Building2 size={12} className="mr-1.5" /> {company.industry}
                </Badge>
                <Badge variant="secondary" className="bg-[#1E2E1D]/50 text-[#D1DCD2] border-white/5 px-3 py-1">
                  <MapPin size={12} className="mr-1.5" /> {company.location}
                </Badge>
              </div>
              <p className="text-sm font-bold text-[#D1DCD2] leading-relaxed italic opacity-80 line-clamp-3">
                "{company.description}"
              </p>
            </div>

            <div className="pt-6 border-t border-white/10 mt-auto flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase size={16} className="text-accent" />
                <span className="text-sm font-black text-white">{company.openJobs} Open Roles</span>
              </div>
              <Link to="/jobs">
                <Button variant="link" className="text-accent font-black uppercase tracking-widest text-[10px] p-0 hover:no-underline hover:text-white">
                  View Jobs
                </Button>
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <p className="text-2xl font-bold text-[#D1DCD2] italic">No companies found matching "{searchQuery}"</p>
          <Button 
            variant="outline" 
            className="border-accent text-accent"
            onClick={() => setSearchQuery("")}
          >
            Clear Search
          </Button>
        </div>
      )}
    </div>
  );
}
