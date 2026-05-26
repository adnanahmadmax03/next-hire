import { Briefcase, Github, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1E2E1D] border-t border-white/10 mt-20 pt-20 pb-10 overflow-hidden relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
      
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3">
              <div className="bg-accent text-accent-foreground p-2 rounded-xl">
                <Briefcase size={22} strokeWidth={2.5} />
              </div>
              <span className="text-2xl font-black tracking-tighter text-white">
                Next<span className="text-accent underline decoration-white/20 underline-offset-4">Hire</span>
              </span>
            </Link>
            <p className="text-[#D1DCD2] text-sm leading-relaxed max-w-xs font-medium italic opacity-80">
              Transforming the Indian tech landscape by connecting top talent with visionary founders.
            </p>
            <div className="flex items-center gap-5 pt-2">
              <a href="#" className="text-[#D1DCD2] hover:text-accent transition-all hover:scale-110"><Twitter size={20} /></a>
              <a href="#" className="text-[#D1DCD2] hover:text-accent transition-all hover:scale-110"><Linkedin size={20} /></a>
              <a href="#" className="text-[#D1DCD2] hover:text-accent transition-all hover:scale-110"><Github size={20} /></a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-accent italic">Candidates</h3>
            <ul className="space-y-4 text-sm font-bold tracking-tight">
              <li><Link to="/jobs" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Browse Jobs</Link></li>
              <li><Link to="/companies" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Companies</Link></li>
              <li><Link to="/dashboard" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Saved List</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-accent italic">Employers</h3>
            <ul className="space-y-4 text-sm font-bold tracking-tight">
              <li><Link to="/signup" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Post a Job</Link></li>
              <li><Link to="#" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Branding</Link></li>
              <li><Link to="#" className="text-[#D1DCD2] hover:text-white transition-colors flex items-center gap-2 group"><div className="w-1.5 h-1.5 bg-accent/30 rounded-full group-hover:bg-accent transition-colors" /> Solutions</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-8 text-accent italic">Location</h3>
            <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5 space-y-4">
              <div className="flex items-start gap-4">
                <MapPin size={20} className="text-accent shrink-0" />
                <span className="text-[#D1DCD2] text-xs font-bold leading-relaxed italic">Bengaluru Tech Park, ORR, KA 560103</span>
              </div>
              <div className="flex items-center gap-4">
                <Mail size={20} className="text-accent shrink-0" />
                <span className="text-[#D1DCD2] text-xs font-bold italic">contact@nexthire.in</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 mt-20 pt-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D1DCD2]/40">
            &copy; {currentYear} Next Hire Portal • Made with Pride in India 🇮🇳
          </p>
          <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-[#D1DCD2]/60">
            <Link to="#" className="hover:text-accent transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-accent transition-colors">Terms</Link>
            <Link to="#" className="hover:text-accent transition-colors">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
