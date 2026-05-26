import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, CheckCircle, Clock, FileText, 
  Settings, LogOut, Bell, Search, MapPin, Briefcase, 
  Users, Loader2, Plus, Trash2, Mail, Phone, Globe, 
  Linkedin, Github, Award, BookOpen, UserPlus, UploadCloud,
  Check, ChevronRight, TrendingUp, Sparkles, Sliders
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JOBS } from "@/data/jobs";
import JobCard from "@/components/jobs/JobCard";
import { useAuth } from "@/context/AuthContext";
import { sendStatusEmailNotification } from "@/utils/emailService";
import React, { useState, useEffect, useRef } from "react";
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc, addDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db, auth, OperationType, handleFirestoreError } from "@/lib/firebase";
import { signOut } from "firebase/auth";

export default function Dashboard() {
  const { user, loading, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Tab handling synced with URL search query
  const tabParam = searchParams.get("tab") || "overview";
  const [activeTab, setActiveTabState] = useState(tabParam);

  const [applications, setApplications] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  // Profile fields state
  const [editForm, setEditForm] = useState<any>({
    fullName: "",
    phone: "",
    location: "",
    bio: "",
    linkedin: "",
    github: "",
    skills: [],
    education: [],
    experience: [],
    certificates: [],
    photoUrl: "",
    resume: null,
  });

  // Dynamic skill tag entering state
  const [skillInput, setSkillInput] = useState("");

  // Employer states
  const [employerJobs, setEmployerJobs] = useState<any[]>([]);
  const [loadingEmployerJobs, setLoadingEmployerJobs] = useState(false);
  const [employerApplications, setEmployerApplications] = useState<any[]>([]);
  const [loadingEmployerApplications, setLoadingEmployerApplications] = useState(false);
  const [employerSkills, setEmployerSkills] = useState<string[]>([]);
  const [employerSkillInput, setEmployerSkillInput] = useState("");

  // Candidate Profile modal selection states
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [selectedCandidateApp, setSelectedCandidateApp] = useState<any | null>(null);
  const [selectedCandidateProfile, setSelectedCandidateProfile] = useState<any | null>(null);
  const [loadingCandidateProfile, setLoadingCandidateProfile] = useState(false);
  const [candidateProfileError, setCandidateProfileError] = useState<string | null>(null);
  
  // Job creation form
  const [jobForm, setJobForm] = useState<any>({
    title: "",
    location: "",
    type: "Full-time",
    experience: "Mid-level",
    salary: "",
    category: "Software Development",
    description: "",
  });

  // Lists entering states
  const [newEdu, setNewEdu] = useState({ school: "", degree: "", year: "" });
  const [newExp, setNewExp] = useState({ company: "", role: "", duration: "" });
  const [newCert, setNewCert] = useState({ title: "", issuer: "", year: "" });

  useEffect(() => {
    if (tabParam) {
      setActiveTabState(tabParam);
    }
  }, [tabParam]);

  const setActiveTab = (tabName: string) => {
    setActiveTabState(tabName);
    setSearchParams({ tab: tabName });
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate("/signin");
      return;
    }
    if (user.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com") {
      navigate("/admin");
      return;
    }

    const fetchApplications = async () => {
      setLoadingApplications(true);
      try {
        const q = query(
          collection(db, "applications"), 
          where("userId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);
        
        const rawAppList = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            status: data.status,
            appliedAt: data.appliedAt,
            jobId: data.jobId,
            jobTitle: data.jobTitle,
            companyName: data.companyName,
          };
        });

        const uniqueJobIds = Array.from(new Set(rawAppList.map(a => a.jobId).filter(Boolean)));
        const jobResolutions: Record<string, any> = {};

        for (const jId of uniqueJobIds) {
          const staticJob = JOBS.find(j => j.id === jId);
          if (staticJob) {
            jobResolutions[jId] = staticJob;
          }
        }

        const missingJobIds = uniqueJobIds.filter(jId => !jobResolutions[jId]);
        if (missingJobIds.length > 0) {
          await Promise.all(
            missingJobIds.map(async (jId) => {
              try {
                const jobSnap = await getDoc(doc(db, "jobs", jId));
                if (jobSnap.exists()) {
                  jobResolutions[jId] = { id: jobSnap.id, ...jobSnap.data() };
                }
              } catch (err) {
                console.error(`Error fetching job ${jId} from Firestore:`, err);
              }
            })
          );
        }

        const resolvedApplications = rawAppList.map(app => {
          let resolvedJob = jobResolutions[app.jobId];

          if (!resolvedJob) {
            resolvedJob = {
              id: app.jobId,
              title: app.jobTitle || "Active Position",
              company: app.companyName || "Private Recruiter",
              logo: `https://api.dicebear.com/7.x/initials/svg?seed=${app.companyName || "Recruiter"}`
            };
          }

          return {
            id: app.id,
            status: app.status,
            appliedAt: app.appliedAt,
            job: resolvedJob
          };
        });

        resolvedApplications.sort((a, b) => {
          const timeA = a.appliedAt?.toMillis ? a.appliedAt.toMillis() : (a.appliedAt || 0);
          const timeB = b.appliedAt?.toMillis ? b.appliedAt.toMillis() : (b.appliedAt || 0);
          return timeB - timeA;
        });

        setApplications(resolvedApplications);
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, [user]);

  // Employer fetch methods
  const fetchEmployerJobs = async () => {
    if (!user) return;
    setLoadingEmployerJobs(true);
    try {
      const q = query(
        collection(db, "jobs"),
        where("employerId", "==", user.uid)
      );
      const querySnapshot = await getDocs(q);
      const fetched = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployerJobs(fetched);
    } catch (error) {
      console.error("Error fetching employer jobs:", error);
    } finally {
      setLoadingEmployerJobs(false);
    }
  };

  const fetchEmployerApplications = async () => {
    if (!user) return;
    setLoadingEmployerApplications(true);
    try {
      const q = query(
        collection(db, "applications"),
        where("employerId", "==", user.uid)
      );
      const querySnapshot = await getDocs(q);
      const filtered = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      filtered.sort((a: any, b: any) => {
        const timeA = a.appliedAt?.toMillis ? a.appliedAt.toMillis() : (a.appliedAt || 0);
        const timeB = b.appliedAt?.toMillis ? b.appliedAt.toMillis() : (b.appliedAt || 0);
        return timeB - timeA;
      });

      setEmployerApplications(filtered);
    } catch (error) {
      console.error("Error fetching employer applications:", error);
    } finally {
      setLoadingEmployerApplications(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job posting?")) return;
    try {
      await deleteDoc(doc(db, "jobs", jobId));
      fetchEmployerJobs();
    } catch (err: any) {
      console.error("Error deleting job:", err);
      alert("Error deleting job: " + err.message);
    }
  };

  const handleUpdateApplicationStatus = async (appId: string, nextStatus: string) => {
    try {
      const appObj = employerApplications.find(a => a.id === appId);
      
      const isSelectedOrHired = nextStatus === "selected" || nextStatus === "hired";
      const alreadySent = appObj ? !!appObj.emailNotificationSent : false;
      const shouldSendMail = isSelectedOrHired && !alreadySent;

      const updatePayload: any = {
        status: nextStatus
      };

      if (shouldSendMail) {
        updatePayload.emailNotificationSent = true;
      }

      await updateDoc(doc(db, "applications", appId), updatePayload);
      fetchEmployerApplications();

      if (shouldSendMail && appObj) {
        // Run full dispatch asynchronously without blocking standard UI flow
        (async () => {
          try {
            // Retrieve candidate email through existing profiles or direct document lookup fallbacks
            let targetEmail = appObj.userEmail;
            if (!targetEmail && appObj.userId) {
              const userSnap = await getDoc(doc(db, "users", appObj.userId));
              if (userSnap.exists()) {
                targetEmail = userSnap.data().email || null;
              }
            }

            if (!targetEmail) {
              console.warn("[Notification Bypass] Candidate email address could not be fetched.");
              return;
            }

            const cName = appObj.userName || "Candidate";
            const jRole = appObj.jobTitle || "Active Position";
            const cNameCompany = appObj.companyName || profile?.companyName || profile?.fullName || "Next Hire Recruiter";

            const result = await sendStatusEmailNotification({
              candidateName: cName,
              candidateEmail: targetEmail,
              jobRole: jRole,
              companyName: cNameCompany,
              status: nextStatus
            });
            console.log("[Notification Dispatch Result]:", result.message);
          } catch (mErr) {
            console.error("[Notification Background Dispatch Fatal Error]:", mErr);
          }
        })();
      }
    } catch (err: any) {
      console.error("Error updating application status:", err);
      alert("Error updating status: " + err.message);
    }
  };

  const handleOpenCandidateProfile = async (app: any) => {
    if (!app || !app.userId) {
      console.warn("Selected application entry has no userId attribute.");
      return;
    }
    // Store reference to selected application & candidate ID
    setSelectedCandidateApp(app);
    setSelectedCandidateId(app.userId);
    setLoadingCandidateProfile(true);
    setCandidateProfileError(null);
    setSelectedCandidateProfile(null);
    
    try {
      console.log("Dynamically retrieving applicant user document:", app.userId);
      const userRef = doc(db, "users", app.userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const candidateProfileData = userSnap.data();
        console.log("Candidate profile successfully retrieved:", candidateProfileData);
        setSelectedCandidateProfile(candidateProfileData);
      } else {
        console.warn("Candidate profile document does not exist in users collection for ID:", app.userId);
        // Fallback info with metadata inside applications
        setSelectedCandidateProfile({
          fullName: app.userName || "Applicant",
          email: app.userEmail || "",
          skills: [],
          experience: [],
          education: [],
          bio: "This applicant has not completed their Professional Resume & Portfolio yet.",
        });
      }
    } catch (err: any) {
      console.error("Error fetching applicant profile details from Firestore:", err);
      setCandidateProfileError("Unable to retrieve candidate credentials due to Firestore permissions or network error.");
    } finally {
      setLoadingCandidateProfile(false);
    }
  };

  useEffect(() => {
    if (user && profile?.role === "employer") {
      fetchEmployerJobs();
      fetchEmployerApplications();
    }
  }, [user, profile?.role, profile?.fullName, profile?.companyName]);

  // Tab validation based on user role
  useEffect(() => {
    if (!profile) return;
    const isEmp = profile.role === "employer";
    if (isEmp && activeTab === "applied") {
      setActiveTab("overview");
    } else if (!isEmp && (activeTab === "manage" || activeTab === "create-job" || activeTab === "applications")) {
      setActiveTab("overview");
    }
  }, [profile?.role, activeTab]);

  // Sync profile data to editForm
  useEffect(() => {
    if (profile) {
      setEditForm({
        fullName: profile.fullName || "",
        phone: profile.phone || "",
        location: profile.location || "",
        bio: profile.bio || "",
        linkedin: profile.linkedin || "",
        github: profile.github || "",
        skills: profile.skills || [],
        education: profile.education || [],
        experience: profile.experience || [],
        certificates: profile.certificates || [],
        photoUrl: profile.photoUrl || "",
        resume: profile.resume || null,
        companyName: profile.companyName || profile.fullName || "",
        website: profile.website || "",
      });
    }
  }, [profile]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // Convert uploaded image to small Base64 string for direct storage in Firestore
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1.5 * 1024 * 1024) {
        alert("Image size should be less than 1.5MB for optimized loading.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm((prev: any) => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Simulated uploader metadata structure
  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditForm((prev: any) => ({
        ...prev,
        resume: {
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + " MB",
          uploadedAt: new Date().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })
        }
      }));
    }
  };

  // Skill Tags Adding
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillInput.trim() && !editForm.skills.includes(skillInput.trim())) {
      setEditForm((prev: any) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setEditForm((prev: any) => ({
      ...prev,
      skills: prev.skills.filter((sk: string) => sk !== skillToRemove)
    }));
  };

  // Lists manipulation handlers
  const addEducationItem = () => {
    if (newEdu.school.trim() && newEdu.degree.trim() && newEdu.year.trim()) {
      setEditForm((prev: any) => ({
        ...prev,
        education: [...prev.education, { ...newEdu }]
      }));
      setNewEdu({ school: "", degree: "", year: "" });
    }
  };

  const removeEducationItem = (index: number) => {
    setEditForm((prev: any) => ({
      ...prev,
      education: prev.education.filter((_: any, i: number) => i !== index)
    }));
  };

  const addExperienceItem = () => {
    if (newExp.company.trim() && newExp.role.trim() && newExp.duration.trim()) {
      setEditForm((prev: any) => ({
        ...prev,
        experience: [...prev.experience, { ...newExp }]
      }));
      setNewExp({ company: "", role: "", duration: "" });
    }
  };

  const removeExperienceItem = (index: number) => {
    setEditForm((prev: any) => ({
      ...prev,
      experience: prev.experience.filter((_: any, i: number) => i !== index)
    }));
  };

  const addCertificateItem = () => {
    if (newCert.title.trim() && newCert.issuer.trim() && newCert.year.trim()) {
      setEditForm((prev: any) => ({
        ...prev,
        certificates: [...prev.certificates, { ...newCert }]
      }));
      setNewCert({ title: "", issuer: "", year: "" });
    }
  };

  const removeCertificateItem = (index: number) => {
    setEditForm((prev: any) => ({
      ...prev,
      certificates: prev.certificates.filter((_: any, i: number) => i !== index)
    }));
  };

  // Save full profile form into Firestore DB
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setSuccessMessage("");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        fullName: editForm.fullName,
        phone: editForm.phone || "",
        location: editForm.location || "",
        bio: editForm.bio || "",
        linkedin: editForm.linkedin || "",
        github: editForm.github || "",
        skills: editForm.skills || [],
        education: editForm.education || [],
        experience: editForm.experience || [],
        certificates: editForm.certificates || [],
        photoUrl: editForm.photoUrl || "",
        resume: editForm.resume || null,
      });

      await refreshProfile();
      setSuccessMessage("Your profile has been updated and fully synced successfully!");
      // Switch back to overview view after a short delay
      setTimeout(() => {
        setSuccessMessage("");
        setActiveTab("overview");
      }, 1500);
    } catch (err: any) {
      console.error("Error saving profile details:", err);
      alert("Error saving profile parameters: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Change user roles (Candidate <-> Employer) in auth settings
  const handleRoleToggle = async (newRole: "candidate" | "employer") => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        role: newRole
      });
      await refreshProfile();
      alert(`Account role switched to: ${newRole === "candidate" ? "Candidate (Job Seeker)" : "Employer (Job Poster)"}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Profile strength indicator helper
  const calculateProfileStrength = () => {
    let score = 0;
    if (editForm.fullName) score += 15;
    if (editForm.bio) score += 15;
    if (editForm.phone) score += 10;
    if (editForm.location) score += 10;
    if (editForm.photoUrl) score += 15;
    if (editForm.skills.length > 0) score += 15;
    if (editForm.resume) score += 20;
    return score;
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-accent" size={40} />
      </div>
    );
  }

  // Fallbacks
  const profileStrength = calculateProfileStrength();

  return (
    <div className="min-h-screen bg-background text-[#F2F5F2] pt-28 pb-20">
      <div className="container mx-auto px-4 md:px-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sidebar / Left Control Panel */}
          <aside className="w-full lg:w-80 shrink-0 space-y-4">
            
            {/* Elegant glassmorphism user quick info card */}
            <div className="p-6 bg-[#1E2E1D]/60 backdrop-blur-3xl rounded-[2rem] border border-white/10 shadow-xl space-y-6 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform" />
              
              <div className="relative inline-block">
                <Avatar className="w-24 h-24 mx-auto border-4 border-accent/25 ring-2 ring-accent/10">
                  {profile?.photoUrl ? (
                    <AvatarImage src={profile.photoUrl} className="object-cover" />
                  ) : (
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} />
                  )}
                  <AvatarFallback className="bg-secondary text-accent font-black text-xl">
                    {profile?.fullName?.charAt(0) || user.email?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-0 right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-background active-indicator shrink-0" />
                {profile?.verificationStatus === "Verified" && (
                  <div className="absolute top-0 right-1 w-6 h-6 bg-[#E5A854] text-black rounded-full border-2 border-[#1E2E1D] flex items-center justify-center font-black text-[10px] shadow-lg select-none" title="Verified Accessibility Candidate">
                    ✓
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <h2 className="font-black text-xl text-white tracking-tight">{profile?.fullName || "Aspirant"}</h2>
                <p className="text-[#A9B8AA] text-xs font-bold font-mono tracking-widest uppercase">
                  {profile?.role === "employer" ? "🏢 Employer (Poster)" : "💼 Candidate (Seeker)"}
                </p>
                <p className="text-muted-foreground text-xs font-medium truncate px-4">{user.email}</p>
                
                {profile?.verificationStatus && (
                  <div className={`mt-3 mx-2 p-3 rounded-2xl border text-center transition-all ${
                    profile.verificationStatus === "Verified"
                      ? "bg-amber-400/10 border-[#E5A854]/30 text-amber-400"
                      : profile.verificationStatus === "Rejected"
                      ? "bg-red-500/10 border-red-500/20 text-red-400"
                      : "bg-white/5 border-white/5 text-[#D1DCD2]"
                  }`}>
                    <p className="text-[9px] font-black uppercase tracking-wider leading-normal">
                      {profile.verificationStatus === "Verified" ? "✔ Verified Candidate" : 
                       profile.verificationStatus === "Rejected" ? "✕ Request Rejected" : 
                       "⧗ Pending Verification"}
                    </p>
                    <p className="text-[10px] font-bold mt-1 opacity-90 max-w-full truncate">
                      {profile.disabilityType} • {profile.disabilityPercentage}%
                    </p>
                  </div>
                )}
              </div>

              <Button 
                onClick={() => setActiveTab("profile")}
                variant="outline" 
                className="w-full rounded-xl border-accent/30 text-accent hover:bg-accent hover:text-secondary font-bold text-xs uppercase tracking-wider transition-all shadow-md h-11"
              >
                {profile?.role === "employer" ? "Edit Company Profile" : "Edit Complete Profile"}
              </Button>
            </div>

            {/* Cleaner Sidebar Navigation Panel */}
            <nav className="p-3 bg-[#1E2E1D]/40 backdrop-blur-2xl rounded-[2rem] border border-white/5 space-y-1 shadow-sm">
              {(profile?.role === "employer" 
                ? [
                    { id: "overview", name: "Overview Dashboard", icon: <LineChart size={18} /> },
                    { id: "manage", name: "Manage Jobs", icon: <Briefcase size={18} />, badge: employerJobs.length > 0 ? employerJobs.length.toString() : undefined },
                    { id: "create-job", name: "Create Job Posting", icon: <Plus size={18} /> },
                    { id: "applications", name: "Candidate Applications", icon: <Users size={18} />, badge: employerApplications.length > 0 ? employerApplications.length.toString() : undefined },
                    { id: "profile", name: "Company Profile", icon: <FileText size={18} /> },
                    { id: "settings", name: "Settings & Access", icon: <Settings size={18} /> },
                  ]
                : [
                    { id: "overview", name: "Overview Dashboard", icon: <LineChart size={18} /> },
                    { id: "applied", name: "Applied Jobs", icon: <CheckCircle size={18} />, badge: applications.length > 0 ? applications.length.toString() : undefined },
                    { id: "profile", name: "Resume & Portfolio", icon: <FileText size={18} /> },
                    { id: "settings", name: "Settings & Access", icon: <Settings size={18} /> },
                  ]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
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
                <LogOut size={18} /> Log Out Account
              </button>
            </nav>
          </aside>

          {/* Main Area View Panels */}
          <main className="flex-1 w-full space-y-8 bg-[#1E2E1D]/20 backdrop-blur-md p-6 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[70vh]">
            
            <AnimatePresence mode="wait">
              
              {/* === RECRUITER OVERVIEW TAB (Employer) === */}
              {activeTab === "overview" && profile?.role === "employer" && (
                <motion.div
                  key="employer-overview"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-8 text-left"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-2">
                        Recruitment Dashboard <Sparkles size={24} className="text-accent animate-pulse" />
                      </h1>
                      <p className="text-[#A9B8AA] text-sm mt-1">Hello, {profile?.fullName || "Recruiter"}. Manage your hiring campaigns and developer search funnel.</p>
                    </div>
                  </div>

                  {/* Statistics widgets box */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: "Active Listings", value: employerJobs.length.toString().padStart(2, "0"), icon: <Briefcase size={22} />, color: "border-blue-500/20 text-blue-400 bg-blue-500/5" },
                      { label: "Total Applicants", value: employerApplications.length.toString().padStart(2, "0"), icon: <Users size={22} />, color: "border-orange-500/20 text-orange-400 bg-orange-500/5" },
                      { label: "Shortlisted", value: employerApplications.filter(a => a.status === "shortlisted").length.toString().padStart(2, "0"), icon: <CheckCircle size={22} />, color: "border-green-500/20 text-green-400 bg-green-500/5" },
                      { label: "Hiring Analytics Index", value: "85%", icon: <TrendingUp size={22} />, color: "border-yellow-500/20 text-accent bg-accent/5" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`border rounded-2xl p-5 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:-translate-y-1 transition-all ${stat.color}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-3xl font-black font-mono text-white group-hover:scale-105 transition-transform">{stat.value}</span>
                          <div className="opacity-80">{stat.icon}</div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-[#A9B8AA] truncate leading-tight">{stat.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Activity Mini Grid */}
                  <div className="grid md:grid-cols-2 gap-6">
                    
                    {/* Recent Candidate Applications feed */}
                    <div className="bg-[#1E2E1D]/30 border border-white/5 rounded-2xl p-6 space-y-4 text-left">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent">Recent Candidate Applications</h3>
                        <button onClick={() => setActiveTab("applications")} className="text-xs text-muted-foreground hover:text-accent font-bold transition-colors">See all</button>
                      </div>
                      <div className="space-y-3">
                        {employerApplications.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-xs italic text-muted-foreground">No recent job applications submitted.</p>
                          </div>
                        ) : (
                          employerApplications.slice(0, 3).map((app) => (
                            <div 
                              key={app.id} 
                              className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl hover:border-accent/30 hover:bg-white/10 cursor-pointer transition-all group/recent"
                              onClick={() => handleOpenCandidateProfile(app)}
                              title="Click to view candidate profile scorecard"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-xs text-white truncate group-hover/recent:text-accent transition-all">{app.userName}</p>
                                <p className="text-[10px] text-[#A9B8AA] truncate">{app.jobTitle}</p>
                              </div>
                              <Badge className="bg-accent/10 text-accent border border-accent/20 text-[9px] font-black uppercase rounded-md px-1.5 py-0.5">{app.status}</Badge>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick active listings feed */}
                    <div className="bg-[#1E2E1D]/30 border border-white/5 rounded-2xl p-6 space-y-4 text-left flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent border-b border-white/5 pb-3">Active Listings</h3>
                        {employerJobs.length === 0 ? (
                          <div className="border border-dashed border-white/10 rounded-xl p-5 text-center space-y-2">
                            <p className="text-xs text-[#A9B8AA]">No job positions posted yet!</p>
                            <Button onClick={() => setActiveTab("create-job")} variant="link" className="text-xs text-accent text-center h-auto p-0 hover:underline">Draft Job Listing now</Button>
                          </div>
                        ) : (
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {employerJobs.slice(0, 3).map((job) => (
                              <div key={job.id} className="p-3 bg-white/5 border border-white/5 rounded-xl hover:border-accent/15 transition-all flex justify-between items-center">
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-white truncate">{job.title}</p>
                                  <p className="text-[10px] text-[#A9B8AA] truncate">{job.location} &bull; {job.type}</p>
                                </div>
                                <span className="text-[10px] text-accent/80 font-mono font-bold">{job.salary}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="pt-4 flex justify-between items-center border-t border-white/5 text-[10px] text-[#A9B8AA]">
                        <span>Hiring Analytics score: </span>
                        <strong className="text-white">Active Feed</strong>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

              {/* === MANAGE JOBS TAB (Employer) === */}
              {activeTab === "manage" && profile?.role === "employer" && (
                <motion.div
                  key="manage-jobs"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h1 className="text-3xl font-black text-white tracking-tight">Active Job Postings</h1>
                      <p className="text-[#A9B8AA] text-xs">Verify, edit, or deactivate your published opportunities.</p>
                    </div>
                    <Button 
                      onClick={() => setActiveTab("create-job")}
                      className="bg-accent text-[#1E2E1D] hover:bg-white font-black text-xs uppercase tracking-wider rounded-xl py-2 px-4 shadow-lg transition-transform"
                    >
                      Create Job Posting
                    </Button>
                  </div>

                  <div className="bg-[#1E2E1D]/40 border border-white/5 rounded-[2rem] overflow-hidden shadow-xl">
                    {loadingEmployerJobs ? (
                      <div className="p-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : employerJobs.length === 0 ? (
                      <div className="p-16 text-center space-y-4">
                        <Briefcase size={36} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic">You haven't posted any jobs yet.</p>
                        <Button 
                          onClick={() => setActiveTab("create-job")}
                          className="rounded-xl font-bold bg-accent text-[#1E2E1D] hover:bg-white tracking-wider text-xs uppercase px-6"
                        >
                          Publish First Role
                        </Button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto text-left">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-white/10 bg-[#1E2E1D]/90">
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Job Title & Location</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Term & Experience</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Salary Range</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium text-sm">
                            {employerJobs.map((job) => (
                              <tr key={job.id} className="hover:bg-white/5 transition-all group">
                                <td className="px-6 py-5">
                                  <div>
                                    <p className="font-bold text-white group-hover:text-accent transition-colors leading-tight">{job.title}</p>
                                    <p className="text-xs text-muted-foreground italic leading-none mt-1">{job.location} &bull; {job.category}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-5">
                                  <div className="flex flex-wrap gap-1.5">
                                    <Badge variant="outline" className="text-[10px] uppercase font-bold border-white/10 text-muted-foreground">{job.type}</Badge>
                                    <Badge variant="outline" className="text-[10px] uppercase font-bold border-accent/25 text-accent">{job.experience}</Badge>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-xs font-mono font-bold text-white">
                                  {job.salary}
                                </td>
                                <td className="px-6 py-5 text-right">
                                  <Button 
                                    onClick={() => handleDeleteJob(job.id)}
                                    variant="ghost" 
                                    size="sm" 
                                    className="font-black text-xs text-red-400 hover:text-red-300 hover:bg-transparent tracking-wide uppercase flex items-center gap-1.5 ml-auto cursor-pointer"
                                  >
                                    <Trash2 size={14} /> Remove Listing
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* === CREATE JOB POSTING TAB (Employer) === */}
              {activeTab === "create-job" && profile?.role === "employer" && (
                <motion.div
                  key="create-job"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div className="text-left">
                    <h1 className="text-3xl font-black text-white tracking-tight">Create Job Posting</h1>
                    <p className="text-[#A9B8AA] text-xs">Fill the details to look for talented, matched engineering & product candidates.</p>
                  </div>

                  {successMessage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-center font-bold text-sm"
                    >
                      ✓ {successMessage}
                    </motion.div>
                  )}

                  {errorMessage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-rose-500/10 border-2 border-rose-500/30 text-rose-300 p-4 rounded-xl text-center font-bold text-sm"
                    >
                      ⚠ {errorMessage}
                    </motion.div>
                  )}

                  <div className="max-w-4xl mx-auto">
                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (isSaving) return;
                        if (!user) {
                          setErrorMessage("You must be logged in to post a job.");
                          return;
                        }
                        if (profile?.role !== "employer") {
                          setErrorMessage("Unauthorized. Only employer profiles are allowed to publish jobs.");
                          return;
                        }

                        // Required Field Validations
                        const reqTitle = jobForm.title?.trim();
                        const reqLoc = jobForm.location?.trim();
                        const reqSalary = jobForm.salary?.trim();
                        const reqDesc = jobForm.description?.trim();

                        if (!reqTitle || !reqLoc || !reqSalary || !reqDesc) {
                          setErrorMessage("Please fill in all required fields marked with an asterisk (*).");
                          return;
                        }

                        setIsSaving(true);
                        setSuccessMessage("");
                        setErrorMessage("");

                        try {
                          await addDoc(collection(db, "jobs"), {
                            title: reqTitle,
                            location: reqLoc,
                            type: jobForm.type || "Full-time",
                            experience: jobForm.experience || "Mid-level",
                            salary: reqSalary,
                            category: jobForm.category || "Software Development",
                            description: reqDesc,
                            skills: employerSkills,
                            company: profile?.companyName || profile?.fullName || "Your Company",
                            logo: profile?.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.fullName || "Company"}`,
                            employerId: user.uid,
                            postedAt: "Just now",
                            isHot: true,
                            createdAt: serverTimestamp()
                          });
                          
                          setSuccessMessage("Your Job Opportunity has been published successfully!");
                          await fetchEmployerJobs();
                          
                          // Switch to manage tab after clear success
                          setTimeout(() => {
                            setSuccessMessage("");
                            setErrorMessage("");
                            setActiveTab("manage");
                            // Reset form fields
                            setJobForm({
                              title: "",
                              location: "",
                              type: "Full-time",
                              experience: "Mid-level",
                              salary: "",
                              category: "Software Development",
                              description: "",
                            });
                            setEmployerSkills([]);
                          }, 1500);
                        } catch (err: any) {
                          console.error("Error saving job Details:", err);
                          setErrorMessage(err.message || "An error occurred while saving the job opportunity.");
                          handleFirestoreError(err, OperationType.CREATE, "jobs");
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      className="space-y-8 bg-[#1E2E1D]/40 border border-white/5 p-6 md:p-8 rounded-3xl text-left"
                    >
                      {/* Job specifics */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-1.5 md:col-span-2">
                          <span className="text-xs font-bold text-[#A9B8AA]">Job Role Title *</span>
                          <input
                            type="text"
                            value={jobForm.title}
                            onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                            required
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all"
                            placeholder="e.g. Senior Frontend Developer"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-[#A9B8AA]">Job Location *</span>
                          <input
                            type="text"
                            value={jobForm.location}
                            onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                            required
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all"
                            placeholder="e.g. Gurugram, India or Remote"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-[#A9B8AA]">Salary Package Target *</span>
                          <input
                            type="text"
                            value={jobForm.salary}
                            onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                            required
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all"
                            placeholder="e.g. ₹15 LPA - ₹25 LPA"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-[#A9B8AA]">Employment Model</span>
                          <select
                            value={jobForm.type || "Full-time"}
                            onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-xs text-white focus:outline-accent font-bold uppercase tracking-wider cursor-pointer hover:border-white/20 transition-all outline-none"
                          >
                            {["Full-time", "Part-time", "Remote", "Contract", "Internship"].map(type => (
                              <option key={type} value={type} className="bg-[#1E2E1D] text-white font-bold">{type}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-[#A9B8AA]">Target Experience Level</span>
                          <select
                            value={jobForm.experience || "Mid-level"}
                            onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-xs text-white focus:outline-accent font-bold uppercase tracking-wider cursor-pointer hover:border-white/20 transition-all outline-none"
                          >
                            {["Fresher", "Junior", "Mid-level", "Senior", "Lead"].map(level => (
                              <option key={level} value={level} className="bg-[#1E2E1D] text-white font-bold">{level}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                          <span className="text-xs font-bold text-[#A9B8AA]">Job Stream Category</span>
                          <select
                            value={jobForm.category || "Software Development"}
                            onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-xs text-white focus:outline-accent font-bold uppercase tracking-wider cursor-pointer hover:border-white/20 transition-all outline-none"
                          >
                            {["Software Development", "UI/UX Design", "Data Science", "Artificial Intelligence", "Marketing", "DevOps", "Cybersecurity"].map(catName => (
                              <option key={catName} value={catName} className="bg-[#1E2E1D] text-white font-bold">{catName}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5 md:col-span-2">
                          <span className="text-xs font-bold text-[#A9B8AA]">Job Pitch & Description *</span>
                          <textarea
                            rows={5}
                            value={jobForm.description}
                            onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                            required
                            className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-accent font-medium leading-relaxed resize-none hover:border-white/20 transition-all"
                            placeholder="Detail tasks, expectations, parameters, and key technical capabilities needed..."
                          />
                        </div>
                      </div>

                      {/* Interactive skills list for job */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">Key Technologies required</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Type tag (e.g. React) and press enter"
                            value={employerSkillInput}
                            onChange={(e) => setEmployerSkillInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (employerSkillInput.trim()) {
                                  if (!employerSkills.includes(employerSkillInput.trim())) {
                                    setEmployerSkills([...employerSkills, employerSkillInput.trim()]);
                                  }
                                  setEmployerSkillInput("");
                                }
                              }
                            }}
                            className="flex-1 bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium"
                          />
                          <Button 
                            type="button" 
                            onClick={(e) => {
                              e.preventDefault();
                              if (employerSkillInput.trim() && !employerSkills.includes(employerSkillInput.trim())) {
                                setEmployerSkills([...employerSkills, employerSkillInput.trim()]);
                                setEmployerSkillInput("");
                              }
                            }}
                            className="bg-[#1E2E1D] hover:bg-accent border border-white/10 hover:border-accent hover:text-secondary rounded-xl h-11 px-5 transition-colors text-white"
                          >
                            Add Tag
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {employerSkills.map((skill: string) => (
                            <Badge 
                              key={skill} 
                              className="bg-accent/10 border border-accent/25 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-accent rounded-lg text-xs font-bold uppercase tracking-wide py-1 px-2.5 flex items-center gap-1.5 transition-all outline-none scale-100 active:scale-95"
                            >
                              <span>{skill}</span>
                              <button 
                                type="button" 
                                onClick={() => setEmployerSkills(employerSkills.filter(sk => sk !== skill))}
                                className="font-extrabold focus:outline-none hover:text-red-500 shrink-0 select-none cursor-pointer"
                              >
                                &times;
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="pt-6 border-t border-white/5 flex items-center justify-end gap-4">
                        <Button 
                          type="button" 
                          onClick={() => setActiveTab("manage")}
                          variant="ghost" 
                          className="font-bold text-xs uppercase tracking-wider h-11 rounded-xl text-muted-foreground hover:text-white"
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={isSaving}
                          className="font-black text-xs uppercase tracking-widest bg-accent hover:bg-white text-secondary rounded-xl h-11 px-8 shadow-xl hover:scale-[1.03] active:scale-95 transition-all"
                        >
                          {isSaving ? <Loader2 className="animate-spin" size={16} /> : "Publish Job Opportunity"}
                        </Button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}

              {/* === CANDIDATE APPLICATIONS TAB (Employer) === */}
              {activeTab === "applications" && profile?.role === "employer" && (
                <motion.div
                  key="applications"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6 text-left"
                >
                  <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Candidate Applications</h1>
                    <p className="text-[#A9B8AA] text-xs">Review resumes, portfolio links, and screen candidate eligibility to update status states.</p>
                  </div>

                  <div className="bg-[#1E2E1D]/40 border border-white/5 rounded-[2rem] overflow-hidden shadow-xl">
                    {loadingEmployerApplications ? (
                      <div className="p-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : employerApplications.length === 0 ? (
                      <div className="p-16 text-center space-y-4">
                        <Users size={36} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic">No applicant entries found under your active postings yet.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto text-left">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-white/10 bg-[#1E2E1D]/90">
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Candidate Info</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Applied Role</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Applied Date</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Status Flow</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium text-sm">
                            {employerApplications.map((app) => (
                              <tr key={app.id} className="hover:bg-white/5 transition-all group">
                                <td 
                                  className="px-6 py-5 cursor-pointer group/item"
                                  onClick={() => handleOpenCandidateProfile(app)}
                                  title="Click to view candidate profile scorecard"
                                >
                                  <div>
                                    <p className="font-bold text-white leading-tight group-hover/item:text-accent group-hover/item:underline transition-all">
                                      {app.userName}
                                    </p>
                                    <p className="text-xs text-muted-foreground leading-none mt-1 group-hover/item:text-white/70 transition-all">
                                      {app.userEmail}
                                    </p>
                                  </div>
                                </td>
                                <td className="px-6 py-5">
                                  <p className="font-bold text-accent/90">{app.jobTitle}</p>
                                </td>
                                <td className="px-6 py-5 text-xs font-mono font-bold text-[#A9B8AA]">
                                  {app.appliedAt?.toDate ? app.appliedAt.toDate().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' }) : "Just now"}
                                </td>
                                <td className="px-6 py-5">
                                  <select
                                    value={app.status}
                                    onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value)}
                                    className="bg-secondary/80 border border-white/10 rounded-xl text-xs font-bold uppercase text-accent px-3 py-2 outline-none cursor-pointer hover:border-accent/30 tracking-wider font-bold"
                                  >
                                    {["pending", "under-review", "shortlisted", "selected", "rejected"].map(statusVal => (
                                      <option key={statusVal} value={statusVal} className="bg-[#1E2E1D] text-white font-bold">
                                        {statusVal.replace("-", " ")}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* === OVERVIEW TAB === */}
              {activeTab === "overview" && profile?.role !== "employer" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-8"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-2">
                        Welcome Back, {profile?.fullName?.split(" ")[0] || "Aspirant"} <Sparkles size={24} className="text-accent animate-pulse" />
                      </h1>
                      <p className="text-[#A9B8AA] text-sm mt-1">Here is the latest status of your active job application funnel.</p>
                    </div>
                  </div>

                  {/* Disability/Accessibility Verification Banner */}
                  {profile?.verificationStatus && (
                    <div className={`p-6 rounded-[2rem] border backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all ${
                      profile.verificationStatus === "Verified"
                        ? "bg-amber-400/5 border-[#E5A854]/30 text-[#E5A854]"
                        : profile.verificationStatus === "Rejected"
                        ? "bg-red-500/5 border-red-500/20 text-red-400"
                        : "bg-white/5 border-white/10 text-slate-300"
                    }`}>
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            profile.verificationStatus === "Verified"
                              ? "bg-amber-400/25 text-[#E5A854] border border-[#E5A854]/40"
                              : profile.verificationStatus === "Rejected"
                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                              : "bg-white/10 text-[#D1DCD2] border border-white/10"
                          }`}>
                            {profile.verificationStatus}
                          </span>
                        </div>
                        <h4 className="text-lg font-black text-white tracking-tight">
                          {profile.verificationStatus === "Verified" ? "✔ Verified Accessibility Candidate" : 
                           profile.verificationStatus === "Rejected" ? "✕ Verification Failed Review" : 
                           "⧗ Privilege Verification Pending"}
                        </h4>
                        <p className="text-xs text-[#A9B8AA]">
                          Category: <strong className="text-white">{profile.disabilityType}</strong> • Audited Disability Percentage: <strong className="text-white">{profile.disabilityPercentage}%</strong>
                        </p>
                      </div>
                      
                      <Button
                        onClick={() => navigate("/inclusive-jobs")}
                        variant="outline"
                        className="border-white/10 hover:border-amber-400 text-[#D1DCD2] hover:text-white rounded-xl text-xs h-11 uppercase font-black shrink-0"
                      >
                        Verification Details
                      </Button>
                    </div>
                  )}

                  {/* Profile Strength Indicator Banner Info */}
                  <div className="bg-gradient-to-r from-accent/10 to-[#1E2E1D] border border-accent/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
                    <div className="space-y-2 text-center md:text-left flex-1">
                      <h3 className="text-md font-extrabold text-[#F2F5F2] uppercase tracking-wide flex items-center justify-center md:justify-start gap-1">
                        Profile Health Checkup ({profileStrength}%)
                      </h3>
                      <p className="text-xs text-[#A9B8AA] leading-relaxed max-w-xl">
                        A highly detailed profile receives **8x more search visibility** with startups! Add work experiences, certificates, skills, and upload a sleek PDF resume.
                      </p>
                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mt-2">
                        <div className="bg-accent h-full rounded-full transition-all duration-1000" style={{ width: `${profileStrength}%` }} />
                      </div>
                    </div>
                    {profileStrength < 100 ? (
                      <Button 
                        onClick={() => setActiveTab("profile")}
                        className="bg-accent text-secondary hover:bg-white font-black text-xs uppercase tracking-wider rounded-xl py-3 px-6 shadow-lg hover:scale-105 transition-transform"
                      >
                        Strengthen Portfolio
                      </Button>
                    ) : (
                      <div className="bg-green-500/20 text-green-400 border border-green-500/30 px-4 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 leading-none">
                        <Check size={14} strokeWidth={3} /> Verified Core Bio
                      </div>
                    )}
                  </div>

                  {/* Statistics widgets box */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: "Jobs Applied", value: applications.length.toString().padStart(2, "0"), icon: <Briefcase size={22} />, color: "border-blue-500/20 text-blue-400 bg-blue-500/5" },
                      { label: "Interviews Booked", value: "00", icon: <Users size={22} />, color: "border-orange-500/20 text-orange-400 bg-orange-500/5" },
                      { label: "Hot Profile Views", value: "48", icon: <TrendingUp size={22} />, color: "border-green-500/20 text-green-400 bg-green-500/5" },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`border rounded-2xl p-5 shadow-sm flex flex-col justify-between h-36 relative overflow-hidden group hover:-translate-y-1 transition-all ${stat.color}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-3xl font-black font-mono text-white group-hover:scale-105 transition-transform">{stat.value}</span>
                          <div className="opacity-80">{stat.icon}</div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-[#A9B8AA] truncate leading-tight">{stat.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Recent Activity Mini Grid */}
                  <div className="grid md:grid-cols-2 gap-6">
                    
                    {/* Recent Applications Short list */}
                    <div className="bg-[#1E2E1D]/30 border border-white/5 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent">Recent Applications</h3>
                        <button onClick={() => setActiveTab("applied")} className="text-xs text-muted-foreground hover:text-accent font-bold transition-colors">See all</button>
                      </div>
                      <div className="space-y-3">
                        {applications.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-xs italic text-muted-foreground">No recent applications submitted.</p>
                          </div>
                        ) : (
                          applications.slice(0, 3).map((app) => (
                            <div key={app.id} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl hover:border-accent/15 transition-all">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                                  <img src={app.job.logo} alt={app.job.company} className="object-contain max-h-full max-w-full" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-white truncate">{app.job.title}</p>
                                  <p className="text-[10px] text-[#A9B8AA] truncate">{app.job.company}</p>
                                </div>
                              </div>
                              <Badge className="bg-accent/10 text-accent border border-accent/20 text-[9px] font-black uppercase rounded-md px-1.5 py-0.5">{app.status}</Badge>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Quick bio overview Card */}
                    <div className="bg-[#1E2E1D]/30 border border-white/5 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent border-b border-white/5 pb-3">Your Tech Resume</h3>
                        {editForm.resume ? (
                          <div className="p-4 bg-[#1E2E1D]/80 border border-emerald-500/20 rounded-xl space-y-3">
                            <p className="font-bold text-xs truncate flex items-center gap-2 text-white">
                              <FileText size={16} className="text-accent" /> {editForm.resume.name}
                            </p>
                            <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                              <span>Size: {editForm.resume.size}</span>
                              <span>Uploaded: {editForm.resume.uploadedAt}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="border border-dashed border-white/10 rounded-xl p-5 text-center space-y-2">
                            <p className="text-xs text-[#A9B8AA]">No resume uploaded yet!</p>
                            <Button onClick={() => setActiveTab("profile")} variant="link" className="text-xs text-accent text-center h-auto p-0 hover:underline">Upload Resume now</Button>
                          </div>
                        )}
                      </div>
                      <div className="pt-2">
                        <p className="text-[10px] text-[#A9B8AA] leading-relaxed italic border-t border-white/5 pt-3">
                          {editForm.bio ? `"${editForm.bio.slice(0, 110)}..."` : '"Set up your bio/about introduction to pitch yourself professionally!"'}
                        </p>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

              {/* === APPLIED JOBS TAB === */}
              {activeTab === "applied" && (
                <motion.div
                  key="applied"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6"
                >
                  <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Active Applications</h1>
                    <p className="text-[#A9B8AA] text-xs">Verify interview timeline requests and evaluation statuses.</p>
                  </div>

                  <div className="bg-[#1E2E1D]/40 border border-white/5 rounded-[2rem] overflow-hidden shadow-xl">
                    {loadingApplications ? (
                      <div className="p-20 flex justify-center">
                        <Loader2 className="animate-spin text-accent" />
                      </div>
                    ) : applications.length === 0 ? (
                      <div className="p-16 text-center space-y-4">
                        <Briefcase size={36} className="text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground font-bold italic">You haven't submitted any job applications yet.</p>
                        <Link to="/jobs">
                          <Button className="rounded-xl font-bold bg-accent text-secondary hover:bg-white tracking-wider text-xs uppercase px-6">Explore Open Roles</Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-white/10 bg-[#1E2E1D]/90">
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Role & Company</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Applied Date</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic">Status</th>
                              <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-[#A9B8AA] italic text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {applications.map((app) => (
                              <tr key={app.id} className="hover:bg-white/5 transition-all group">
                                <td className="px-6 py-5">
                                  <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-white border border-white/10 rounded-xl p-1.5 flex items-center justify-center shrink-0 shadow-lg">
                                      <img src={app.job.logo} alt={app.job.company} className="w-full h-full object-contain" />
                                    </div>
                                    <div>
                                      <p className="font-bold text-sm text-white group-hover:text-accent transition-colors leading-tight">{app.job.title}</p>
                                      <p className="text-xs text-muted-foreground italic leading-none mt-1">{app.job.company}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-xs font-mono font-bold text-[#A9B8AA]">
                                  {app.appliedAt?.toDate().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
                                </td>
                                <td className="px-6 py-5">
                                  <Badge className={`bg-accent/15 text-accent border border-accent/30 rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-wider`}>
                                    {app.status}
                                  </Badge>
                                </td>
                                <td className="px-6 py-5 text-right">
                                  <Link to={`/jobs/${app.job.id}`}>
                                    <Button variant="ghost" size="sm" className="font-black text-xs hover:text-accent hover:bg-transparent text-muted-foreground tracking-wide uppercase">
                                      View Details
                                    </Button>
                                  </Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* === RECRUITER COMPANY PROFILE TAB === */}
              {activeTab === "profile" && profile?.role === "employer" && (
                <motion.div
                  key="company-profile"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-10 text-left"
                >
                  <div className="text-left">
                    <h1 className="text-3xl font-black text-white tracking-tight">Company Profile Setup</h1>
                    <p className="text-[#A9B8AA] text-xs">Establish company identity, descriptions, vectors and active links.</p>
                  </div>

                  {successMessage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-center font-bold text-sm"
                    >
                      ✓ {successMessage}
                    </motion.div>
                  )}

                  <div className="max-w-4xl mx-auto">
                    <form 
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!user) return;
                        setIsSaving(true);
                        setSuccessMessage("");
                        try {
                          await updateDoc(doc(db, "users", user.uid), {
                            fullName: editForm.fullName,
                            companyName: editForm.companyName || editForm.fullName,
                            phone: editForm.phone || "",
                            location: editForm.location || "",
                            bio: editForm.bio || "",
                            linkedin: editForm.linkedin || "",
                            website: editForm.website || "",
                            photoUrl: editForm.photoUrl || "",
                          });

                          await refreshProfile();
                          setSuccessMessage("Your Company Profile has been updated and fully synced successfully!");
                          setTimeout(() => {
                            setSuccessMessage("");
                            setActiveTab("overview");
                          }, 1500);
                        } catch (err: any) {
                          console.error("Error saving profile details:", err);
                          alert("Error saving profile parameters: " + err.message);
                        } finally {
                          setIsSaving(false);
                        }
                      }}
                      className="space-y-8 bg-[#1E2E1D]/40 border border-white/5 p-6 md:p-8 rounded-3xl text-left"
                    >
                      {/* Logo selection segment */}
                      <div className="space-y-4">
                        <label className="text-xs uppercase font-black tracking-widest text-[#E5A854] block">Company Logo</label>
                        <div className="flex items-center gap-6 p-4 rounded-2xl border border-white/5 bg-[#1E2E1D]/80">
                          <Avatar className="w-16 h-16 border-2 border-[#E5A854] select-none ring-4 ring-[#E5A854]/10">
                            {editForm.photoUrl ? (
                              <AvatarImage src={editForm.photoUrl} className="object-cover" />
                            ) : (
                              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${editForm.fullName || "Company"}`} />
                            )}
                          </Avatar>
                          <div className="space-y-1.5 flex-1">
                            <p className="text-sm font-bold text-white leading-none">Custom Logo Setup</p>
                            <p className="text-[10px] text-muted-foreground">Accepts standard image vectors, PNGs or JPG brand logos.</p>
                            <input 
                              type="file" 
                              ref={fileInputRef}
                              onChange={handlePhotoUpload}
                              className="hidden" 
                              accept="image/*"
                            />
                            <Button 
                              type="button" 
                              onClick={() => fileInputRef.current?.click()}
                              variant="secondary" 
                              size="sm" 
                              className="text-[10px] h-8 rounded-lg font-bold uppercase tracking-wider text-accent border border-accent/20 hover:bg-accent/10 cursor-pointer"
                            >
                              Upload Logo
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Primary Contact details */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-[#E5A854] block">Brand Particulars</label>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Company Name</span>
                            <input
                              type="text"
                              value={editForm.fullName}
                              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value, companyName: e.target.value })}
                              required
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all font-bold"
                              placeholder="e.g. Acme Tech Labs"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Contact Number</span>
                            <input
                              type="tel"
                              value={editForm.phone}
                              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all font-bold"
                              placeholder="e.g. +91 98877 66554"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Primary Location</span>
                            <input
                              type="text"
                              value={editForm.location}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, location: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium hover:border-white/20 transition-all font-bold"
                              placeholder="e.g. Bengaluru, India"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Company Website URL</span>
                            <input
                              type="url"
                              value={editForm.website}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, website: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium text-xs hover:border-white/20 transition-all font-bold"
                              placeholder="e.g. https://acmelabs.com"
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <span className="text-xs font-bold text-[#A9B8AA]">LinkedIn Address URL</span>
                            <input
                              type="url"
                              value={editForm.linkedin}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, linkedin: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium text-xs hover:border-white/20 transition-all font-bold"
                              placeholder="e.g. https://linkedin.com/company/acme"
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <span className="text-xs font-bold text-[#A9B8AA]">Company Corporate Pitch & Description</span>
                            <textarea
                              rows={5}
                              value={editForm.bio}
                              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                              className="w-full bg-[#1E2E1D] hover:border-white/20 border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-accent font-medium leading-relaxed resize-none transition-all"
                              placeholder="Write a summary about your company, history, core tech fields, and corporate culture..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Submit actions */}
                      <div className="pt-6 border-t border-white/5 flex items-center justify-end gap-4 font-bold">
                        <Button 
                          type="button" 
                          onClick={() => setActiveTab("overview")}
                          variant="ghost" 
                          className="font-bold text-xs uppercase tracking-wider h-11 rounded-xl text-muted-foreground hover:text-white"
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={isSaving}
                          className="font-black text-xs uppercase tracking-widest bg-accent hover:bg-white text-secondary rounded-xl h-11 px-8 shadow-xl hover:scale-[1.03] active:scale-95 transition-all"
                        >
                          {isSaving ? <Loader2 className="animate-spin" size={16} /> : "Save Company Profile"}
                        </Button>
                      </div>

                    </form>
                  </div>
                </motion.div>
              )}

              {/* === PORTFOLIO / DETAILS TAB === */}
              {activeTab === "profile" && profile?.role !== "employer" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-10"
                >
                  <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Professional Resume & Portfolio</h1>
                    <p className="text-[#A9B8AA] text-xs">Set up comprehensive candidate info. High fidelity profile fields represent your capability scorecard.</p>
                  </div>

                  {successMessage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-300 p-4 rounded-xl text-center font-bold text-sm"
                    >
                      ✓ {successMessage}
                    </motion.div>
                  )}

                  <div className="max-w-4xl mx-auto">
                    
                    <form onSubmit={handleSaveProfile} className="space-y-8 bg-[#1E2E1D]/40 border border-white/5 p-6 md:p-8 rounded-3xl text-left">
                      
                      {/* Photo Upload segment */}
                      <div className="space-y-4">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">1. Profile Photo Upload</label>
                        <div className="flex items-center gap-6 p-4 rounded-2xl border border-white/5 bg-[#1E2E1D]/80">
                          <Avatar className="w-16 h-16 border-2 border-accent select-none ring-4 ring-accent/10">
                            {editForm.photoUrl ? (
                              <AvatarImage src={editForm.photoUrl} className="object-cover" />
                            ) : (
                              <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} />
                            )}
                          </Avatar>
                          <div className="space-y-1.5 flex-1">
                            <p className="text-xs font-bold text-white leading-none">Custom Avatar Upload</p>
                            <p className="text-[10px] text-muted-foreground">Accepts transparent pngs, jpgs, or gif matrices.</p>
                            <input 
                              type="file" 
                              ref={fileInputRef}
                              onChange={handlePhotoUpload}
                              className="hidden" 
                              accept="image/*"
                            />
                            <Button 
                              type="button" 
                              onClick={() => fileInputRef.current?.click()}
                              variant="secondary" 
                              size="sm" 
                              className="text-[10px] h-8 rounded-lg font-bold uppercase tracking-wider text-accent border border-accent/20 hover:bg-accent/10"
                            >
                              Browse Photos
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Primary Contact details */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">2. Contact Properties</label>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Full Name</span>
                            <input
                              type="text"
                              value={editForm.fullName}
                              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                              required
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium"
                              placeholder="e.g. Adnan Ahmad"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Phone Number</span>
                            <input
                              type="tel"
                              value={editForm.phone}
                              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium"
                              placeholder="e.g. +91 92837 46522"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">Primary Location</span>
                            <input
                              type="text"
                              value={editForm.location}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, location: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium"
                              placeholder="e.g. Bengaluru, KA"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold text-[#A9B8AA]">LinkedIn Address URL</span>
                            <input
                              type="url"
                              value={editForm.linkedin}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, linkedin: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium text-xs"
                              placeholder="e.g. https://linkedin.com/in/adnan"
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <span className="text-xs font-bold text-[#A9B8AA]">GitHub Address URL</span>
                            <input
                              type="url"
                              value={editForm.github}
                              onChange={(e) => setEditForm((prev: any) => ({ ...prev, github: e.target.value }))}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium text-xs"
                              placeholder="e.g. https://github.com/adnan"
                            />
                          </div>

                          <div className="space-y-1.5 md:col-span-2">
                            <span className="text-xs font-bold text-[#A9B8AA]">Pitch Bio / Introduction</span>
                            <textarea
                              rows={4}
                              value={editForm.bio}
                              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-accent font-medium leading-relaxed resize-none"
                              placeholder="Write a brief professional summary to display on your dashboard pitch."
                            ></textarea>
                          </div>
                        </div>
                      </div>

                      {/* Interactive skills adder */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">3. Technology Skills Tags</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Type tag (e.g. Tailwind, Docker) and add"
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (skillInput.trim()) {
                                  if (!editForm.skills.includes(skillInput.trim())) {
                                    setEditForm((prev: any) => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
                                  }
                                  setSkillInput("");
                                }
                              }
                            }}
                            className="flex-1 bg-[#1E2E1D] border border-white/10 rounded-xl h-11 px-4 text-sm text-white focus:outline-accent font-medium"
                          />
                          <Button 
                            type="button" 
                            onClick={(e) => handleAddSkill(e)}
                            className="bg-[#1E2E1D]/80 hover:bg-white text-white hover:text-secondary border border-white/10 rounded-xl h-11 px-5"
                          >
                            Add Tag
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {editForm.skills.map((skill: string) => (
                            <Badge 
                              key={skill} 
                              className="bg-accent/10 border border-accent/25 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-accent rounded-lg text-xs font-bold uppercase tracking-wide py-1 px-2.5 flex items-center gap-1.5 transition-all outline-none"
                            >
                              <span>{skill}</span>
                              <button 
                                type="button" 
                                onClick={() => handleRemoveSkill(skill)}
                                className="font-extrabold focus:outline-none hover:text-red-500 shrink-0"
                              >
                                &times;
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Dynamic Education fields */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">4. Education Framework</label>
                        <div className="space-y-3">
                          
                          {/* Lists rendering */}
                          {editForm.education.map((edu: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#1E2E1D] border border-white/5 shadow-inner leading-none">
                              <div className="space-y-1">
                                <p className="font-bold text-xs text-white">{edu.degree}</p>
                                <p className="text-[10px] text-muted-foreground italic">{edu.school} &bull; {edu.year}</p>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => removeEducationItem(idx)}
                                className="text-red-400 hover:text-red-300 p-2 focus:outline-none shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}

                          {/* Adding Inputs template */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5 min-w-0">
                            <input 
                              placeholder="Degree (e.g. B.Tech CSE)" 
                              value={newEdu.degree}
                              onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <input 
                              placeholder="School/University" 
                              value={newEdu.school}
                              onChange={(e) => setNewEdu({ ...newEdu, school: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <div className="flex gap-2.5 min-w-0">
                              <input 
                                placeholder="Year (e.g. 2026)" 
                                value={newEdu.year}
                                onChange={(e) => setNewEdu({ ...newEdu, year: e.target.value })}
                                className="bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white flex-1 min-w-0"
                              />
                              <Button 
                                type="button" 
                                onClick={addEducationItem}
                                className="bg-accent/15 hover:bg-accent text-accent hover:text-secondary rounded-lg h-10 w-10 p-0 shrink-0"
                              >
                                <Plus size={16} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Experiences Chronology */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">5. Employment Experiences</label>
                        <div className="space-y-3">
                          
                          {/* Lists rendering */}
                          {editForm.experience.map((exp: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#1E2E1D] border border-white/5 shadow-inner leading-none">
                              <div className="space-y-1">
                                <p className="font-bold text-xs text-white">{exp.role}</p>
                                <p className="text-[10px] text-muted-foreground italic">{exp.company} &bull; {exp.duration}</p>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => removeExperienceItem(idx)}
                                className="text-red-400 hover:text-red-300 p-2 focus:outline-none shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}

                          {/* Adding Inputs template */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5 min-w-0">
                            <input 
                              placeholder="Role (e.g. Node Intern)" 
                              value={newExp.role}
                              onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <input 
                              placeholder="Company" 
                              value={newExp.company}
                              onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <div className="flex gap-2.5 min-w-0">
                              <input 
                                placeholder="Duration (e.g. 2025-Present)" 
                                value={newExp.duration}
                                onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                                className="bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white flex-1 min-w-0"
                              />
                              <Button 
                                type="button" 
                                onClick={addExperienceItem}
                                className="bg-accent/15 hover:bg-accent text-accent hover:text-secondary rounded-lg h-10 w-10 p-0 shrink-0"
                              >
                                <Plus size={16} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Dynamic Certificates lists */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">6. Active Credentials & Certifications</label>
                        <div className="space-y-3">
                          
                          {/* Lists rendering */}
                          {editForm.certificates.map((cert: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-[#1E2E1D] border border-white/5 shadow-inner leading-none">
                              <div className="space-y-1">
                                <p className="font-bold text-xs text-white">{cert.title}</p>
                                <p className="text-[10px] text-muted-foreground italic">{cert.issuer} &bull; {cert.year}</p>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => removeCertificateItem(idx)}
                                className="text-red-400 hover:text-red-300 p-2 focus:outline-none shrink-0"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}

                          {/* Adding Inputs template */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5 min-w-0">
                            <input 
                              placeholder="Certificate (e.g. AWS Foundation)" 
                              value={newCert.title}
                              onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <input 
                              placeholder="Issuer (e.g. Amazon Web Services)" 
                              value={newCert.issuer}
                              onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                              className="w-full bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white min-w-0"
                            />
                            <div className="flex gap-2.5 min-w-0">
                              <input 
                                placeholder="Year" 
                                value={newCert.year}
                                onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                                className="bg-[#1E2E1D] border border-white/10 rounded-lg h-10 px-3 text-xs text-white flex-1 min-w-0"
                              />
                              <Button 
                                type="button" 
                                onClick={addCertificateItem}
                                className="bg-accent/15 hover:bg-accent text-accent hover:text-secondary rounded-lg h-10 w-10 p-0 shrink-0"
                              >
                                <Plus size={16} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* PDF/DOC Resume Simulation upload field */}
                      <div className="space-y-4 pt-4 border-t border-white/5">
                        <label className="text-xs uppercase font-black tracking-widest text-accent block">7. Technical Resume (PDF / DOC)</label>
                        
                        <div className="border border-dashed border-white/10 bg-[#1E2E1D]/50 rounded-2xl p-6 text-center select-none space-y-4 hover:border-accent/40 transition-colors">
                          <UploadCloud size={40} className="text-accent/60 mx-auto" />
                          <div className="space-y-1">
                            <p className="text-xs font-black text-white uppercase tracking-wider">Drag and Drop PDF Resume here</p>
                            <p className="text-[10px] text-muted-foreground">Supports PDF & DOCX standard layouts. Size under 3MB.</p>
                          </div>
                          <input 
                            type="file" 
                            ref={resumeInputRef}
                            onChange={handleResumeUpload}
                            className="hidden" 
                            accept=".pdf,.doc,.docx"
                          />
                          <Button 
                            type="button" 
                            onClick={() => resumeInputRef.current?.click()}
                            variant="secondary" 
                            size="sm" 
                            className="text-[10px] font-bold uppercase tracking-wider h-9 rounded-lg border border-white/10"
                          >
                            Browse Files
                          </Button>

                          {editForm.resume && (
                            <div className="p-3.5 bg-accent/5 border border-accent/25 rounded-xl flex items-center justify-between text-left">
                              <div className="min-w-0 flex items-center gap-2.5">
                                <FileText size={16} className="text-accent" />
                                <div className="min-w-0">
                                  <p className="font-bold text-xs text-white truncate">{editForm.resume.name}</p>
                                  <p className="text-[9px] text-[#A9B8AA] truncate">{editForm.resume.size} &bull; Uploaded {editForm.resume.uploadedAt}</p>
                                </div>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => setEditForm({ ...editForm, resume: null })}
                                className="text-red-400 hover:text-red-300 p-2 focus:outline-none shrink-0"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Submission Buttons */}
                      <div className="pt-6 border-t border-white/5 flex items-center justify-end gap-4">
                        <Button 
                          type="button" 
                          onClick={() => setActiveTab("overview")}
                          variant="ghost" 
                          className="font-bold text-xs uppercase tracking-wider h-11 rounded-xl text-muted-foreground hover:text-white"
                        >
                          Discard
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={isSaving}
                          className="font-black text-xs uppercase tracking-widest bg-accent hover:bg-white text-secondary rounded-xl h-11 px-8 shadow-xl hover:scale-[1.03] active:scale-95 transition-all"
                        >
                          {isSaving ? <Loader2 className="animate-spin" size={16} /> : "Save & Sync Portfolio"}
                        </Button>
                      </div>

                    </form>

                  </div>

                </motion.div>
              )}

              {/* === SETTINGS & ACCESS TAB === */}
              {activeTab === "settings" && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-8"
                >
                  <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Access & Account Parameters</h1>
                    <p className="text-[#A9B8AA] text-xs">Direct account operations, user configuration and access toggles.</p>
                  </div>

                  <div className="space-y-6">
                    
                    {/* Persona Toggle */}
                    <div className="p-6 bg-[#1E2E1D]/60 border border-white/10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm text-left">
                      <div className="space-y-1.5 flex-1">
                        <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent flex items-center gap-1.5">
                          <Sliders size={16} /> Active Portal Role
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Switch your persona toggle to access different scopes. Choosing **Employer** activates recruitment interfaces, while **Candidate** operates job-funnel scorecards.
                        </p>
                      </div>
                      <div className="flex gap-2.5 bg-secondary/80 p-1 border border-white/5 rounded-xl">
                        <button 
                          onClick={() => handleRoleToggle("candidate")}
                          className={`px-4 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider cursor-pointer ${profile?.role === "candidate" ? "bg-accent text-secondary" : "text-muted-foreground hover:text-white"}`}
                        >
                          Candidate
                        </button>
                        <button 
                          onClick={() => handleRoleToggle("employer")}
                          className={`px-4 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider cursor-pointer ${profile?.role === "employer" ? "bg-accent text-secondary" : "text-muted-foreground hover:text-white"}`}
                        >
                          Employer
                        </button>
                      </div>
                    </div>

                    {/* Security notification mockups */}
                    <div className="p-6 bg-[#1E2E1D]/30 border border-white/5 rounded-2xl text-left space-y-4">
                      <h3 className="font-extrabold text-sm uppercase tracking-wider text-accent flex items-center gap-1.5 pb-2 border-b border-white/5">
                        <Bell size={16} /> Privacy & Notifications Alerts
                      </h3>
                      <div className="space-y-3">
                        {[
                          { title: "Application evaluations status alerts", desc: "Notify via email whenever evaluated applications move to reviews or accepted stages" },
                          { title: "Editorial startup selection updates", desc: "Weekly curation digest of highly recommended tech startup briefs" },
                          { title: "Direct developer search visibility in system", desc: "Allow verified employers to locate your technical scorecard portfolio directly" }
                        ].map((setting, index) => (
                          <div key={index} className="flex justify-between items-start gap-4 p-3 hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5 transition-all">
                            <div className="space-y-0.5 min-w-0">
                              <p className="font-bold text-xs text-white leading-tight">{setting.title}</p>
                              <p className="text-[10px] text-muted-foreground leading-none mt-1">{setting.desc}</p>
                            </div>
                            <div className="w-10 h-6 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-end px-1 shrink-0">
                              <div className="w-4 h-4 rounded-full bg-accent" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

            </AnimatePresence>

            {/* Candidate Profile Scorecard dialog modal */}
            {selectedCandidateId && (
              <AnimatePresence>
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      setSelectedCandidateId(null);
                      setSelectedCandidateProfile(null);
                      setSelectedCandidateApp(null);
                    }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                  />
                  
                  {/* Modal Container */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 30 }}
                    transition={{ type: "spring", damping: 25, stiffness: 350 }}
                    className="relative w-full max-w-4xl max-h-[90vh] bg-[#142313] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col shadow-2xl z-10 text-left"
                  >
                    {/* Header bar */}
                    <div className="flex items-center justify-between px-8 py-6 border-b border-white/5 bg-[#1E2E1D]/60 backdrop-blur-sm shrink-0">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-accent shrink-0">Candidate Assessment Portfolio</span>
                        <h2 className="text-xl font-black text-white tracking-tight mt-0.5">Professional Scorecard</h2>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedCandidateId(null);
                          setSelectedCandidateProfile(null);
                          setSelectedCandidateApp(null);
                        }}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-muted-foreground hover:text-white hover:bg-white/10 transition-all shrink-0 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Scrollable Content inside Modal */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-8">
                      {loadingCandidateProfile ? (
                        <div className="py-24 flex flex-col items-center justify-center gap-4">
                          <Loader2 className="animate-spin text-accent" size={36} />
                          <p className="text-xs text-[#A9B8AA] font-bold tracking-wider uppercase animate-pulse">Fetching complete technical profile...</p>
                        </div>
                      ) : candidateProfileError ? (
                        <div className="py-16 text-center space-y-4">
                          <p className="text-red-400 font-bold italic">{candidateProfileError}</p>
                          <Button 
                            onClick={() => handleOpenCandidateProfile(selectedCandidateApp)}
                            className="bg-accent text-secondary font-black uppercase tracking-widest text-[10px] rounded-lg px-4 py-2"
                          >
                            Retry Request
                          </Button>
                        </div>
                      ) : selectedCandidateProfile ? (
                        <div className="space-y-8">
                          
                          {/* Profile Overview Banner */}
                          <div className="relative p-6 bg-[#1E2E1D]/40 border border-white/5 rounded-3xl flex flex-col md:flex-row items-center md:items-start justify-between gap-6 overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-[40px] pointer-events-none" />
                            
                            <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left z-10">
                              <Avatar className="w-16 h-16 border-2 border-accent/20">
                                {selectedCandidateProfile.photoUrl ? (
                                  <AvatarImage src={selectedCandidateProfile.photoUrl} className="object-cover" />
                                ) : null}
                                <AvatarFallback className="bg-accent/10 text-accent font-black text-lg">
                                  {selectedCandidateProfile.fullName?.charAt(0) || "C"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                                  <h3 className="text-2xl font-black text-white tracking-tight">{selectedCandidateProfile.fullName || "Candidate Seeker"}</h3>
                                  {selectedCandidateProfile.verificationStatus === "Verified" && (
                                    <Badge className="bg-amber-400/15 text-amber-400 border border-amber-400/20 text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full">
                                      ✔ Verified Candidate
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm font-semibold text-accent/90 flex items-center justify-center md:justify-start gap-1.5">
                                  <Briefcase size={14} /> Applied for: {selectedCandidateApp?.jobTitle || "Active Position"}
                                </p>
                              </div>
                            </div>
                            
                            <div className="text-center md:text-right shrink-0 z-10">
                              <span className="text-[#A9B8AA] text-[10px] uppercase font-bold tracking-widest block">Application Status</span>
                              <Badge className="mt-2 bg-accent/10 text-accent border border-accent/20 text-xs font-black uppercase rounded-lg px-3 py-1">
                                {selectedCandidateApp?.status || "Pending"}
                              </Badge>
                            </div>
                          </div>

                          {/* Grid with Details */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            
                            {/* Left Side Info Cards */}
                            <div className="md:col-span-1 space-y-6">
                              {/* Contact Credentials */}
                              <div className="p-5 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-4">
                                <h4 className="text-[11px] font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2">Technical Overview</h4>
                                <div className="space-y-3">
                                  <div className="flex items-center gap-3 text-xs">
                                    <Mail size={14} className="text-accent shrink-0" />
                                    <p className="text-white font-semibold truncate flex-1">{selectedCandidateProfile.email || selectedCandidateApp?.userEmail || "N/A"}</p>
                                  </div>
                                  <div className="flex items-center gap-3 text-xs">
                                    <Phone size={14} className="text-accent shrink-0" />
                                    <p className="text-white font-semibold">{selectedCandidateProfile.phone || "Not provided"}</p>
                                  </div>
                                  <div className="flex items-center gap-3 text-xs">
                                    <MapPin size={14} className="text-accent shrink-0" />
                                    <p className="text-white font-semibold">{selectedCandidateProfile.location || "Remote"}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Bio/Summary Statement */}
                              <div className="p-5 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-3">
                                <h4 className="text-[11px] font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2">Personal Pitch</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed italic font-medium">
                                  "{selectedCandidateProfile.bio || "Candidate has not submitted an introductory bio overview statement yet."}"
                                </p>
                              </div>

                              {/* Portfolio Links & Resume File */}
                              <div className="p-5 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-4">
                                <h4 className="text-[11px] font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2">Credentials Links</h4>
                                <div className="space-y-2 text-xs">
                                  {selectedCandidateProfile.linkedin && (
                                    <a 
                                      href={selectedCandidateProfile.linkedin.startsWith("http") ? selectedCandidateProfile.linkedin : `https://${selectedCandidateProfile.linkedin}`}
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between p-2.5 bg-white/5 hover:bg-white/10 hover:border-accent/30 border border-white/5 rounded-xl transition-all"
                                    >
                                      <span className="flex items-center gap-2 font-bold text-white"><Linkedin size={14} className="text-[#0A66C2]" /> LinkedIn</span>
                                      <span className="text-[9px] uppercase font-black text-accent tracking-wider">Visit ↗</span>
                                    </a>
                                  )}
                                  {selectedCandidateProfile.github && (
                                    <a 
                                      href={selectedCandidateProfile.github.startsWith("http") ? selectedCandidateProfile.github : `https://${selectedCandidateProfile.github}`}
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between p-2.5 bg-white/5 hover:bg-white/10 hover:border-accent/30 border border-white/5 rounded-xl transition-all"
                                    >
                                      <span className="flex items-center gap-2 font-bold text-white"><Github size={14} className="text-[#D1DCD2]" /> GitHub / Portfolio</span>
                                      <span className="text-[9px] uppercase font-black text-accent tracking-wider">Visit ↗</span>
                                    </a>
                                  )}
                                  {!selectedCandidateProfile.linkedin && !selectedCandidateProfile.github && (
                                    <p className="text-[10px] text-muted-foreground italic text-center">No social portfolio links supplied</p>
                                  )}
                                </div>
                                
                                {/* Uploaded Resume Link */}
                                <div className="pt-2 border-t border-white/5">
                                  {selectedCandidateProfile.resume ? (
                                    <div className="p-3 bg-accent/5 border border-accent/20 rounded-xl space-y-2">
                                      <div className="flex items-start gap-2 text-xs">
                                        <FileText size={16} className="text-accent shrink-0 mt-0.5" />
                                        <div className="min-w-0">
                                          <p className="font-bold text-white text-xs truncate leading-snug">{selectedCandidateProfile.resume.name || "resume.pdf"}</p>
                                          <p className="text-[9.5px] text-[#A9B8AA] leading-none mt-1">{selectedCandidateProfile.resume.size || "Unknown size"} &bull; Uploaded {selectedCandidateProfile.resume.uploadedAt || "Just now"}</p>
                                        </div>
                                      </div>
                                      {/* Resume Action / Link Download */}
                                      <a
                                        href={selectedCandidateProfile.resume.url || "#"}
                                        onClick={(e) => {
                                          if (!selectedCandidateProfile.resume.url) {
                                            e.preventDefault();
                                            alert("This candidate has submitted file details for evaluation. File is stored securely with Next Hire databases.");
                                          }
                                        }}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block text-center w-full bg-accent hover:bg-white text-secondary text-[10px] font-black uppercase tracking-wider rounded-lg py-2 transition-all cursor-pointer"
                                      >
                                        📄 View PDF Resume
                                      </a>
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-muted-foreground italic text-center">No PDF Resume file uploaded</p>
                                  )}
                                </div>
                              </div>

                              {/* Accessibility Verification Category */}
                              {selectedCandidateProfile.verificationStatus && (
                                <div className="p-5 bg-accent/5 border border-accent/20 rounded-2xl space-y-2">
                                  <h4 className="text-[11px] font-black uppercase tracking-widest text-accent border-b border-[#E5A854]/25 pb-1.5">Accessibility Verified</h4>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-bold text-white">Disability Category: <span className="text-accent">{selectedCandidateProfile.disabilityType || "General"}</span></p>
                                    <p className="text-[10px] text-[#A9B8AA]">Audited disability quotient is certified at <strong className="text-white">{selectedCandidateProfile.disabilityPercentage || "40"}%</strong> quotient.</p>
                                  </div>
                                </div>
                              )}

                            </div>

                            {/* Right Side Main Details columns */}
                            <div className="md:col-span-2 space-y-6">
                              
                              {/* Skills Array Tags */}
                              <div className="p-6 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-3.5">
                                <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2 flex items-center gap-1.5">
                                  <Award size={15} /> Validated Skill Matrix
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {selectedCandidateProfile.skills && selectedCandidateProfile.skills.length > 0 ? (
                                    selectedCandidateProfile.skills.map((skill: string) => (
                                      <Badge key={skill} className="bg-white/5 text-white border border-white/10 text-xs font-semibold px-2.5 py-1 rounded-lg">
                                        {skill}
                                      </Badge>
                                    ))
                                  ) : (
                                    <p className="text-xs italic text-muted-foreground">No specific skill keywords published.</p>
                                  )}
                                </div>
                              </div>

                              {/* Professional Experiences */}
                              <div className="p-6 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2 flex items-center gap-1.5">
                                  <Sliders size={15} /> Logged Career Experience
                                </h4>
                                <div className="space-y-4">
                                  {selectedCandidateProfile.experience && selectedCandidateProfile.experience.length > 0 ? (
                                    selectedCandidateProfile.experience.map((exp: any, index: number) => (
                                      <div key={index} className="flex gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
                                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent font-bold text-xs shrink-0 mt-0.5">
                                          {index + 1}
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                          <p className="font-bold text-sm text-white truncate">{exp.role}</p>
                                          <p className="text-xs text-[#A9B8AA] font-semibold">{exp.company} &bull; <span className="font-mono text-[10px] text-accent">{exp.duration}</span></p>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-xs italic text-muted-foreground py-2">No historical professional work experience listed yet.</p>
                                  )}
                                </div>
                              </div>

                              {/* Education Score */}
                              <div className="p-6 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2 flex items-center gap-1.5">
                                  <BookOpen size={15} /> Academic Credentials
                                </h4>
                                <div className="space-y-4">
                                  {selectedCandidateProfile.education && selectedCandidateProfile.education.length > 0 ? (
                                    selectedCandidateProfile.education.map((edu: any, index: number) => (
                                      <div key={index} className="flex gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
                                        <div className="w-8 h-8 rounded-lg bg-[#A9B8AA]/10 flex items-center justify-center text-[#A9B8AA] font-bold text-xs shrink-0 mt-0.5">
                                          {index + 1}
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                          <p className="font-bold text-sm text-white truncate">{edu.degree}</p>
                                          <p className="text-xs text-[#A9B8AA] font-semibold">{edu.school} &bull; <span className="font-mono text-[10px] text-accent">{edu.year}</span></p>
                                        </div>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-xs italic text-muted-foreground py-2">No educational backgrounds catalogued yet.</p>
                                  )}
                                </div>
                              </div>

                              {/* Certificates Credentials */}
                              {selectedCandidateProfile.certificates && selectedCandidateProfile.certificates.length > 0 && (
                                <div className="p-6 bg-[#1E2E1D]/20 border border-white/5 rounded-2xl space-y-4">
                                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] border-b border-white/5 pb-2 flex items-center gap-1.5">
                                    <Award size={15} /> Professional Certificates
                                  </h4>
                                  <div className="space-y-4">
                                    {selectedCandidateProfile.certificates.map((cert: any, index: number) => (
                                      <div key={index} className="flex gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
                                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent font-bold text-xs shrink-0 mt-0.5">
                                          📜
                                        </div>
                                        <div className="space-y-1 min-w-0">
                                          <p className="font-bold text-sm text-white truncate">{cert.title}</p>
                                          <p className="text-xs text-[#A9B8AA] font-semibold">{cert.issuer} &bull; <span className="font-mono text-[10px] text-accent">{cert.year}</span></p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                            </div>

                          </div>

                        </div>
                      ) : (
                        <div className="py-20 text-center text-muted-foreground">Select candidate info to view scorecard data.</div>
                      )}
                    </div>

                    {/* Action Footer */}
                    <div className="px-8 py-5 border-t border-white/5 bg-[#1E2E1D]/40 shrink-0 flex items-center justify-between">
                      <p className="text-[10px] text-muted-foreground italic">Employer evaluated under secure Access Control verification.</p>
                      <Button
                        onClick={() => {
                          setSelectedCandidateId(null);
                          setSelectedCandidateProfile(null);
                          setSelectedCandidateApp(null);
                        }}
                        className="bg-accent hover:bg-white text-secondary font-black uppercase tracking-wider text-xs rounded-xl px-6 py-2 h-10 transition-all shadow-md cursor-pointer"
                      >
                        Dismiss Scorecard
                      </Button>
                    </div>

                  </motion.div>
                </div>
              </AnimatePresence>
            )}

          </main>

        </div>
      </div>
    </div>
  );
}
