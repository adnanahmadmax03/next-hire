import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, Users, Store, Building2, CheckCircle, Clock, 
  ArrowLeft, Settings, LogOut, ChevronRight, Search, 
  Mail, FileText, LockKeyhole, UserCheck, ShieldCheck, 
  Briefcase, ArrowUpRight, Plus, Loader2, Sparkles, Filter,
  Eye, Globe, MapPin, Phone, Calendar, Award, GraduationCap, X
} from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { COMPANIES } from "@/data/companies";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// Hardcoded Admin Email for verification
const ADMIN_EMAIL = "adnanahmad798527@gmail.com";

export default function AdminDashboard() {
  const { user, loading, profile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");

  // Clean, modal tracking states
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [selectedEmployer, setSelectedEmployer] = useState<any | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<any | null>(null);
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // Redirect non-admin users safely
  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Not logged in -> Redirect to signin
        navigate("/signin?redirect=/admin");
      } else if (user.email !== ADMIN_EMAIL) {
        // Logged in but not the admin -> Redirect to safe candidate/employer dashboard
        navigate("/dashboard");
      }
    }
  }, [user, loading, navigate]);

  // Loading indicator for authentication check
  if (loading || !user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-white text-center">
        <Loader2 className="animate-spin text-accent mb-4" size={40} />
        <h2 className="text-xl font-bold tracking-tight">Authenticating Admin Access...</h2>
        <p className="text-[#A9B8AA] text-xs mt-1">Verifying secure administrative privileges.</p>
      </div>
    );
  }

  // Handle Logout
  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate("/signin");
    } catch (err) {
      console.error("Admin sign out failed:", err);
    }
  };

  // Firestore DB states
  const [dbCandidates, setDbCandidates] = useState<any[]>([]);
  const [dbEmployers, setDbEmployers] = useState<any[]>([]);
  const [dbJobs, setDbJobs] = useState<any[]>([]);
  const [dbApplications, setDbApplications] = useState<any[]>([]);
  const [dbCompanies, setDbCompanies] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorData, setErrorData] = useState<string | null>(null);

  // Load real administrative collections from Firebase Safely inside a sandboxed environment
  useEffect(() => {
    if (user && user.email === ADMIN_EMAIL) {
      let isSubscribed = true;
      const fetchAdminData = async () => {
        setLoadingData(true);
        setErrorData(null);
        try {
          // 1. Fetch raw user segments
          let usersList: any[] = [];
          try {
            const usersSnap = await getDocs(collection(db, "users"));
            usersList = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          } catch (uErr: any) {
            console.error("Users retrieval restricted or failed:", uErr);
          }

          const candidates = usersList.filter((u: any) => u.role === "candidate" || !u.role);
          const employers = usersList.filter((u: any) => u.role === "employer");

          // 2. Fetch active job index
          let jobsList: any[] = [];
          try {
            const jobsSnap = await getDocs(collection(db, "jobs"));
            jobsList = jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          } catch (jErr: any) {
            console.error("Jobs retrieval restricted or failed:", jErr);
          }

          // 3. Fetch user applications submitted
          let applicationsList: any[] = [];
          try {
            const applicationsSnap = await getDocs(collection(db, "applications"));
            applicationsList = applicationsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          } catch (aErr: any) {
            console.error("Applications retrieval restricted or failed:", aErr);
          }

          // 4. Trace dynamic Enterprise profiles, combining pre-seeded partnerships and current recruiters
          const staticCompaniesMap = new Map<string, any>();
          
          if (Array.isArray(COMPANIES)) {
            COMPANIES.forEach(comp => {
              staticCompaniesMap.set(comp.name.toLowerCase().trim(), {
                id: comp.id,
                name: comp.name,
                category: comp.industry || "Technology & Software",
                website: `https://${comp.id.toLowerCase().replace(/\s+/g, '')}.com`,
                location: comp.location || "India",
                openJobs: comp.openJobs || 0,
                status: "Partner Organization"
              });
            });
          }

          employers.forEach((emp: any) => {
            const companyName = emp.companyName || emp.fullName || "";
            if (companyName.trim()) {
              const lowerName = companyName.toLowerCase().trim();
              if (!staticCompaniesMap.has(lowerName)) {
                staticCompaniesMap.set(lowerName, {
                  id: `comp-${emp.id || emp.uid}`,
                  name: companyName,
                  category: emp.industry || "IT & Software Services",
                  website: emp.website || "N/A",
                  location: emp.location || "India",
                  openJobs: 0,
                  status: "Verified Enterprise"
                });
              }
            }
          });

          if (isSubscribed) {
            setDbCandidates(candidates);
            setDbEmployers(employers);
            setDbJobs(jobsList);
            setDbApplications(applicationsList);
            setDbCompanies(Array.from(staticCompaniesMap.values()));
          }
        } catch (fetchErr: any) {
          console.error("Administrative core sync failed:", fetchErr);
          if (isSubscribed) {
            setErrorData(fetchErr.message || "Failed to synchronise database schemas.");
          }
        } finally {
          if (isSubscribed) {
            setLoadingData(false);
          }
        }
      };

      fetchAdminData();
      return () => {
        isSubscribed = false;
      };
    }
  }, [user]);

  // Perform light matching logic for search filtering on real database states
  const filteredCandidates = dbCandidates.filter(c => 
    (c.fullName || c.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.disabilityType || "Visual Impairment").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployers = dbEmployers.filter(e => 
    (e.fullName || e.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (e.companyName || e.company || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (e.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCompanies = dbCompanies.filter(co => 
    (co.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (co.category || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (co.location || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredJobs = dbJobs.filter(j => 
    (j.title || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (j.company || j.companyName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (j.category || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background text-[#F2F5F2] pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-10">
        
        {/* Header Ribbon for Admin Context */}
        <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-accent/10 border border-accent/20 rounded-3xl backdrop-blur-2xl text-left">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent flex items-center gap-1.5 leading-none">
              <ShieldCheck size={12} /> SECURE ADMINISTRATOR CONTROL HUB
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight leading-normal">System Administration</h1>
            <p className="text-[#A9B8AA] text-xs">Managing accessibility hiring ecosystems and core user verifications.</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3 text-xs font-mono font-bold shrink-0">
            <div className="px-4 py-2 bg-secondary/80 border border-white/5 rounded-2xl flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Role: Super Admin</span>
            </div>
            <Link to="/" className="px-4 py-2 hover:bg-white/5 border border-white/5 rounded-2xl transition-all flex items-center gap-1">
              <span>Exit to Website</span> <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sidebar Navigation */}
          <aside className="w-full lg:w-80 shrink-0 space-y-4">
            
            {/* Super Admin Quick profile badge */}
            <div className="p-6 bg-[#1E2E1D]/60 backdrop-blur-3xl rounded-[2rem] border border-white/10 shadow-xl space-y-4 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="relative inline-block">
                <Avatar className="w-24 h-24 mx-auto border-4 border-accent/20 ring-2 ring-accent/5">
                  <AvatarFallback className="bg-secondary text-accent font-black text-2xl">
                    AD
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0 right-1 w-5 h-5 bg-accent rounded-full border-2 border-background flex items-center justify-center shrink-0">
                  <span className="text-[8px] font-black text-secondary">★</span>
                </div>
              </div>

              <div className="space-y-1">
                <h2 className="font-black text-lg text-white tracking-tight">Adnan Ahmad</h2>
                <p className="text-[#A9B8AA] text-[10px] font-black font-mono tracking-widest uppercase">System Administrator</p>
                <p className="text-muted-foreground text-[11px] font-medium truncate px-2">{ADMIN_EMAIL}</p>
              </div>
            </div>

             {/* Admin Side Navigation Panel */}
             <nav className="p-3 bg-[#1E2E1D]/40 backdrop-blur-2xl rounded-[2rem] border border-white/5 space-y-1 shadow-sm">
               {[
                 { id: "dashboard", name: "Dashboard", icon: <LineChart size={18} /> },
                 { id: "candidates", name: "Candidates", icon: <Users size={18} />, badge: loadingData ? "..." : dbCandidates.length.toString() },
                 { id: "employers", name: "Employers", icon: <Store size={18} />, badge: loadingData ? "..." : dbEmployers.length.toString() },
                 { id: "companies", name: "Companies", icon: <Building2 size={18} />, badge: loadingData ? "..." : dbCompanies.length.toString() },
                 { id: "jobs", name: "Jobs", icon: <Briefcase size={18} />, badge: loadingData ? "..." : dbJobs.length.toString() },
               ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSearchTerm("");
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold tracking-tight transition-all cursor-pointer ${
                    activeTab === item.id 
                      ? "bg-accent/10 border border-accent/20 text-accent font-extrabold shadow-lg shadow-accent/5 translate-x-1" 
                      : "text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.name}</span>
                  </div>
                  {item.badge ? (
                    <span className="bg-accent/20 text-accent border border-accent/25 px-2 py-0.5 rounded-md text-[10px] font-black">{item.badge}</span>
                  ) : (
                    <ChevronRight size={14} className="opacity-30" />
                  )}
                </button>
              ))}
              
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold text-red-400 hover:bg-red-400/10 cursor-pointer mt-6"
              >
                <LogOut size={18} /> Log Out Admin Session
              </button>
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 w-full space-y-8 bg-[#1E2E1D]/20 backdrop-blur-md p-6 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[60vh]">
            
            <AnimatePresence mode="wait">
              
              {/* TAB 1: DASHBOARD OVERVIEW */}
              {activeTab === "dashboard" && (
                <motion.div
                  key="admin-overview"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-8 text-left"
                >
                  <div>
                    <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-2">
                      Admin Insights <Sparkles size={20} className="text-accent animate-pulse" />
                    </h2>
                    <p className="text-[#A9B8AA] text-xs">Summary indexes across users, applications, and verified company roles.</p>
                  </div>

                  {/* Dynamic Real Database Cards Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: "Total Candidates", value: loadingData ? "..." : dbCandidates.length.toString(), icon: <Users size={22} />, color: "border-blue-500/20 text-blue-400 bg-blue-500/5" },
                      { label: "Total Employers", value: loadingData ? "..." : dbEmployers.length.toString(), icon: <Store size={22} />, color: "border-orange-500/20 text-orange-400 bg-orange-500/5" },
                      { label: "Total Companies", value: loadingData ? "..." : dbCompanies.length.toString(), icon: <Building2 size={22} />, color: "border-purple-500/20 text-purple-400 bg-purple-500/5" },
                      { label: "Total Jobs", value: loadingData ? "..." : dbJobs.length.toString(), icon: <Briefcase size={22} />, color: "border-[#E5A854]/20 text-[#E5A854] bg-[#E5A854]/5" },
                    ].map((idx) => (
                      <div
                        key={idx.label}
                        className={`border rounded-2xl p-5 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:-translate-y-1 transition-all ${idx.color}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-3xl font-black font-mono text-white group-hover:scale-105 transition-transform">{idx.value}</span>
                          <div className="opacity-80">{idx.icon}</div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-[#A9B8AA] truncate leading-tight">{idx.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Operational Information Banner */}
                  <div className="p-6 bg-secondary/30 border border-white/5 rounded-2xl space-y-3 leading-normal">
                    <h3 className="text-sm font-extrabold text-accent uppercase tracking-wider">🔒 System Audit Protocols</h3>
                    <p className="text-[#A9B8AA] text-xs leading-relaxed">
                      This administration control panel monitors credential submissions, verified disability certificates, and professional profiles for equal-opportunity hiring compliance. All actions taken by Administrators in this portal are automatically audited.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: CANDIDATES LISTING */}
              {activeTab === "candidates" && (
                <motion.div
                  key="admin-candidates"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-black text-white tracking-tight">Accessibilities Candidates</h2>
                      <p className="text-[#A9B8AA] text-xs">Verify disability declarations, search talents, and audit documents.</p>
                    </div>
                    
                    {/* Search Field */}
                    <div className="relative flex items-center w-full md:w-72">
                      <Search size={16} className="absolute left-4 text-muted-foreground" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search candidates/disabilities..." 
                        className="w-full h-10 pl-11 pr-4 rounded-xl bg-[#1E2E1D]/50 border border-white/10 text-xs font-medium text-white placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  {/* Responsive Table Grid */}
                  <div className="space-y-4">
                    {loadingData ? (
                      <div className="py-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : filteredCandidates.length === 0 ? (
                      <div className="p-16 text-center space-y-3 bg-[#1E2E1D]/40 border border-white/5 rounded-3xl">
                        <Users size={32} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic text-sm">No candidates match your filters.</p>
                      </div>
                    ) : (
                      filteredCandidates.map(candidate => {
                        const name = candidate.fullName || candidate.name || "Anonymous Candidate";
                        const email = candidate.email || "N/A";
                        const disability = candidate.disabilityType || "Not Disclosed";
                        const percentage = candidate.disabilityPercentage;
                        const status = candidate.verificationStatus || "Unverified";
                        
                        let formatRegDate = "N/A";
                        if (candidate.createdAt) {
                          if (candidate.createdAt.seconds) {
                            formatRegDate = new Date(candidate.createdAt.seconds * 1000).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
                          } else {
                            formatRegDate = new Date(candidate.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
                          }
                        }

                        const skillsArray = Array.isArray(candidate.skills) ? candidate.skills : [];

                        return (
                          <div 
                            key={candidate.id} 
                            className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 bg-[#1E2E1D]/30 border border-white/5 rounded-2xl hover:border-accent/20 transition-all gap-4"
                          >
                            <div className="flex items-center gap-4">
                              <Avatar className="w-12 h-12 border-2 border-accent/20">
                                <AvatarFallback className="bg-secondary text-accent font-black text-sm">
                                  {name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-extrabold text-sm text-white">{name}</p>
                                <p className="text-muted-foreground text-[11px] font-medium flex items-center gap-1 mt-0.5">
                                  <Mail size={12} /> {email}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className="bg-accent/10 border border-accent/20 text-accent font-black uppercase text-[9px] rounded-lg px-2.5 py-0.5">
                                {disability} {percentage !== undefined ? `(${percentage}%)` : ""}
                              </Badge>
                              {status === "Verified" ? (
                                <Badge className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-[9px] rounded-lg px-2.5 py-0.5 animate-pulse">
                                  Verified Candidate
                                </Badge>
                              ) : status === "Pending Verification" ? (
                                <Badge className="bg-amber-400/10 border border-amber-400/20 text-amber-400 font-extrabold text-[9px] rounded-lg px-2.5 py-0.5">
                                  Verification Pending
                                </Badge>
                              ) : (
                                <Badge className="bg-neutral-500/10 border border-neutral-500/20 text-neutral-400 font-extrabold text-[9px] rounded-lg px-2.5 py-0.5">
                                  Profile Active ({candidate.role || "candidate"})
                                </Badge>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2.5 shrink-0 self-stretch md:self-auto">
                              <div className="text-left md:text-right text-[11px] text-muted-foreground font-mono">
                                <p className="font-bold text-white/80">Registered: {formatRegDate}</p>
                                {skillsArray.length > 0 ? (
                                  <p className="truncate max-w-[220px] mt-1 italic text-[10px] text-accent/80">
                                    Skills: {skillsArray.slice(0, 4).join(", ")}{skillsArray.length > 4 ? "..." : ""}
                                  </p>
                                ) : (
                                  <p className="text-[10px] text-muted-foreground italic mt-1">No skills added yet</p>
                                )}
                              </div>
                              <Button
                                onClick={() => setSelectedCandidate(candidate)}
                                className="w-full md:w-auto h-8 px-4 rounded-xl text-xs bg-accent/10 border border-accent/20 text-accent hover:bg-accent hover:text-secondary hover:border-accent transition-all font-bold flex items-center justify-center gap-1.5"
                              >
                                <Eye size={13} /> View Profile
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: EMPLOYERS LISTING */}
              {activeTab === "employers" && (
                <motion.div
                  key="admin-employers"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-black text-white tracking-tight">Recruiting Employers</h2>
                      <p className="text-[#A9B8AA] text-xs">Manage workspace accounts, active job openings, and company verification statuses.</p>
                    </div>
                    
                    {/* Search Field */}
                    <div className="relative flex items-center w-full md:w-72">
                      <Search size={16} className="absolute left-4 text-muted-foreground" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search employers/companies..." 
                        className="w-full h-10 pl-11 pr-4 rounded-xl bg-[#1E2E1D]/50 border border-white/10 text-xs font-medium text-white placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  {/* Responsive Employers Grid */}
                  <div className="space-y-4">
                    {loadingData ? (
                      <div className="py-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : filteredEmployers.length === 0 ? (
                      <div className="p-16 text-center space-y-3 bg-[#1E2E1D]/40 border border-white/5 rounded-3xl">
                        <Store size={32} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic text-sm">No employers matched your parameters.</p>
                      </div>
                    ) : (
                      filteredEmployers.map(employer => {
                        const name = employer.fullName || employer.name || "Anonymous Employer";
                        const company = employer.companyName || name;
                        const industry = employer.industry || "Technology Sector";
                        const email = employer.email || "N/A";
                        
                        // Compute total postings safely
                        const employerId = employer.id || employer.uid;
                        const jobsPostedCount = dbJobs.filter(j => j.employerId === employerId).length;

                        let formatRegDate = "N/A";
                        if (employer.createdAt) {
                          if (employer.createdAt.seconds) {
                            formatRegDate = new Date(employer.createdAt.seconds * 1000).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
                          } else {
                            formatRegDate = new Date(employer.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
                          }
                        }

                        return (
                          <div 
                            key={employer.id} 
                            className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 bg-[#1E2E1D]/30 border border-white/5 rounded-2xl hover:border-accent/20 transition-all gap-4"
                          >
                            <div className="flex items-center gap-4">
                              <span className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center font-black text-lg text-orange-400 shrink-0">
                                🏢
                              </span>
                              <div>
                                <p className="font-extrabold text-sm text-white">{name}</p>
                                <p className="text-accent text-[11px] font-black">{company}</p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className="bg-white/5 border border-white/10 text-white font-mono text-[9px] rounded-lg px-2 text-[#A9B8AA]">
                                Sector: {industry}
                              </Badge>
                              <Badge className="bg-[#E5A854]/10 border border-[#E5A854]/25 text-accent font-black text-[9px] rounded-lg px-2.5 py-0.5">
                                {jobsPostedCount} Posted Roles
                              </Badge>
                            </div>

                            <div className="flex flex-col items-end gap-2.5 shrink-0 self-stretch md:self-auto">
                              <div className="text-left md:text-right text-[11px] text-muted-foreground font-mono">
                                <p className="font-bold text-white/80">Recruiter: {email}</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">Joined: {formatRegDate}</p>
                              </div>
                              <Button
                                onClick={() => setSelectedEmployer(employer)}
                                className="w-full md:w-auto h-8 px-4 rounded-xl text-xs bg-accent/10 border border-accent/20 text-accent hover:bg-accent hover:text-secondary hover:border-accent transition-all font-bold flex items-center justify-center gap-1.5"
                              >
                                <Eye size={13} /> View Recruiter
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 4: COMPANIES */}
              {activeTab === "companies" && (
                <motion.div
                  key="admin-companies"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-black text-white tracking-tight">Partner Enterprises</h2>
                      <p className="text-[#A9B8AA] text-xs">Verify brand setups, web links, and regional office locations.</p>
                    </div>
                    
                    {/* Search Field */}
                    <div className="relative flex items-center w-full md:w-72">
                      <Search size={16} className="absolute left-4 text-muted-foreground" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search company categories/locations..." 
                        className="w-full h-10 pl-11 pr-4 rounded-xl bg-[#1E2E1D]/50 border border-white/10 text-xs font-medium text-white placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  {/* Responsive Companies Grid */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {loadingData ? (
                      <div className="col-span-full py-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : filteredCompanies.length === 0 ? (
                      <div className="col-span-full p-16 text-center space-y-3 bg-[#1E2E1D]/40 border border-white/5 rounded-3xl">
                        <Building2 size={32} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic text-sm">No companies match your filters.</p>
                      </div>
                    ) : (
                      filteredCompanies.map(company => {
                        // Dynamically resolve total openings for this enterprise
                        const activeOpenings = dbJobs.filter(j => 
                          (j.company || "").toLowerCase().trim() === company.name.toLowerCase().trim() ||
                          (j.companyName || "").toLowerCase().trim() === company.name.toLowerCase().trim()
                        ).length;

                        const totalJobsCount = activeOpenings > 0 ? activeOpenings : (company.openJobs || 0);

                        return (
                          <div 
                            key={company.id} 
                            className="p-6 bg-[#1E2E1D]/40 border border-white/5 rounded-[2rem] shadow-lg flex flex-col justify-between hover:border-accent/20 hover:bg-[#1E2E1D]/50 transition-all gap-4 text-left"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-black text-lg text-white leading-normal">{company.name}</h3>
                                <p className="text-accent text-[11px] font-bold font-mono tracking-wider uppercase mt-0.5">{company.category}</p>
                              </div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                                {company.status}
                              </span>
                            </div>

                            <div className="space-y-1.5 pt-2 border-t border-white/5 text-[11px] font-medium text-muted-foreground font-mono">
                              <p className="text-[#A9B8AA]">🌐 Website: <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:underline text-accent italic">{company.website}</a></p>
                              <p>📍 Headquarters: <span className="text-white/80">{company.location}</span></p>
                              <p>💼 Total Openings: <span className="text-emerald-400 font-bold">{totalJobsCount} Jobs Available</span></p>
                            </div>

                            <div className="pt-3 border-t border-white/5 flex justify-end">
                              <Button
                                onClick={() => setSelectedCompany(company)}
                                className="h-8 px-3 rounded-xl text-xs bg-accent/10 border border-accent/20 text-accent hover:bg-accent hover:text-secondary transition-all font-bold flex items-center gap-1.5"
                              >
                                <Eye size={13} /> Company Details
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 5: JOBS LISTING */}
              {activeTab === "jobs" && (
                <motion.div
                  key="admin-jobs"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-3xl font-black text-white tracking-tight">Active Opportunities</h2>
                      <p className="text-[#A9B8AA] text-xs">Read-only listing of job postings retrieved from corporate registers.</p>
                    </div>

                    {/* Simple search bar */}
                    <div className="relative flex items-center w-full md:w-72">
                      <Search size={16} className="absolute left-4 text-muted-foreground" />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search jobs by title or company..." 
                        className="w-full h-10 pl-11 pr-4 rounded-xl bg-[#1E2E1D]/50 border border-white/10 text-xs font-medium text-white placeholder-muted-foreground focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  {/* Responsive Clean Jobs List */}
                  <div className="space-y-4">
                    {loadingData ? (
                      <div className="py-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : filteredJobs.length === 0 ? (
                      <div className="p-16 text-center space-y-3 bg-[#1E2E1D]/40 border border-white/5 rounded-3xl">
                        <Briefcase size={32} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic text-sm">No active job opportunities found.</p>
                      </div>
                    ) : (
                      filteredJobs.map(job => {
                        const jobTitle = job.title || "Untitled Opportunity";
                        const jobCompany = job.company || job.companyName || "Unknown Employer";
                        const jobLoc = job.location || "Remote";
                        const jobCat = job.category || "General Industry";
                        const jobType = job.type || "Full Time";

                        return (
                          <div 
                            key={job.id} 
                            className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 bg-[#1E2E1D]/30 border border-white/5 rounded-2xl hover:border-accent/20 transition-all gap-4"
                          >
                            <div className="flex items-center gap-4">
                              <span className="w-12 h-12 rounded-xl bg-[#E5A854]/10 border border-[#E5A854]/20 flex items-center justify-center font-black text-lg text-accent shrink-0">
                                💼
                              </span>
                              <div>
                                <p className="font-extrabold text-sm text-white">{jobTitle}</p>
                                <p className="text-[#A9B8AA] text-[11px] font-semibold mt-0.5">{jobCompany} &bull; <span className="text-accent italic">{jobLoc}</span></p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className="bg-white/5 border border-white/10 text-white font-mono text-[9px] rounded-lg px-2 text-[#A9B8AA]">
                                {jobCat}
                              </Badge>
                              <Badge className="bg-[#E5A854]/10 border border-[#E5A854]/25 text-accent font-black text-[9px] rounded-lg px-2.5 py-0.5">
                                {jobType}
                              </Badge>
                            </div>

                            <div className="flex items-center gap-3 self-stretch md:self-auto shrink-0 justify-end">
                              <Button
                                onClick={() => setSelectedJob(job)}
                                className="w-full md:w-auto h-8 px-4 rounded-xl text-xs bg-accent/10 border border-accent/20 text-accent hover:bg-accent hover:text-secondary hover:border-accent transition-all font-bold flex items-center justify-center gap-1.5"
                              >
                                <Eye size={13} /> View Details
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Candidate Professional Modal Overlay */}
      <AnimatePresence>
        {selectedCandidate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedCandidate(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#121F11] border border-white/15 rounded-[2.5rem] w-full max-w-2xl p-6 md:p-8 shadow-2xl relative text-left my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Trigger */}
              <button
                onClick={() => setSelectedCandidate(null)}
                className="absolute top-6 right-6 text-[#A9B8AA] hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-6">
                {/* Brand Header */}
                <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                  <Avatar className="w-16 h-16 border-2 border-accent">
                    <AvatarFallback className="bg-secondary text-accent font-black text-xl">
                      {(selectedCandidate.fullName || selectedCandidate.name || "C").charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-black text-white">{selectedCandidate.fullName || selectedCandidate.name || "Anonymous Candidate"}</h3>
                    <p className="text-accent text-xs font-black uppercase tracking-wider mt-0.5">{selectedCandidate.role || "Candidate Talent"}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail size={12} /> {selectedCandidate.email || "N/A"}</span>
                      {selectedCandidate.phone && <span className="flex items-center gap-1"><Phone size={12} /> {selectedCandidate.phone}</span>}
                      {selectedCandidate.location && <span className="flex items-center gap-1"><MapPin size={12} /> {selectedCandidate.location}</span>}
                    </div>
                  </div>
                </div>

                {/* Disability Verification Badge Card */}
                <div className="p-4 rounded-2xl bg-accent/5 border border-accent/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#A9B8AA] font-black">Accessibility Verification</p>
                    <p className="text-sm font-extrabold text-white mt-1">
                      {selectedCandidate.disabilityType || "Visual Impairment"}
                    </p>
                  </div>
                  <Badge className="bg-accent/10 border border-accent/25 text-accent font-extrabold text-[11px] rounded-lg px-3 py-1 self-start sm:self-auto">
                    Percentage Score: {selectedCandidate.disabilityPercentage !== undefined ? `${selectedCandidate.disabilityPercentage}%` : "Not Stated"}
                  </Badge>
                </div>

                {/* Bio Statement */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Professional Statement</h4>
                  <p className="text-xs text-[#EAF0EB] leading-relaxed italic bg-white/5 p-4 rounded-xl border border-white/5">
                    "{selectedCandidate.bio || "No professional statement or introductory overview provided yet."}"
                  </p>
                </div>

                {/* Skills Segment */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Core Competencies</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.isArray(selectedCandidate.skills) && selectedCandidate.skills.length > 0 ? (
                      selectedCandidate.skills.map((skill: string) => (
                        <Badge key={skill} className="bg-secondary/40 border border-white/10 text-[#F2F5F2] font-mono text-[10px] rounded-lg px-2.5 py-0.5">
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-[#A9B8AA] text-xs italic">No talent markers asserted.</p>
                    )}
                  </div>
                </div>

                {/* Tabbed Info Grid */}
                <div className="grid md:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                  {/* Education */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5">
                      <GraduationCap size={14} className="text-accent" /> Educational History
                    </h4>
                    {Array.isArray(selectedCandidate.education) && selectedCandidate.education.length > 0 ? (
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {selectedCandidate.education.map((edu: any, i: number) => (
                          <div key={i} className="text-xs border-l border-white/10 pl-3">
                            <p className="font-extrabold text-[#F2F5F2]">{edu.degree || edu.degreeName}</p>
                            <p className="text-[#A9B8AA] text-[11px] font-medium">{edu.school || edu.institution}</p>
                            <p className="text-[#A9B8AA]/60 text-[10px] mt-0.5 font-mono">{edu.year || edu.duration}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-xs italic">No academic catalog entered.</p>
                    )}
                  </div>

                  {/* Experience */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5">
                      <Briefcase size={14} className="text-accent" /> Work History
                    </h4>
                    {Array.isArray(selectedCandidate.experience) && selectedCandidate.experience.length > 0 ? (
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {selectedCandidate.experience.map((exp: any, i: number) => (
                          <div key={i} className="text-xs border-l border-white/10 pl-3">
                            <p className="font-extrabold text-[#F2F5F2]">{exp.role || exp.title}</p>
                            <p className="text-[#A9B8AA] text-[11px] font-medium">{exp.company}</p>
                            <p className="text-[#A9B8AA]/60 text-[10px] mt-0.5 font-mono">{exp.duration || exp.year}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-xs italic">No historical careers entered.</p>
                    )}
                  </div>
                </div>

                {/* PDF Resume Section if Available */}
                {selectedCandidate.resume && (
                  <div className="pt-4 border-t border-white/5 flex justify-between items-center bg-[#132312]/30 p-4 rounded-2xl border border-accent/10">
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-accent" />
                      <div>
                        <p className="text-xs font-black text-white">Interactive Resume Document</p>
                        <p className="text-[10px] text-muted-foreground">Certified employment asset</p>
                      </div>
                    </div>
                    <a
                      href={selectedCandidate.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-4 inline-flex items-center justify-center text-xs bg-accent text-secondary hover:bg-white transition-all font-black uppercase tracking-widest rounded-xl"
                    >
                      Open PDF
                    </a>
                  </div>
                )}

                {/* Modal Footer */}
                <div className="flex justify-end pt-4 border-t border-white/5">
                  <Button
                    onClick={() => setSelectedCandidate(null)}
                    className="bg-white/5 hover:bg-white/10 text-white font-bold h-9 px-4 rounded-xl text-xs"
                  >
                    Dismiss View
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Employer Professional Modal Overlay */}
      <AnimatePresence>
        {selectedEmployer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedEmployer(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#121F11] border border-white/15 rounded-[2.5rem] w-full max-w-2xl p-6 md:p-8 shadow-2xl relative text-left my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Trigger */}
              <button
                onClick={() => setSelectedEmployer(null)}
                className="absolute top-6 right-6 text-[#A9B8AA] hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-6">
                {/* Brand Header */}
                <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                  <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-2xl shrink-0">
                    🏢
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white">{selectedEmployer.fullName || selectedEmployer.name || "Anonymous Recruiter"}</h3>
                    <p className="text-accent text-xs font-black uppercase tracking-wider mt-0.5">Verified Corporate Employer</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Mail size={12} /> {selectedEmployer.email || "N/A"}</span>
                      {selectedEmployer.phone && <span className="flex items-center gap-1"><Phone size={12} /> {selectedEmployer.phone}</span>}
                      {selectedEmployer.location && <span className="flex items-center gap-1"><MapPin size={12} /> {selectedEmployer.location}</span>}
                    </div>
                  </div>
                </div>

                {/* Employer Details Card */}
                <div className="bg-[#132312]/30 p-5 rounded-2xl border border-white/5 space-y-3 font-mono text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[#A9B8AA] font-bold text-[10px] uppercase">Corporate Affiliate</p>
                      <p className="text-white font-extrabold mt-0.5">{selectedEmployer.companyName || selectedEmployer.company || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[#A9B8AA] font-bold text-[10px] uppercase">Industry Specialization</p>
                      <p className="text-white font-extrabold mt-0.5">{selectedEmployer.industry || "Technology Sector"}</p>
                    </div>
                    <div>
                      <p className="text-[#A9B8AA] font-bold text-[10px] uppercase">Verified Website</p>
                      <p className="text-accent hover:underline mt-0.5">
                        {selectedEmployer.website ? (
                          <a href={selectedEmployer.website} target="_blank" rel="noopener noreferrer">{selectedEmployer.website}</a>
                        ) : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#A9B8AA] font-bold text-[10px] uppercase">Profile Status</p>
                      <p className="text-emerald-400 font-extrabold mt-0.5 flex items-center gap-1">
                        <ShieldCheck size={14} /> Active Workspace
                      </p>
                    </div>
                  </div>
                </div>

                {/* Company/Employer Bio Statement */}
                {selectedEmployer.bio && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Company Mission Summary</h4>
                    <p className="text-xs text-[#EAF0EB] leading-relaxed italic bg-white/5 p-4 rounded-xl border border-white/5">
                      "{selectedEmployer.bio}"
                    </p>
                  </div>
                )}

                {/* Active Vacancies Posted */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5 pb-1 border-b border-white/5">
                    <Briefcase size={14} className="text-accent" /> Active Job Openings ({
                      dbJobs.filter(j => j.employerId === (selectedEmployer.id || selectedEmployer.uid)).length
                    })
                  </h4>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {dbJobs.filter(j => j.employerId === (selectedEmployer.id || selectedEmployer.uid)).length > 0 ? (
                      dbJobs
                        .filter(j => j.employerId === (selectedEmployer.id || selectedEmployer.uid))
                        .map((job: any) => (
                          <div key={job.id} className="p-3.5 bg-[#1E2E1D]/50 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-extrabold text-white text-[13px]">{job.title}</p>
                              <p className="text-muted-foreground text-[10px] font-medium mt-0.5">{job.category} &bull; {job.location || "Remote"}</p>
                            </div>
                            <Badge className="bg-accent/10 border border-accent/25 text-accent font-black text-[10px] rounded-lg px-2 py-0.5">
                              {job.type || "Full Time"}
                            </Badge>
                          </div>
                        ))
                    ) : (
                      <p className="text-muted-foreground text-xs italic py-3 bg-white/5 text-center rounded-xl border border-white/5">
                        No career listings published by this hiring manager.
                      </p>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end pt-4 border-t border-white/5">
                  <Button
                    onClick={() => setSelectedEmployer(null)}
                    className="bg-white/5 hover:bg-white/10 text-white font-bold h-9 px-4 rounded-xl text-xs"
                  >
                    Dismiss View
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Company Details Modal Overlay */}
      <AnimatePresence>
        {selectedCompany && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedCompany(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#121F11] border border-white/15 rounded-[2.5rem] w-full max-w-2xl p-6 md:p-8 shadow-2xl relative text-left my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Trigger */}
              <button
                onClick={() => setSelectedCompany(null)}
                className="absolute top-6 right-6 text-[#A9B8AA] hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-6">
                {/* Brand Header */}
                <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                  <span className="w-16 h-16 rounded-[1.25rem] bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-black text-2xl text-emerald-400 shrink-0">
                    🏢
                  </span>
                  <div>
                    <h3 className="text-xl font-black text-white">{selectedCompany.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-accent/10 border border-accent/20 text-accent font-black uppercase text-[10px] rounded-lg px-2 py-0.5">
                        {selectedCompany.category}
                      </Badge>
                      <Badge className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-[10px] rounded-lg px-2 py-0.5">
                        {selectedCompany.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 mt-2 text-xs text-muted-foreground font-mono">
                      <span className="flex items-center gap-1 hover:underline text-accent"><Globe size={12} /> <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer">{selectedCompany.website}</a></span>
                      <span className="flex items-center gap-1"><MapPin size={12} /> {selectedCompany.location || "India"}</span>
                    </div>
                  </div>
                </div>

                {/* Workspace Affiliation & Recruiters Index */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Registered Staff Contacts</h4>
                  <div className="space-y-2">
                    {dbEmployers.filter(emp => (emp.companyName || emp.company || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim()).length > 0 ? (
                      dbEmployers
                        .filter(emp => (emp.companyName || emp.company || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim())
                        .map((emp: any) => (
                          <div key={emp.id} className="p-3 bg-[#1E2E1D]/50 rounded-xl border border-white/5 flex items-center gap-3 text-xs">
                            <Avatar className="w-8 h-8 border border-white/10 shrink-0">
                              <AvatarFallback className="bg-secondary text-accent font-black text-[10px]">
                                {(emp.fullName || emp.name || "E").charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-extrabold text-[#F2F5F2]">{emp.fullName || emp.name}</p>
                              <p className="text-muted-foreground text-[10px] mt-0.5 font-mono">{emp.email}</p>
                            </div>
                          </div>
                        ))
                    ) : (
                      <p className="text-[#A9B8AA] text-xs italic py-2 bg-white/5 text-center rounded-xl border border-white/5">
                        No designated hiring team mapped. Static baseline configuration applies.
                      </p>
                    )}
                  </div>
                </div>

                {/* Active Vacancies Posted at this Brand */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5 pb-1 border-b border-white/5">
                    <Briefcase size={14} className="text-accent" /> Company Openings ({
                      dbJobs.filter(j => 
                        (j.company || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim() ||
                        (j.companyName || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim()
                      ).length
                    })
                  </h4>
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {dbJobs.filter(j => 
                      (j.company || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim() ||
                      (j.companyName || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim()
                    ).length > 0 ? (
                      dbJobs
                        .filter(j => 
                          (j.company || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim() ||
                          (j.companyName || "").toLowerCase().trim() === selectedCompany.name.toLowerCase().trim()
                        )
                        .map((job: any) => (
                          <div key={job.id} className="p-3.5 bg-[#1E2E1D]/50 rounded-xl border border-white/5 flex justify-between items-center text-xs">
                            <div>
                              <p className="font-extrabold text-white text-[13px]">{job.title}</p>
                              <p className="text-muted-foreground text-[10px] font-medium mt-0.5">{job.category} &bull; {job.location || "Remote"}</p>
                            </div>
                            <Badge className="bg-accent/10 border border-accent/25 text-accent font-black text-[10px] rounded-lg px-2 py-0.5">
                              {job.type || "Full Time"}
                            </Badge>
                          </div>
                        ))
                    ) : (
                      <p className="text-muted-foreground text-xs italic py-3 bg-white/5 text-center rounded-xl border border-white/5">
                        No vacancies current listed under this brand registry.
                      </p>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end pt-4 border-t border-white/5">
                  <Button
                    onClick={() => setSelectedCompany(null)}
                    className="bg-white/5 hover:bg-white/10 text-white font-bold h-9 px-4 rounded-xl text-xs cursor-pointer"
                  >
                    Dismiss View
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Job Details Modal Overlay */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedJob(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#121F11] border border-white/15 rounded-[2.5rem] w-full max-w-xl p-6 md:p-8 shadow-2xl relative text-left my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Trigger */}
              <button
                onClick={() => setSelectedJob(null)}
                className="absolute top-6 right-6 text-[#A9B8AA] hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="space-y-6">
                {/* Brand Header */}
                <div className="flex items-start gap-4 pb-4 border-b border-white/5">
                  <span className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-xl shrink-0">
                    💼
                  </span>
                  <div>
                    <h3 className="text-lg font-black text-white leading-snug">{selectedJob.title || "Untitled Opportunity"}</h3>
                    <p className="text-accent text-xs font-black uppercase tracking-wider mt-0.5">
                      {selectedJob.company || selectedJob.companyName || "Unknown Employer"}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground font-mono">
                      <span className="flex items-center gap-1"><MapPin size={12} /> {selectedJob.location || "Remote"}</span>
                      <span className="flex items-center gap-1"><Briefcase size={12} /> {selectedJob.category || "General Role"}</span>
                    </div>
                  </div>
                </div>

                {/* Job Info Summary Block */}
                <div className="bg-[#132312]/30 p-4 rounded-xl border border-white/5 flex flex-wrap gap-4 text-xs font-mono justify-between">
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">Employment Type</p>
                    <p className="text-white font-extrabold mt-0.5">{selectedJob.type || "Full Time"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">Compensation</p>
                    <p className="text-accent font-extrabold mt-0.5">{selectedJob.salary || "Not Specified"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">Active State</p>
                    <p className="text-emerald-400 font-extrabold mt-0.5 flex items-center gap-1">
                      <CheckCircle size={12} /> Live / Open
                    </p>
                  </div>
                </div>

                {/* Description Segment */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Role Overview</h4>
                  <div className="text-xs text-[#EAF0EB] leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5 whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {selectedJob.description || "No job description or description text provided."}
                  </div>
                </div>

                {/* Skills Segment */}
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Required Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.skills ? (
                      (Array.isArray(selectedJob.skills) ? selectedJob.skills : selectedJob.skills.split(/,\s*/)).map((skill: string) => (
                        <Badge key={skill} className="bg-secondary/40 border border-white/10 text-[#F2F5F2] font-mono text-[10px] rounded-lg px-2.5 py-0.5">
                          {skill.trim()}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-xs italic">No explicit skills mapped.</p>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex justify-end pt-4 border-t border-white/5">
                  <Button
                    onClick={() => setSelectedJob(null)}
                    className="bg-white/5 hover:bg-white/10 text-white font-bold h-9 px-4 rounded-xl text-xs cursor-pointer"
                  >
                    Dismiss View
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
