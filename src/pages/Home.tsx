import { motion } from "motion/react";
import { 
  Search, Briefcase, MapPin, Building2, Rocket, TrendingUp, Users, ArrowRight,
  ChevronLeft, ChevronRight, Code, Palette, Brain, Server, Lock, Database, Megaphone, ShieldAlert, BadgeCheck,
  Accessibility, HeartHandshake
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { JOBS } from "@/data/jobs";
import { CATEGORIES } from "@/data/categories";
import React, { useRef } from "react";

// For category-related icons on Editorial Pick job cards
const getCategoryIcon = (category: string) => {
  switch (category) {
    case "Software Development":
      return {
        icon: <Code size={26} className="text-[#34D399]" />, // emerald-400
        bg: "bg-[#34D399]/10 border-[#34D399]/20"
      };
    case "UI/UX Design":
      return {
        icon: <Palette size={26} className="text-[#FBBF24]" />, // amber-400
        bg: "bg-[#FBBF24]/10 border-[#FBBF24]/20"
      };
    case "Artificial Intelligence":
    case "AI/ML":
      return {
        icon: <Brain size={26} className="text-[#A78BFA]" />, // purple-400
        bg: "bg-[#A78BFA]/10 border-[#A78BFA]/20"
      };
    case "DevOps":
      return {
        icon: <Server size={26} className="text-[#22D3EE]" />, // cyan-400
        bg: "bg-[#22D3EE]/10 border-[#22D3EE]/20"
      };
    case "Cybersecurity":
      return {
        icon: <Lock size={26} className="text-[#F87171]" />, // rose-400
        bg: "bg-[#F87171]/10 border-[#F87171]/20"
      };
    case "Product Management":
      return {
        icon: <BadgeCheck size={26} className="text-[#FB923C]" />, // orange-400
        bg: "bg-[#FB923C]/10 border-[#FB923C]/20"
      };
    case "Data Science":
      return {
        icon: <Database size={26} className="text-[#818CF8]" />, // indigo-400
        bg: "bg-[#818CF8]/10 border-[#818CF8]/20"
      };
    case "Marketing":
      return {
        icon: <Megaphone size={26} className="text-[#F472B6]" />, // pink-400
        bg: "bg-[#F472B6]/10 border-[#F472B6]/20"
      };
    default:
      return {
        icon: <Briefcase size={26} className="text-[#E5A854]" />, // accent
        bg: "bg-[#E5A854]/10 border-[#E5A854]/20"
      };
  }
};

export default function Home() {
  const featuredJobs = JOBS.filter(job => job.isHot);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollAmount = clientWidth * 0.75;
      const target = direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
      scrollContainerRef.current.scrollTo({
        left: target,
        behavior: "smooth"
      });
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const isAtStart = container.scrollLeft === 0;
      const isAtEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 1;
      
      // We only prevent default and scroll horizontally if we're not at a edge
      if ((e.deltaY > 0 && !isAtEnd) || (e.deltaY < 0 && !isAtStart)) {
        e.preventDefault();
        container.scrollLeft += e.deltaY;
      }
    }
  };

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-32 md:pb-48">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,var(--secondary)_0%,transparent_70%)] opacity-40 pointer-events-none" />
        <div className="container mx-auto px-6 md:px-10 relative z-10">
          <div className="max-w-5xl mx-auto text-center space-y-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <Badge variant="secondary" className="px-6 py-2 bg-accent/10 text-accent border border-accent/20 font-black uppercase tracking-[0.3em] rounded-full text-[10px]">
                Direct Hiring Platform 🇮🇳
              </Badge>
              <h1 className="text-6xl md:text-9xl font-black tracking-tighter text-white leading-[0.9]">
                Next <span className="text-accent italic">Level</span> <br />
                Career <span className="relative inline-block text-[#D1DCD2] font-medium tracking-normal px-6 py-2 select-none">
                  {/* Cinematic luxury shooting star / meteor infinity loop background */}
                  <div className="absolute inset-0 -z-10 pointer-events-none overflow-visible flex items-center justify-center">
                    <svg
                      width="100%"
                      height="100%"
                      viewBox="0 0 240 80"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="absolute w-[135%] h-[160%] left-[-17.5%] top-[-30%] overflow-visible"
                    >
                      <defs>
                        {/* Soft ambient golden glow behind the text */}
                        <radialGradient id="gold-core-glow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#E5A854" stopOpacity="0.12" />
                          <stop offset="100%" stopColor="#E5A854" stopOpacity="0" />
                        </radialGradient>
                        
                        {/* Shimmering meteor / shooting star gradient heads & tails */}
                        <linearGradient id="meteor-trail-1" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#E5A854" stopOpacity="0" />
                          <stop offset="85%" stopColor="#E5A854" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#FFF" stopOpacity="0.9" />
                        </linearGradient>

                        <linearGradient id="meteor-trail-2" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#E5A854" stopOpacity="0" />
                          <stop offset="70%" stopColor="#E5A854" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#FFF" stopOpacity="0.8" />
                        </linearGradient>
                      </defs>

                      {/* Gentle breathing ambient background glow */}
                      <motion.ellipse
                        cx="120"
                        cy="40"
                        rx="70"
                        ry="22"
                        fill="url(#gold-core-glow)"
                        animate={{
                          opacity: [0.5, 0.9, 0.5],
                          scale: [0.97, 1.03, 0.97],
                        }}
                        transition={{
                          duration: 6,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      />

                      {/* Microscopic golden rail constellation lines (extreme low opacity) */}
                      <path
                        d="M 35,40 C 35,16 85,16 120,40 C 155,64 205,64 205,40 C 205,16 155,16 120,40 C 85,64 35,64 35,40 Z"
                        stroke="#E5A854"
                        strokeWidth="0.5"
                        strokeOpacity="0.04"
                        strokeLinecap="round"
                      />

                      {/* Beautiful Shooting Star travelling along the infinity orbital path */}
                      <motion.path
                        d="M 35,40 C 35,16 85,16 120,40 C 155,64 205,64 205,40 C 205,16 155,16 120,40 C 85,64 35,64 35,40 Z"
                        stroke="url(#meteor-trail-1)"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeDasharray="25 185"
                        initial={{ strokeDashoffset: 210 }}
                        animate={{ strokeDashoffset: [210, -210] }}
                        transition={{
                          duration: 5.5,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      />

                      {/* Diagonal Parallax meteor streak 1 (glint in background) */}
                      <motion.path
                        d="M 12,18 L 82,58"
                        stroke="url(#meteor-trail-2)"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeDasharray="12 110"
                        initial={{ strokeDashoffset: 122 }}
                        animate={{ strokeDashoffset: [122, -122] }}
                        transition={{
                          duration: 3.2,
                          repeat: Infinity,
                          ease: "linear",
                          delay: 0.8,
                        }}
                      />

                      {/* Diagonal Parallax meteor streak 2 */}
                      <motion.path
                        d="M 158,12 L 228,52"
                        stroke="url(#meteor-trail-1)"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeDasharray="15 130"
                        initial={{ strokeDashoffset: 145 }}
                        animate={{ strokeDashoffset: [145, -145] }}
                        transition={{
                          duration: 4.2,
                          repeat: Infinity,
                          ease: "linear",
                          delay: 2.2,
                        }}
                      />
                    </svg>
                  </div>

                  {/* Gentle float interaction on Portal text */}
                  <motion.span
                    className="relative z-10 block"
                    animate={{
                      y: [0, -4, 0],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    Portal
                  </motion.span>
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-[#D1DCD2] max-w-3xl mx-auto leading-relaxed font-medium">
                Connect with India's most innovative <span className="text-white font-black italic">Startups</span> through our curated editorial job selection.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="max-w-4xl mx-auto bg-[#1E2E1D]/40 backdrop-blur-2xl p-3 rounded-[2.5rem] border border-white/10 shadow-3xl shadow-black/40 flex flex-col md:flex-row gap-2"
            >
              <div className="flex-[1.5] relative flex items-center">
                <Search className="absolute left-6 text-accent" size={22} />
                <Input 
                  placeholder="Senior React Developer..." 
                  className="pl-16 h-16 border-none bg-transparent focus-visible:ring-0 text-lg text-white font-bold placeholder:text-white/30"
                />
              </div>
              <div className="w-[1px] h-10 bg-white/10 hidden md:block self-center" />
              <div className="flex-1 relative flex items-center">
                <MapPin className="absolute left-6 text-accent" size={22} />
                <Input 
                  placeholder="Bengaluru, KA" 
                  className="pl-16 h-16 border-none bg-transparent focus-visible:ring-0 text-lg text-white font-bold placeholder:text-white/30"
                />
              </div>
              <Button className="h-16 md:px-12 bg-accent hover:bg-white text-accent-foreground rounded-[1.5rem] font-black uppercase tracking-widest transition-all shadow-xl hover:scale-105 active:scale-95">
                Search
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex flex-wrap justify-center gap-6 text-[10px] uppercase font-black tracking-[0.2em] text-[#D1DCD2]"
            >
              <span className="opacity-50">Trending:</span>
              {["Fintech", "Healthtech", "AI Engineer", "Zomato", "Razorpay"].map(tag => (
                <Link key={tag} to="/jobs" className="hover:text-accent font-black transition-colors">{tag}</Link>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
          <div className="space-y-4">
            <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
              Explore
            </Badge>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white">Popular <span className="text-accent italic">Sectors</span></h2>
            <p className="text-[#D1DCD2] text-lg font-medium italic opacity-70">Browse top-tier roles across the industry.</p>
          </div>
          <Link to="/categories">
            <Button variant="outline" className="group rounded-full border-white/20 text-[#D1DCD2] hover:text-white hover:border-accent px-8 h-12">
              All Categories <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.slice(0, 4).map((cat, i) => (
            <Link key={cat.id} to={`/jobs?category=${cat.slug}`}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:border-accent hover:shadow-2xl hover:shadow-accent/5 transition-all cursor-pointer text-center space-y-6"
              >
                <div className="w-14 h-14 bg-[#1E2E1D] rounded-2xl flex items-center justify-center mx-auto text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all shadow-xl">
                  {cat.icon}
                </div>
                <div className="space-y-2">
                  <h3 className="font-black text-white uppercase tracking-tight text-sm">{cat.name}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#D1DCD2] opacity-50">{cat.openJobs} Positions</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="bg-[#1E2E1D]/30 py-32 border-y border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-[120px] -mr-48 -mt-48" />
        <div className="container mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-20 relative z-10">
            <div className="space-y-4 text-left">
              <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
                Curated
              </Badge>
              <h2 className="text-5xl md:text-8xl font-black tracking-tighter text-white">Editorial <span className="text-accent italic">Picks</span></h2>
              <p className="text-[#D1DCD2] text-xl font-medium italic opacity-80 leading-relaxed">
                Carefully curated opportunities from India's most ambitious tech companies.
              </p>
            </div>
            
            {/* Desktop Navigation Arrows */}
            <div className="hidden md:flex gap-3">
              <Button 
                variant="outline"
                size="icon"
                onClick={() => scroll("left")}
                className="w-12 h-12 rounded-full border-white/10 bg-[#1E2E1D]/50 hover:bg-accent hover:border-accent hover:text-accent-foreground text-white transition-all duration-300"
                aria-label="Previous jobs"
              >
                <ChevronLeft size={20} />
              </Button>
              <Button 
                variant="outline"
                size="icon"
                onClick={() => scroll("right")}
                className="w-12 h-12 rounded-full border-white/10 bg-[#1E2E1D]/50 hover:bg-accent hover:border-accent hover:text-accent-foreground text-white transition-all duration-300"
                aria-label="Next jobs"
              >
                <ChevronRight size={20} />
              </Button>
            </div>
          </div>

          <div className="relative group/carousel z-10">
            {/* Horizontal Scroll Track */}
            <div
              ref={scrollContainerRef}
              onWheel={handleWheel}
              className="flex overflow-x-auto gap-8 pb-10 scrollbar-none snap-x snap-mandatory scroll-smooth -mx-6 px-6 md:-mx-10 md:px-10"
            >
              {featuredJobs.map((job, i) => {
                const iconInfo = getCategoryIcon(job.category);
                return (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex-shrink-0 w-[85vw] sm:w-[380px] md:w-[420px] snap-start group bg-white/5 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/10 hover:border-accent/50 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-[420px] shadow-lg hover:shadow-2xl hover:shadow-accent/5"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-8">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border backdrop-blur-md shadow-xl transition-all duration-300 group-hover:scale-110 ${iconInfo.bg}`}>
                          {iconInfo.icon}
                        </div>
                        <Badge className="bg-accent/20 text-accent border border-accent/20 text-[10px] font-black uppercase tracking-widest px-3 py-1">
                          Hot Job
                        </Badge>
                      </div>
                      <div className="space-y-3 mb-6">
                        <Link to={`/jobs/${job.id}`} className="text-2xl font-black tracking-tight text-white hover:text-accent transition-colors block leading-tight">
                          {job.title}
                        </Link>
                        <p className="text-sm font-bold text-[#D1DCD2] flex items-center gap-2 italic">
                          <Building2 size={16} className="text-accent/60" /> {job.company}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex flex-wrap gap-2 mb-2">
                        <Badge variant="secondary" className="bg-[#1E2E1D]/50 text-[#D1DCD2] border-white/5 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                          <MapPin size={12} className="mr-1.5" /> {job.location}
                        </Badge>
                        <Badge variant="secondary" className="bg-[#1E2E1D]/50 text-[#D1DCD2] border-white/5 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                          <Briefcase size={12} className="mr-1.5" /> {job.type}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between pt-6 border-t border-white/10">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#D1DCD2] opacity-40 mb-1">Salary Range</span>
                          <span className="font-black text-white text-lg tracking-tight">{job.salary}</span>
                        </div>
                        <Link to={`/jobs/${job.id}`}>
                          <Button className="bg-accent hover:bg-white text-accent-foreground font-black uppercase tracking-widest text-[10px] rounded-xl px-6 h-12 shadow-xl shadow-accent/10 transition-all hover:scale-105">
                            Apply Now
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
          <div className="mt-20 text-center relative z-10">
            <Link to="/jobs">
              <Button size="lg" className="bg-white/5 text-white hover:bg-accent hover:text-accent-foreground border border-white/10 h-16 px-12 rounded-full text-sm font-black uppercase tracking-[0.3em] shadow-2xl transition-all hover:scale-105">
                View All Opportunities
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Companies Marquee (Static Selection) */}
      <section className="container mx-auto px-4 md:px-6">
        <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-12">
          Trusted by India's leading startups
        </p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
          {["Zomato", "Swiggy", "PhonePe", "CRED", "Razorpay", "Ola", "Paytm"].map(name => (
            <div key={name} className="h-8 md:h-10 text-2xl font-black italic text-foreground tracking-tighter">
              {name}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 md:px-10 mb-20">
        <div className="bg-accent rounded-[4rem] p-12 md:p-24 relative overflow-hidden text-center text-accent-foreground shadow-3xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-[100px] -mr-48 -mt-48" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#1E2E1D]/10 rounded-full blur-[100px] -ml-48 -mb-48" />
          <div className="max-w-3xl mx-auto space-y-10 relative z-10">
            <h2 className="text-5xl md:text-8xl font-black leading-[0.9] tracking-tighter uppercase italic">Ready to <br />Level Up?</h2>
            <p className="text-accent-foreground/80 text-xl md:text-2xl leading-relaxed font-bold italic">
              Join the ecosystem of India's most ambitious builders. Build your profile and get discovered.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center pt-6">
              <Button size="lg" className="bg-[#1E2E1D] text-white hover:bg-white hover:text-accent-foreground h-20 px-12 rounded-full font-black text-lg uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95">
                Join the Network
              </Button>
              <Button size="lg" variant="outline" className="border-[#1E2E1D]/20 text-[#1E2E1D] hover:bg-[#1E2E1D] hover:text-white h-20 px-12 rounded-full font-black text-lg uppercase tracking-widest transition-all hover:scale-105">
                Browse Roles
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Careers Without Barriers Section */}
      <section className="container mx-auto px-6 md:px-10 mb-28">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[3.5rem] p-10 md:p-16 relative overflow-hidden shadow-2xl">
          {/* Decorative glows & patterns for beautiful minimal style */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-[100px] -mr-40 -mt-40 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#1E2E1D]/20 rounded-full blur-[100px] -ml-40 -mb-40 pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row gap-10 items-center justify-between relative z-10">
            <div className="space-y-6 max-w-2xl text-left">
              <Badge variant="secondary" className="bg-accent/10 text-accent border border-accent/20 text-[10px] font-black uppercase tracking-[0.25em] px-4 py-1.5 rounded-full">
                Inclusive Hiring Hub
              </Badge>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                Careers Without <span className="text-accent italic">Barriers</span>
              </h2>
              <p className="text-sm md:text-base text-[#D1DCD2] leading-relaxed font-semibold italic opacity-90">
                Empowering talent beyond limitations. We believe equal accessibility unlocks world-class potential. Explore tailored, highly supported roles equipped with screen reader software, continuous wheelchair ramps, quiet focus environments, and flexible workplace setups.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="flex items-center gap-1.5 text-xs text-[#D1DCD2] font-black italic">
                  <Accessibility className="text-accent" size={16} /> Wheelchair Friendly
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#D1DCD2] font-black italic">
                  <HeartHandshake className="text-accent" size={16} /> Accommodations Enabled
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-full lg:w-auto">
              <Link to="/inclusive-jobs">
                <Button size="lg" className="w-full lg:w-auto bg-[#E5A854] text-black hover:bg-white hover:scale-105 transition-all duration-300 font-black text-xs uppercase tracking-widest px-10 h-16 rounded-2xl shadow-xl shadow-accent/10">
                  Explore Inclusive Jobs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
