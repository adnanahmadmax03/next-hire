import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/data/categories";

export default function Categories() {
  return (
    <div className="container mx-auto px-6 md:px-10 py-12 space-y-16 mt-20">
      {/* Header */}
      <div className="space-y-6 text-center max-w-4xl mx-auto">
        <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
          Specializations
        </Badge>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">
          Browse by <span className="text-accent italic underline decoration-white/20 underline-offset-8">Category</span>
        </h1>
        <p className="text-[#D1DCD2] text-xl font-medium leading-relaxed italic">
          Find your niche in the most competitive sectors of the Indian tech ecosystem.
        </p>
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {CATEGORIES.map((category, i) => (
          <Link key={category.id} to={`/jobs?category=${category.slug}`}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-8 hover:border-accent hover:shadow-2xl hover:shadow-accent/5 transition-all cursor-pointer flex flex-col h-full overflow-hidden"
            >
              {/* Background Glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-accent/10 transition-colors" />
              
              <div className="w-16 h-16 bg-[#1E2E1D] rounded-2xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all shadow-xl mb-8">
                {category.icon}
              </div>

              <div className="space-y-4 mb-8">
                <h3 className="text-2xl font-black tracking-tight text-white">{category.name}</h3>
                <p className="text-sm font-bold text-[#D1DCD2] leading-relaxed italic opacity-70">
                  {category.description}
                </p>
              </div>

              <div className="pt-6 border-t border-white/10 mt-auto flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-accent mb-1">Open Positions</p>
                  <span className="text-lg font-black text-white">{category.openJobs} Roles</span>
                </div>
                <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* CTA Section */}
      <div className="bg-accent/10 rounded-[3rem] border border-accent/20 p-12 text-center space-y-8">
        <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter italic">Didn't find what you were looking for?</h2>
        <p className="text-[#D1DCD2] font-bold">New roles are added every hour. Check back soon or set up an alert.</p>
        <div className="flex justify-center gap-4">
          <Link to="/jobs">
            <Button size="lg" className="bg-accent text-accent-foreground font-black uppercase tracking-widest rounded-full px-10 h-16 shadow-xl hover:scale-105 transition-all">
              View All Jobs
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
