import { Job } from "@/types/job";
import { Link } from "react-router-dom";
import { 
  Building2, MapPin, Briefcase, Clock, ArrowUpRight,
  Code, Palette, BrainCircuit, Server, Shield, Database, Megaphone, Users, Headphones
} from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

interface JobCardProps {
  job: Job;
  key?: string | number;
}

function getCategoryIconOnly(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("software") || cat.includes("development") || cat.includes("code") || cat.includes("developer")) {
    return <Code className="text-[#059669]" size={22} />;
  }
  if (cat.includes("ui") || cat.includes("ux") || cat.includes("design") || cat.includes("creative")) {
    return <Palette className="text-[#D97706]" size={22} />;
  }
  if (cat.includes("ai") || cat.includes("ml") || cat.includes("intelligence") || cat.includes("machine learning")) {
    return <BrainCircuit className="text-[#7C3AED]" size={22} />;
  }
  if (cat.includes("devops") || cat.includes("cloud") || cat.includes("infrastructure")) {
    return <Server className="text-[#0891B2]" size={22} />;
  }
  if (cat.includes("cyber") || cat.includes("security") || cat.includes("shield")) {
    return <Shield className="text-[#DC2626]" size={22} />;
  }
  if (cat.includes("product") || cat.includes("management") || cat.includes("pm")) {
    return <Briefcase className="text-[#EA580C]" size={22} />;
  }
  if (cat.includes("data") || cat.includes("analytics") || cat.includes("science")) {
    return <Database className="text-[#2563EB]" size={22} />;
  }
  if (cat.includes("marketing") || cat.includes("growth") || cat.includes("social")) {
    return <Megaphone className="text-[#DB2777]" size={22} />;
  }
  if (cat.includes("hr") || cat.includes("human") || cat.includes("recruitment") || cat.includes("people")) {
    return <Users className="text-[#4B5563]" size={22} />;
  }
  if (cat.includes("support") || cat.includes("customer") || cat.includes("operations")) {
    return <Headphones className="text-[#059669]" size={22} />;
  }
  return <Briefcase className="text-[#1E2E1D]" size={22} />;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <div className="group bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 p-7 hover:border-accent/50 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full shadow-lg hover:shadow-accent/5">
      <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl -mr-12 -mt-12" />
      
      <div className="flex items-start justify-between mb-6">
        <div className="flex gap-5">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center p-2 shadow-inner shrink-0 group-hover:scale-105 transition-transform border border-white/10">
            {getCategoryIconOnly(job.category)}
          </div>
          <div className="space-y-1">
            <Link to={`/jobs/${job.id}`} className="text-xl font-black tracking-tight text-white hover:text-accent transition-colors block leading-[1.1]">
              {job.title}
            </Link>
            <p className="text-sm font-bold text-[#D1DCD2] flex items-center gap-1.5 italic">
              {job.company} • {job.location}
            </p>
          </div>
        </div>
        {job.isHot && (
          <Badge className="bg-accent/20 text-accent border-accent/30 text-[10px] font-black uppercase tracking-widest px-2.5 py-1">
            Hot Job
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {job.skills.slice(0, 3).map(skill => (
          <Badge key={skill} variant="secondary" className="bg-[#1E2E1D]/50 text-[#D1DCD2] border-white/5 text-[9px] font-black uppercase tracking-[0.1em] px-2 py-0.5 rounded-sm">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-white/10 mt-auto">
        <div className="flex items-center gap-4">
          <div className="flex items-center text-xs font-bold text-white/80 gap-1.5">
            <span className="text-accent">💰</span> {job.salary}
          </div>
          <div className="flex items-center text-xs font-bold text-white/60 gap-1.5">
            <span className="text-accent/60">🕒</span> {job.postedAt}
          </div>
        </div>
        <Link to={`/jobs/${job.id}`}>
          <div className="w-9 h-9 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
            <ArrowUpRight size={18} />
          </div>
        </Link>
      </div>
    </div>
  );
}
