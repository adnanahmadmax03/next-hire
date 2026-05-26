import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COMPANIES } from "@/data/companies";
import { JOBS } from "@/data/jobs";
import { motion } from "motion/react";
import { 
  Building2, MapPin, Globe, Linkedin, Phone, 
  ArrowLeft, Briefcase, Users, Loader2, Link2, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import JobCard from "@/components/jobs/JobCard";
import { Job } from "@/types/job";

export default function CompanyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>(null);
  const [companyJobs, setCompanyJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        // 1. Check if id matches any static company in the static COMPANIES array
        const staticComp = COMPANIES.find(
          c => c.id.toLowerCase() === id.toLowerCase() || c.name.toLowerCase() === id.toLowerCase()
        );
        
        // 2. Try to fetch from Firestore users collection (role === employer)
        const docRef = doc(db, "users", id);
        const docSnap = await getDoc(docRef);
        
        let companyData: any = null;
        let companyNameStr = "";

        if (docSnap.exists() && docSnap.data().role === "employer") {
          const data = docSnap.data();
          companyNameStr = data.companyName || data.fullName || "Collaborator";
          companyData = {
            id: id,
            name: companyNameStr,
            logo: data.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${companyNameStr}`,
            industry: "Partner Industry",
            location: data.location || "India",
            bio: data.bio || "Leading technology pioneer driving solutions with robust digital operations.",
            website: data.website || "",
            linkedin: data.linkedin || "",
            phone: data.phone || "",
            isDynamic: true
          };
        } else if (staticComp) {
          companyNameStr = staticComp.name;
          companyData = {
            ...staticComp,
            isDynamic: false
          };
        }

        if (companyData) {
          setCompany(companyData);
          
          // Fetch open jobs for this company
          const jobsList: Job[] = [];
          
          // A. Fetch from static JOBS array
          const matchedStaticJobs = JOBS.filter(j => 
            j.company.toLowerCase() === companyNameStr.toLowerCase()
          );
          jobsList.push(...matchedStaticJobs);

          // B. Fetch from Firestore jobs collection
          try {
            // Check matching employerId
            const q1 = query(collection(db, "jobs"), where("employerId", "==", id));
            const snap1 = await getDocs(q1);
            snap1.docs.forEach(doc => {
              const d = doc.data();
              if (!jobsList.some(j => j.id === doc.id)) {
                jobsList.push({
                  id: doc.id,
                  title: d.title || "",
                  company: d.company || "",
                  logo: d.logo || "",
                  location: d.location || "",
                  type: d.type || "Full-time",
                  salary: d.salary || "",
                  experience: d.experience || "Mid-level",
                  category: d.category || "",
                  description: d.description || "",
                  skills: d.skills || [],
                  postedAt: d.postedAt || "Just now",
                  isHot: d.isHot || false
                });
              }
            });

            // Check matching company name strings
            const q2 = query(collection(db, "jobs"), where("company", "==", companyNameStr));
            const snap2 = await getDocs(q2);
            snap2.docs.forEach(doc => {
              const d = doc.data();
              if (!jobsList.some(j => j.id === doc.id)) {
                jobsList.push({
                  id: doc.id,
                  title: d.title || "",
                  company: d.company || "",
                  logo: d.logo || "",
                  location: d.location || "",
                  type: d.type || "Full-time",
                  salary: d.salary || "",
                  experience: d.experience || "Mid-level",
                  category: d.category || "",
                  description: d.description || "",
                  skills: d.skills || [],
                  postedAt: d.postedAt || "Just now",
                  isHot: d.isHot || false
                });
              }
            });
          } catch (jobErr) {
            console.error("Error fetching firebase jobs status:", jobErr);
          }

          setCompanyJobs(jobsList);
        } else {
          setCompany(null);
        }
      } catch (err) {
        console.error("Error retrieving company details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-accent" size={40} />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="container mx-auto px-6 py-20 text-center max-w-xl">
        <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-10 space-y-6">
          <Building2 size={64} className="mx-auto text-accent/50" />
          <h2 className="text-3xl font-black text-white tracking-tight">Company Profile Not Found</h2>
          <p className="text-[#D1DCD2] leading-relaxed">
            The profile you are trying to access has either been removed or does not exist on our portal ecosystem.
          </p>
          <Button 
            className="rounded-xl w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-12"
            onClick={() => navigate("/companies")}
          >
            Back to Companies list
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-10 py-12 space-y-12">
      {/* Back navigation */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="hover:text-accent flex items-center gap-2 pl-0 text-white"
        >
          <ArrowLeft size={18} /> Back
        </Button>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Main Details column */}
        <div className="lg:col-span-2 space-y-10">
          {/* Banner Details container */}
          <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-8 md:p-10 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-accent/5 rounded-full blur-3xl -mr-16 -mt-16" />
            
            <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
              <div className="w-24 h-24 bg-white rounded-2xl border border-white/5 p-4 flex items-center justify-center shadow-md shrink-0">
                <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-4xl font-black tracking-tight text-white leading-none">{company.name}</h1>
                  <Badge variant="secondary" className="bg-accent/20 text-accent border border-accent/20 font-black uppercase tracking-wider text-[9px] px-2.5 py-0.5 rounded-sm">
                    Verified Partner
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#D1DCD2]">
                  <p className="flex items-center gap-1.5 font-bold">
                    <Building2 size={16} className="text-accent" /> {company.industry}
                  </p>
                  <p className="flex items-center gap-1.5 font-semibold">
                    <MapPin size={16} className="text-accent" /> {company.location}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* About & Mission */}
          <div className="bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 p-8 md:p-10 shadow-lg space-y-6">
            <h3 className="text-2xl font-black tracking-tight text-white">About {company.name}</h3>
            <p className="text-[#D1DCD2] leading-relaxed text-lg italic opacity-90">
              "{company.bio}"
            </p>
          </div>

          {/* Jobs List openings */}
          <div className="space-y-6">
            <h3 className="text-2xl font-black tracking-tight text-white">Open Opportunities</h3>
            {companyJobs.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {companyJobs.map(job => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="bg-[#1E2E1D]/40 border border-white/5 rounded-3xl p-10 text-center space-y-4">
                <Briefcase size={40} className="mx-auto text-accent/40" />
                <p className="text-lg font-bold text-white">No current job listings found</p>
                <p className="text-[#D1DCD2] text-sm leading-relaxed max-w-sm mx-auto">
                  We don't have any active vacancy postings listed for {company.name} at this moment. Please keep checking back!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info column */}
        <aside className="space-y-6">
          <div className="bg-secondary/40 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/10 space-y-6">
            <h3 className="font-black text-xl text-white tracking-tight">Company Facts</h3>
            
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-sm font-bold text-[#D1DCD2]">
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                  <Building2 size={16} className="text-accent" />
                </div>
                <div>
                  <p className="text-white/40 text-[10px] uppercase tracking-widest leading-none font-bold">Industry</p>
                  <span>{company.industry}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm font-bold text-[#D1DCD2]">
                <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                  <MapPin size={16} className="text-accent" />
                </div>
                <div>
                  <p className="text-white/40 text-[10px] uppercase tracking-widest leading-none font-bold">Headquarters</p>
                  <span>{company.location}</span>
                </div>
              </div>

              {company.website && (
                <div className="flex items-center gap-3 text-sm font-bold text-[#D1DCD2]">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                    <Globe size={16} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest leading-none font-bold">Website</p>
                    <a 
                      href={company.website.startsWith("http") ? company.website : `https://${company.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="hover:text-accent transition-colors flex items-center gap-1.5"
                    >
                      {company.website} <ExternalLink size={12} className="opacity-65" />
                    </a>
                  </div>
                </div>
              )}

              {company.linkedin && (
                <div className="flex items-center gap-3 text-sm font-bold text-[#D1DCD2]">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                    <Linkedin size={16} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest leading-none font-bold">LinkedIn</p>
                    <a 
                      href={company.linkedin.startsWith("http") ? company.linkedin : `https://${company.linkedin}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="hover:text-accent transition-colors flex items-center gap-1.5"
                    >
                      View LinkedIn Profile <ExternalLink size={12} className="opacity-65" />
                    </a>
                  </div>
                </div>
              )}

              {company.phone && (
                <div className="flex items-center gap-3 text-sm font-bold text-[#D1DCD2]">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                    <Phone size={16} className="text-accent" />
                  </div>
                  <div>
                    <p className="text-white/40 text-[10px] uppercase tracking-widest leading-none font-bold">Contact Phone</p>
                    <span>{company.phone}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
