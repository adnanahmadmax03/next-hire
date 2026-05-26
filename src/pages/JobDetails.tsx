import { useParams, Link, useNavigate } from "react-router-dom";
import { JOBS } from "@/data/jobs";
import { motion } from "motion/react";
import { 
  Building2, MapPin, Briefcase, Clock, ArrowLeft, 
  Share2, Globe, Users, CheckCircle2, Info, ArrowUpRight, Loader2,
  Code, Palette, BrainCircuit, Server, Shield, Database, Megaphone, Headphones
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import JobCard from "@/components/jobs/JobCard";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";

function getCategoryIcon(category: string, size = 24) {
  const cat = (category || "").toLowerCase();
  if (cat.includes("software") || cat.includes("development") || cat.includes("code") || cat.includes("developer")) {
    return <Code className="text-[#059669]" size={size} />;
  }
  if (cat.includes("ui") || cat.includes("ux") || cat.includes("design") || cat.includes("creative")) {
    return <Palette className="text-[#D97706]" size={size} />;
  }
  if (cat.includes("ai") || cat.includes("ml") || cat.includes("intelligence") || cat.includes("machine learning")) {
    return <BrainCircuit className="text-[#7C3AED]" size={size} />;
  }
  if (cat.includes("devops") || cat.includes("cloud") || cat.includes("infrastructure")) {
    return <Server className="text-[#0891B2]" size={size} />;
  }
  if (cat.includes("cyber") || cat.includes("security") || cat.includes("shield")) {
    return <Shield className="text-[#DC2626]" size={size} />;
  }
  if (cat.includes("product") || cat.includes("management") || cat.includes("pm")) {
    return <Briefcase className="text-[#EA580C]" size={size} />;
  }
  if (cat.includes("data") || cat.includes("analytics") || cat.includes("science")) {
    return <Database className="text-[#2563EB]" size={size} />;
  }
  if (cat.includes("marketing") || cat.includes("growth") || cat.includes("social")) {
    return <Megaphone className="text-[#DB2777]" size={size} />;
  }
  if (cat.includes("hr") || cat.includes("human") || cat.includes("recruitment") || cat.includes("people")) {
    return <Users className="text-[#4B5563]" size={size} />;
  }
  if (cat.includes("support") || cat.includes("customer") || cat.includes("operations")) {
    return <Headphones className="text-[#059669]" size={size} />;
  }
  return <Briefcase className="text-[#1E2E1D]" size={size} />;
}

function getSkillsArray(job: any): string[] {
  if (!job) return [];
  
  // Try different potential field names in order of relevance
  const potentialSkills = 
    job.skills || 
    job.tags || 
    job.technologies || 
    job.requiredSkills || 
    job.techStack || 
    job.skillsList;
    
  if (Array.isArray(potentialSkills)) {
    return potentialSkills.filter(Boolean);
  }
  
  if (typeof potentialSkills === 'string') {
    return (potentialSkills as string).split(',').map((s: string) => s.trim()).filter(Boolean);
  }
  
  return [];
}

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<any>(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!id) return;
      setLoadingJob(true);
      
      // 1. Try to find in static jobs first
      const staticJob = JOBS.find(j => j.id === id);
      if (staticJob) {
        console.log("JobDetails - Found static job:", staticJob);
        setJob(staticJob);
        setLoadingJob(false);
        return;
      }
      
      // 2. If not found in static, fetch from Firestore
      try {
        const docRef = doc(db, "jobs", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const fetchedData = docSnap.data();
          console.log("JobDetails - Fetched Firestore job:", { id: docSnap.id, ...fetchedData });
          setJob({ id: docSnap.id, ...fetchedData });
        } else {
          console.log("JobDetails - Firestore job does not exist with ID:", id);
          setJob(null);
        }
      } catch (err) {
        console.error("Error fetching dynamic job details:", err);
        setJob(null);
      } finally {
        setLoadingJob(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  useEffect(() => {
    const checkApplicationStatus = async () => {
      if (!user || !job) {
        setCheckingStatus(false);
        return;
      }
      try {
        const q = query(
          collection(db, "applications"), 
          where("userId", "==", user.uid),
          where("jobId", "==", job.id)
        );
        const querySnapshot = await getDocs(q);
        setHasApplied(!querySnapshot.empty);
      } catch (error) {
        console.error("Error checking application status:", error);
      } finally {
        setCheckingStatus(false);
      }
    };

    checkApplicationStatus();
  }, [user, job]);

  if (loadingJob) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-accent" size={40} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Job not found</h2>
        <Button variant="link" onClick={() => navigate("/jobs")}>Back to listings</Button>
      </div>
    );
  }

  const handleApply = async () => {
    if (!user) {
      navigate("/signin");
      return;
    }

    if (hasApplied) return;

    setIsApplying(true);
    try {
      const applicationData = {
        userId: user.uid,
        userName: user.displayName || "Anonymous",
        userEmail: user.email,
        jobId: job.id,
        jobTitle: job.title,
        companyName: job.company,
        employerId: job.employerId || null,
        status: "pending",
        appliedAt: serverTimestamp(),
      };
      await addDoc(collection(db, "applications"), applicationData);
      setHasApplied(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "applications");
    } finally {
      setIsApplying(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy URL:", err);
    }
  };


  console.log("Job Details - Incoming Job State:", job);

  const similarJobs = JOBS.filter(j => j.category === job.category && j.id !== job.id).slice(0, 3);

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="hover:text-accent flex items-center gap-2 pl-0"
        >
          <ArrowLeft size={18} /> Back to Results
        </Button>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-10">
          {/* Hero Details */}
          <div className="bg-card border border-border rounded-[2rem] p-8 md:p-10 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
            
            <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
              <div className="flex gap-6 items-start">
                <div className="w-20 h-20 bg-white rounded-2xl border border-border p-4 flex items-center justify-center shadow-sm">
                  {getCategoryIcon(job.category, 36)}
                </div>
                <div className="space-y-2">
                  <h1 className="text-3xl font-black tracking-tight">{job.title}</h1>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <p className="text-lg font-semibold text-accent flex items-center gap-1.5">
                      <Building2 size={18} /> {job.company}
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5 font-medium">
                      <MapPin size={18} /> {job.location}
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5 font-medium">
                      <Clock size={18} /> {job.postedAt}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex md:flex-col gap-3">
                <Button 
                  onClick={handleApply}
                  disabled={isApplying || hasApplied || checkingStatus}
                  className={`rounded-xl px-8 h-12 shadow-lg shadow-primary/20 font-bold transition-all ${
                    hasApplied 
                      ? "bg-green-600 hover:bg-green-600 text-white cursor-default" 
                      : "bg-primary hover:bg-primary/90 text-white"
                  }`}
                >
                  {isApplying ? <Loader2 className="animate-spin" /> : hasApplied ? "Applied" : "Apply Now Direct"}
                </Button>
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={handleShare}
                    className={`rounded-xl border-border hover:border-accent hover:text-accent transition-all ${
                      copied ? "bg-green-500/10 border-green-500 text-green-400 w-auto px-4 gap-1.5" : ""
                    }`}
                  >
                    <Share2 size={20} />
                    {copied && <span className="text-[10px] font-black uppercase tracking-wider">Copied</span>}
                  </Button>
                </div>
              </div>
            </div>

            <Separator className="my-8" />

            <div className="flex flex-wrap gap-8">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold italic">Salary Range</p>
                <p className="text-xl font-bold text-primary">{job.salary}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold italic">Employment Type</p>
                <Badge variant="secondary" className="px-3 py-1 bg-secondary text-secondary-foreground text-sm rounded-lg font-bold">
                  {job.type}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold italic">Experience Level</p>
                <p className="text-lg font-bold">{job.experience}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold italic">Category</p>
                <p className="text-lg font-bold">{job.category}</p>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div className="space-y-6 px-4 md:px-8">
            <section className="space-y-4">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Info size={24} className="text-primary" /> About the Role
              </h3>
              <p className="text-muted-foreground leading-relaxed text-lg">
                {job.description}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                As a {job.title} at {job.company}, you will be part of a dynamic team focused on pushing boundaries in the {job.category.toLowerCase()} space. We value innovation, transparency, and a high bias for action.
              </p>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-2xl font-bold">Key Responsibilities</h3>
              <ul className="space-y-3">
                {[
                  "Design and implement scalable technical solutions using modern best practices.",
                  "Collaborate with cross-functional teams including Product, Design, and QA.",
                  "Mentor junior team members and conduct thorough code reviews.",
                  "Participate in architectural discussions and influence technical roadmaps.",
                  "Deliver high-quality code that is well-tested and documented."
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 text-muted-foreground leading-relaxed">
                    <CheckCircle2 size={20} className="text-primary shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-6 pt-4">
              <h3 className="text-2xl font-bold">Required Skills</h3>
              <div className="flex flex-wrap gap-2">
                {getSkillsArray(job).length > 0 ? (
                  getSkillsArray(job).map(skill => (
                    <Badge key={skill} variant="outline" className="px-5 py-2.5 rounded-full border-primary/20 text-primary font-bold text-sm bg-primary/5">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-muted-foreground text-sm italic">Contact employer or refer to job description for specific technical requirements.</p>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-10">
          {/* Company Brief */}
          <div className="bg-secondary/30 rounded-3xl p-8 border border-border space-y-6">
            <h3 className="font-bold text-xl">About {job.company}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {job.company} is a leading technology company in India, revolutionizing the way people interact with digital services. Join us to build the future.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm font-medium">
                <Users size={18} className="text-accent" /> 2,000+ Employees
              </div>
              <div className="flex items-center gap-3 text-sm font-medium">
                <Globe size={18} className="text-accent" /> 
                <a href="#" className="hover:text-accent transition-colors">www.{job.company.toLowerCase()}.com</a>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                const companyId = job.employerId || job?.company?.toLowerCase() || "";
                navigate(`/companies/${companyId}`);
              }}
              className="w-full rounded-xl border-accent text-accent hover:bg-accent hover:text-white"
            >
              View Company Profile
            </Button>
          </div>

          {/* Similar Jobs */}
          <div className="space-y-6">
            <h3 className="font-bold text-xl flex items-center justify-between">
              Similar Jobs <TrendingUp size={18} className="text-accent" />
            </h3>
            <div className="space-y-4">
              {similarJobs.map(sj => (
                <Link 
                  key={sj.id} 
                  to={`/jobs/${sj.id}`} 
                  className="block p-4 bg-card border border-border rounded-xl hover:border-accent hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-white rounded-lg border border-border p-1.5 flex items-center justify-center shrink-0">
                      {getCategoryIcon(sj.category, 20)}
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm group-hover:text-accent transition-colors line-clamp-1">{sj.title}</h4>
                      <p className="text-xs text-muted-foreground">{sj.company} • {sj.location}</p>
                      <p className="text-xs font-bold text-primary mt-2">{sj.salary}</p>
                    </div>
                  </div>
                </Link>
              ))}
              <Link to="/jobs">
                <Button variant="ghost" className="w-full text-muted-foreground text-sm hover:text-accent">
                  View all in {job.category}
                </Button>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function TrendingUp(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
