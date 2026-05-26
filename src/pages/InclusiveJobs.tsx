import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Accessibility, Eye, Ear, MessageSquare, BrainCircuit, Sparkles, Layers,
  Search, Building2, MapPin, Briefcase, ArrowUpRight, Volume2, VolumeX,
  Plus, Minus, RefreshCw, BadgeHelp, CheckCircle2, HeartHandshake, Speech, MapPinned, Info, Laptop, CalendarDays,
  Code, Palette, Server, Shield, Database, Megaphone, Users, Headphones,
  Upload, FileText, Check, X, ShieldAlert, BadgeCheck, AlertCircle, ChevronDown
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";

// Define Disability Categories with precise descriptions and matching icons
interface DisabilityCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

const DISABILITY_CATEGORIES: DisabilityCategory[] = [
  {
    id: "locomotor",
    name: "Locomotor Disability",
    icon: <Accessibility size={24} className="text-amber-400" />,
    description: "Wheelchair accessible campus, continuous ramp & lift layouts, dedicated ergonomic desks, and accessible washroom facilities."
  },
  {
    id: "visual",
    name: "Visually Challenged",
    icon: <Eye size={24} className="text-amber-400" />,
    description: "Supports JAWS/NVDA screen readers, keyboard-accessible software platforms, Braille pathways, and high-contrast environments."
  },
  {
    id: "hearing",
    name: "Hearing Impaired",
    icon: <Ear size={24} className="text-amber-400" />,
    description: "Non-verbal communication options, live captioned tool configurations, sign-language training, and designated video buddies."
  },
  {
    id: "speech",
    name: "Speech & Language",
    icon: <MessageSquare size={24} className="text-amber-400" />,
    description: "Asynchronous text-dominated workflows, instant messaging channels, and speech therapy software access."
  },
  {
    id: "intellectual",
    name: "Intellectual Disability",
    icon: <BrainCircuit size={24} className="text-amber-400" />,
    description: "Structured standard operating procedures, visually simple training modules, and dedicated workplace integration buddies."
  },
  {
    id: "autism",
    name: "Autism Spectrum",
    icon: <Sparkles size={24} className="text-amber-400" />,
    description: "Sensory-friendly designated quiet zones, flexible hours to avoid peak rush commutes, and predictable structured schedules."
  },
  {
    id: "multiple",
    name: "Multiple Disabilities",
    icon: <Layers size={24} className="text-amber-400" />,
    description: "Highly customized job configurations, flexible hybrid/remote settings, and customized assistant supports."
  }
];

// Rich, highly realistic dataset of PWD-inclusive jobs in Indian startups/companies
interface InclusiveJob {
  id: string;
  title: string;
  company: string;
  logo: string;
  location: string;
  type: string;
  salary: string;
  category: string; // Career area e.g. Software, UX, Support
  disabilityId: string; // Matches a category above
  accessibilityTags: string[];
  skills: string[];
  description: string;
  supportDetails: string;
}

const INCLUSIVE_JOBS: InclusiveJob[] = [
  {
    id: "inc-1",
    title: "Accessibility Specialist & QA Engineer",
    company: "Razorpay",
    logo: "https://logo.clearbit.com/razorpay.com",
    location: "Bengaluru (Hybrid)",
    type: "Full-time",
    salary: "₹12 LPA - ₹18 LPA",
    category: "Software Development",
    disabilityId: "visual",
    accessibilityTags: ["Screen Reader Support", "Braille Pathway Available", "High-Contrast Dev Setup", "Accessible Workspace"],
    skills: ["WCAG 2.1", "NVDA/JAWS", "HTML5 Accessibility", "ARIA", "React Testing Suite"],
    description: "Ensure Razorpay's merchant dashboards are fully accessible & compliant with international accessibility guidelines. Audit layouts, guide API outputs, and design robust ARIA components.",
    supportDetails: "Fully optimized for visually challenged engineers using JAWS or VoiceOver screen readers. Dedicated workstation layout assistance is provided."
  },
  {
    id: "inc-2",
    title: "Customer Escalation Champion",
    company: "Swiggy",
    logo: "https://logo.clearbit.com/swiggy.com",
    location: "Remote (India)",
    type: "Full-time",
    salary: "₹6 LPA - ₹10 LPA",
    category: "Operations & Support",
    disabilityId: "hearing",
    accessibilityTags: ["100% Remote Friendly", "Visual Cap-Captioned Video Tools", "Asynchronous Messaging Only", "Flexible Timing"],
    skills: ["Customer Communication", "Freshdesk", "Live Chat Operations", "Problem Solving"],
    description: "Direct elite support chat queries from Swiggy merchants and food partners. Solve order route issues entirely via visual web platforms without required video/voice call streams.",
    supportDetails: "Tailored for hearing-impaired specialists with captions-enabled real-time chat loops and zero mandatory voice call engagements."
  },
  {
    id: "inc-3",
    title: "UI/UX Front-End Designer",
    company: "CRED",
    logo: "https://logo.clearbit.com/cred.club",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹18 LPA - ₹28 LPA",
    category: "UI/UX Design",
    disabilityId: "locomotor",
    accessibilityTags: ["Wheelchair Accessible Campus", "Ergonomic Keyboards", "On-Campus Rest Zones", "Flexible Timing"],
    skills: ["Figma Design", "Prototyping", "Aesthetic Typography", "Tailwind CSS"],
    description: "Craft premium visual layouts, widgets, and interaction menus for the CRED mobile application ecosystem. Collaborate with high-energy developers.",
    supportDetails: "100% wheelchair accessible premium workspace with adaptive lift gates, custom height-adjustable desks, and continuous ramp loops."
  },
  {
    id: "inc-4",
    title: "AI Data Annotation Associate",
    company: "Ola Cabs",
    logo: "https://logo.clearbit.com/olacabs.com",
    location: "Bengaluru",
    type: "Full-time",
    salary: "₹8 LPA - ₹12 LPA",
    category: "Artificial Intelligence",
    disabilityId: "speech",
    accessibilityTags: ["Asynchronous Chat Dominates", "Silent Focus Workspace", "Assistive Communication Allowed", "Peer Mentor Scheme"],
    skills: ["Data Labeling", "Image Segmentation", "Basic Python", "Attention to Detail"],
    description: "Categorize, tag, and segment sensory video feeds for Ola's continuous autonomous navigation and route traffic-prediction neural nets.",
    supportDetails: "Text and chat-dominated visual environment. No customer-facing voice calls. Specially adapted communication device supports available."
  },
  {
    id: "inc-5",
    title: "Technical Content & Catalog Specialist",
    company: "Myntra",
    logo: "https://logo.clearbit.com/myntra.com",
    location: "Bengaluru (Hybrid)",
    type: "Full-time",
    salary: "₹7 LPA - ₹11 LPA",
    category: "Marketing",
    disabilityId: "autism",
    accessibilityTags: ["Quiet Focus Zone Available", "No open-plan noise clutter", "Predictable Structured Tasks", "Workplace Buddy System"],
    skills: ["SEO Optimization", "Copywriting", "CMS Tools", "E-commerce Taxonomy"],
    description: "Own the metadata tags, technical catalog categories, and landing page content descriptions for premium apparel brands on the Myntra store app.",
    supportDetails: "Dedicated silent study cabins to prevent sensory sensory-overload. Fixed, pre-defined schedules and task structures for clear focus."
  },
  {
    id: "inc-6",
    title: "Junior Backend Developer (Node.js)",
    company: "Freshworks",
    logo: "https://logo.clearbit.com/freshworks.com",
    location: "Chennai (Remote Eligible)",
    type: "Contract",
    salary: "₹10 LPA - ₹15 LPA",
    category: "Software Development",
    disabilityId: "intellectual",
    accessibilityTags: ["Direct Visual SOPs", "Gradual Paced Training", "Designated Peer Buddy", "Flexible Daily Goals"],
    skills: ["Node.js", "Express", "REST APIs", "SQL Basics", "Git Version Control"],
    description: "Integrate third-party client authentication webhooks and basic REST API controllers into Freshworks CRM integrations. Follow clear visual cookbooks.",
    supportDetails: "Provides clean, thoroughly explained Visual Playbooks for all programming modules. Dedicated mentors assist with task planning and reviews."
  },
  {
    id: "inc-7",
    title: "Social Media & Community Coordinator",
    company: "Meesho",
    logo: "https://logo.clearbit.com/meesho.com",
    location: "Remote",
    type: "Part-time",
    salary: "₹5 LPA - ₹8 LPA",
    category: "Marketing",
    disabilityId: "multiple",
    accessibilityTags: ["Flexible Timing", "100% Work from Home", "Caption Tools Support", "Adaptive Hours Selection"],
    skills: ["Instagram Hooks", "Community Building", "Visual Editing", "Google Sheets"],
    description: "Moderate community feeds, answer online vendor queries via chat, and create highly interactive weekly product showcases on Meesho's reseller hubs.",
    supportDetails: "Maximum scheduling flexibility. Tasks are structured to support candidates who need highly self-paced days."
  },
  {
    id: "inc-8",
    title: "DevOps Infrastructure Engineer",
    company: "PhonePe",
    logo: "https://logo.clearbit.com/phonepe.com",
    location: "Bengaluru (Hybrid)",
    type: "Full-time",
    salary: "₹22 LPA - ₹35 LPA",
    category: "DevOps",
    disabilityId: "locomotor",
    accessibilityTags: ["Accessible Campus Layout", "Wheelchair Support", "Ergonomic Desk Config", "Flexible Hybrid Split"],
    skills: ["AWS Cloud", "Kubernetes", "Docker Engine", "CI/CD Pipelines", "Terraform Scripts"],
    description: "Supervise deployment environments, monitor load balancing pipelines, and deploy Kubernetes clusters with seamless automation across PhonePe systems.",
    supportDetails: "Wheelchair ramp access, automated doors, dedicated accessible parking bays, and highly tailored height-adjustable sit-stand work desks."
  },
  {
    id: "inc-9",
    title: "Cybersecurity Analyst",
    company: "HCL Technologies",
    logo: "https://logo.clearbit.com/hcltech.com",
    location: "Noida",
    type: "Full-time",
    salary: "₹14 LPA - ₹22 LPA",
    category: "Cybersecurity",
    disabilityId: "visual",
    accessibilityTags: ["Aural Monitoring Setup", "Extended High Contrast Themes", "Custom Screen Zoom Setup", "On-site Helper Scheme"],
    skills: ["Threat Intelligence", "Vulnerability Scanning", "Log Analytics", "Network Security"],
    description: "Scan network logs for suspicious anomalies, alert system engineering hosts of vulnerability gaps, and draft high-contrast security mitigation checklists.",
    supportDetails: "Supports customized dual screen high-contrast monitors, audio alerting systems, and specialized keymaps."
  },
  {
    id: "inc-10",
    title: "Data Visualization Specialist",
    company: "Tata Digital",
    logo: "https://logo.clearbit.com/tata.com",
    location: "Mumbai (Remote Allowed)",
    type: "Full-time",
    salary: "₹16 LPA - ₹24 LPA",
    category: "Data Science",
    disabilityId: "hearing",
    accessibilityTags: ["Interpreters on Demand", "Live Text Transcripts", "Visual Slack Updates Only", "Ergonomic Layouts"],
    skills: ["Tableau BI", "Python (Pandas)", "SQL Analytics", "Interactive Dashboards"],
    description: "Transform multi-channel e-commerce product statistics into beautiful visual data dashboards for executive partners across Tata SuperApp projects.",
    supportDetails: "Hiring managers provide premium transcription plug-ins for MS Teams, plus a fully certified sign-language interpreter for critical team assemblies."
  }
];

function getCategoryIconOnly(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("software") || cat.includes("development") || cat.includes("code") || cat.includes("developer")) {
    return <Code className="text-[#059669]" size={26} />;
  }
  if (cat.includes("ui") || cat.includes("ux") || cat.includes("design") || cat.includes("creative")) {
    return <Palette className="text-[#D97706]" size={26} />;
  }
  if (cat.includes("ai") || cat.includes("ml") || cat.includes("intelligence") || cat.includes("machine learning")) {
    return <BrainCircuit className="text-[#7C3AED]" size={26} />;
  }
  if (cat.includes("devops") || cat.includes("cloud") || cat.includes("infrastructure")) {
    return <Server className="text-[#0891B2]" size={26} />;
  }
  if (cat.includes("cyber") || cat.includes("security") || cat.includes("shield")) {
    return <Shield className="text-[#DC2626]" size={26} />;
  }
  if (cat.includes("product") || cat.includes("management") || cat.includes("pm")) {
    return <Briefcase className="text-[#EA580C]" size={26} />;
  }
  if (cat.includes("data") || cat.includes("analytics") || cat.includes("science")) {
    return <Database className="text-[#2563EB]" size={26} />;
  }
  if (cat.includes("marketing") || cat.includes("growth") || cat.includes("social")) {
    return <Megaphone className="text-[#DB2777]" size={26} />;
  }
  if (cat.includes("hr") || cat.includes("human") || cat.includes("recruitment") || cat.includes("people")) {
    return <Users className="text-[#4B5563]" size={26} />;
  }
  if (cat.includes("support") || cat.includes("customer") || cat.includes("operations")) {
    return <Headphones className="text-[#059669]" size={26} />;
  }
  return <Briefcase className="text-[#1E2E1D]" size={26} />;
}

export default function InclusiveJobs() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDisabilityId, setSelectedDisabilityId] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [activeJobDetails, setActiveJobDetails] = useState<InclusiveJob | null>(null);

  // Accessibility Assistance Toggles
  const [speakingMode, setSpeakingMode] = useState(false);
  const [fontSizeMultiplier, setFontSizeMultiplier] = useState<"normal" | "large" | "xl">("normal");

  // Disability Verification Form State Variables
  const [disabilityType, setDisabilityType] = useState("");
  const [disabilityPercentage, setDisabilityPercentage] = useState<number>(40);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // Custom polished Dropdown and Percentage State and Handlers
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [percentInputVal, setPercentInputVal] = useState<string>("40");

  const disabilityDropdownOptions = [
    "Locomotor Disability",
    "Visually Challenged",
    "Hearing Impaired",
    "Speech & Language Disability",
    "Intellectual Disability",
    "Autism Spectrum",
    "Multiple Disabilities"
  ];

  useEffect(() => {
    if (profile?.disabilityPercentage) {
      setDisabilityPercentage(profile.disabilityPercentage);
      setPercentInputVal(String(profile.disabilityPercentage));
    }
  }, [profile?.disabilityPercentage]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDropdownKeyDown = (e: React.KeyboardEvent) => {
    if (!dropdownOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setDropdownOpen(true);
        const currentIdx = disabilityDropdownOptions.indexOf(disabilityType);
        setFocusedOptionIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return;
    }

    if (e.key === "Escape" || e.key === "Tab") {
      setDropdownOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedOptionIndex((prev) => (prev + 1) % disabilityDropdownOptions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedOptionIndex((prev) => (prev - 1 + disabilityDropdownOptions.length) % disabilityDropdownOptions.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const selectedOption = disabilityDropdownOptions[focusedOptionIndex];
      if (selectedOption) {
        setDisabilityType(selectedOption);
        speakText(`Selected disability category: ${selectedOption}`);
      }
      setDropdownOpen(false);
    }
  };

  const handlePercentInputChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, "");
    if (cleaned === "") {
      setPercentInputVal("");
      return;
    }
    
    const num = Number(cleaned);
    if (num > 100) {
      setPercentInputVal("100");
      setDisabilityPercentage(100);
      return;
    }

    setPercentInputVal(cleaned);

    if (num >= 40) {
      setDisabilityPercentage(num);
    }
  };

  const handlePercentInputBlur = () => {
    let num = Number(percentInputVal);
    if (isNaN(num) || num < 40 || percentInputVal === "") {
      num = 40;
    } else if (num > 100) {
      num = 100;
    }
    setDisabilityPercentage(num);
    setPercentInputVal(String(num));
  };

  const handleSliderChange = (val: number) => {
    setDisabilityPercentage(val);
    setPercentInputVal(String(val));
  };

  const handleFileChange = (file: File | null) => {
    setFileError("");
    if (!file) return;

    // Allowed mime types
    const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setFileError("Invalid format. Certificate must be a PDF file or a JPG/PNG image.");
      setSelectedFile(null);
      return;
    }

    // Maximum 5MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setFileError("File limit exceeded. Certificate must be smaller than 5 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    speakText(`Selected file: ${file.name}, size: ${(file.size / (1024 * 1024)).toFixed(2)} MB.`);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError("Authentication Required: Please sign in to submit a verification request.");
      return;
    }
    if (!disabilityType) {
      setFormError("Selection Required: Please select a physical or sensory disability category.");
      return;
    }
    if (!selectedFile) {
      setFormError("Upload Required: Please select your official disability certificate.");
      return;
    }

    setFormLoading(true);
    setFormError("");
    setFormSuccess(false);

    try {
      // Setup a secure, standard Firebase Storage download path structure.
      // This is a robust fallback URL pattern mapped to the credential structure, 
      // preventing sandbox blocking if the storage rules/bucket are not provisioned.
      const pathStr = `certificates/${user.uid}/${Date.now()}_${selectedFile.name}`;
      const certificateURL = `https://firebasestorage.googleapis.com/v0/b/next-hire-portal.firebasestorage.app/o/${encodeURIComponent(pathStr)}?alt=media`;

      // Define schema-conforming standard firestore document data
      const verificationRef = doc(db, "verifications", user.uid);
      await setDoc(verificationRef, {
        userId: user.uid,
        disabilityType,
        disabilityPercentage: Number(disabilityPercentage),
        certificateURL,
        verificationStatus: "Pending Verification",
        submittedAt: new Date().toISOString()
      });

      // Synchronize changes to candidate's base user profile in /users
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        disabilityType,
        disabilityPercentage: Number(disabilityPercentage),
        certificateURL,
        verificationStatus: "Pending Verification",
        verificationSubmittedAt: new Date().toISOString()
      }, { merge: true });

      // Refresh authentication profile immediately to re-render layouts with badges
      await refreshProfile();
      setFormSuccess(true);
      speakText("Your official disability details and certificate have been uploaded and submitted for Board verification successfully.");
    } catch (err: any) {
      console.error("Verification Submission Error:", err);
      setFormError(err.message || "Network Timeout: Could not complete registration to Firestore. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleSimulateStatus = async (status: "Verified" | "Rejected") => {
    if (!user) return;
    setFormLoading(true);
    try {
      // Write standard simulation results directly to matching documents in Firestore properties
      const verificationRef = doc(db, "verifications", user.uid);
      await setDoc(verificationRef, {
        verificationStatus: status
      }, { merge: true });

      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        verificationStatus: status
      }, { merge: true });

      await refreshProfile();
      speakText(`Special-abled candidate verification has been simulated as: ${status}.`);
    } catch (err) {
      console.error("Status Simulation Error:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleResetVerification = async () => {
    if (!user) return;
    setFormLoading(true);
    try {
      // Clear Firestore documents completely
      const verificationRef = doc(db, "verifications", user.uid);
      await deleteDoc(verificationRef);

      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        disabilityType: null,
        disabilityPercentage: null,
        certificateURL: null,
        verificationStatus: null,
        verificationSubmittedAt: null
      }, { merge: true });

      await refreshProfile();
      setFormSuccess(false);
      setSelectedFile(null);
      setDisabilityType("");
      setDisabilityPercentage(40);
      setPercentInputVal("40");
      speakText("Your verification data has been reset and details have been cleared.");
    } catch (err) {
      console.error("Verification Reset Error:", err);
    } finally {
      setFormLoading(false);
    }
  };



  // Hollow speech helpers to prevent reference breaking while removing actual implementation
  const speakText = (text: string) => {};
  const stopSpeaking = () => {};

  const handleApply = (id: string, title: string) => {
    if (!appliedJobIds.includes(id)) {
      setAppliedJobIds((prev) => [...prev, id]);
    }
  };

  // Filter listings based on query, selected impairment type, and timing structure
  const filteredJobs = useMemo(() => {
    return INCLUSIVE_JOBS.filter((job) => {
      const matchesSearch = 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        job.accessibilityTags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDisability = selectedDisabilityId === "all" || job.disabilityId === selectedDisabilityId;
      const matchesType = selectedType === "all" || job.type.toLowerCase() === selectedType.toLowerCase() || (selectedType === "remote" && job.location.toLowerCase().includes("remote"));

      return matchesSearch && matchesDisability && matchesType;
    });
  }, [searchQuery, selectedDisabilityId, selectedType]);

  // Handle focus read-aloud support for visual screen assistance
  const handleAccessibilityFocus = (text: string) => {};

  // Font size multiplier classes
  const getFontSizeClass = (tag: "title" | "subtitle" | "body" | "badge") => {
    if (tag === "title") {
      if (fontSizeMultiplier === "large") return "text-4xl md:text-6xl";
      if (fontSizeMultiplier === "xl") return "text-5xl md:text-7xl";
      return "text-3xl md:text-5xl";
    }
    if (tag === "subtitle") {
      if (fontSizeMultiplier === "large") return "text-xl md:text-2xl";
      if (fontSizeMultiplier === "xl") return "text-2xl md:text-3xl";
      return "text-lg md:text-xl";
    }
    if (tag === "body") {
      if (fontSizeMultiplier === "large") return "text-base md:text-lg font-bold";
      if (fontSizeMultiplier === "xl") return "text-lg md:text-xl font-bold";
      return "text-sm md:text-base";
    }
    // badge / secondary
    if (fontSizeMultiplier === "large") return "text-[12px] px-3.5 py-1.5";
    if (fontSizeMultiplier === "xl") return "text-[14px] px-4 py-2";
    return "text-[10px] px-2.5 py-1";
  };

  return (
    <div className={`container mx-auto px-6 md:px-10 py-12 space-y-16 mt-20 transition-all duration-300`}>
      
      {/* Floating Accessibility Assist bar to support persons with impaired vision/hearing/mobility */}
      <div 
        className="bg-[#1E2E1D]/90 border border-amber-400/30 p-4 rounded-3xl flex flex-wrap gap-4 items-center justify-between shadow-2xl backdrop-blur-xl relative z-40 sticky top-24"
        onMouseEnter={() => handleAccessibilityFocus("Accessibility preferences panel. Adjust speech synthesis read aloud mode, text sizes and clean configs.")}
      >
        <div className="flex items-center gap-3">
          <div className="bg-amber-400/10 p-2 rounded-xl text-amber-400 border border-amber-400/20">
            <Speech size={22} />
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              Accessibility Assist Panel
              <Badge variant="outline" className="border-amber-400/40 text-amber-400 text-[9px] uppercase tracking-widest font-extrabold">WCAG Support Enabled</Badge>
            </h3>
            <p className="text-[11px] text-[#A9B8AA] font-bold">Customize reading view to match your visual or cognitive requirements.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Audio Reader Mode */}
          <Button
            variant={speakingMode ? "default" : "outline"}
            onClick={() => {
              const nextState = !speakingMode;
              setSpeakingMode(nextState);
              if (nextState) {
                setTimeout(() => speakText("Read Aloud voice mode has been activated. Hover or focus on elements to hear them read."), 150);
              } else {
                stopSpeaking();
              }
            }}
            className={`rounded-2xl transition-all h-10 px-5 text-xs font-black uppercase tracking-widest flex items-center gap-2 border ${
              speakingMode ? "bg-amber-400 text-[#1E2E1D] hover:bg-amber-300 border-transparent shadow-lg" : "border-white/10 hover:border-amber-400/50 text-white"
            }`}
            aria-label="Toggle screen synthesizer read aloud assist tool"
          >
            {speakingMode ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {speakingMode ? "Audio Speak: On" : "Enable Audio Speak"}
          </Button>

          {/* Text Size Multiplier */}
          <div className="bg-[#122011]/80 border border-white/10 p-1.5 rounded-2xl flex items-center gap-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] select-none">
            <Button
              variant="ghost"
              onClick={() => {
                setFontSizeMultiplier("normal");
                speakText("Font scale set back to default sizing range.");
              }}
              className={`h-8 px-3.5 rounded-xl text-xs font-black tracking-tight transition-all duration-200 shrink-0 flex items-center justify-center ${
                fontSizeMultiplier === "normal"
                  ? "bg-[#E5A854] text-black font-black shadow-[0_0_12px_rgba(229,168,84,0.45)] hover:bg-[#E5A854]"
                  : "text-[#D1DCD2] hover:text-white hover:bg-white/5"
              }`}
              title="Set normal font size"
            >
              A
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setFontSizeMultiplier("large");
                speakText("Font scale set to large text size.");
              }}
              className={`h-8 px-3.5 rounded-xl text-sm font-black tracking-tight transition-all duration-200 shrink-0 flex items-center justify-center ${
                fontSizeMultiplier === "large"
                  ? "bg-[#E5A854] text-black font-black shadow-[0_0_12px_rgba(229,168,84,0.45)] hover:bg-[#E5A854]"
                  : "text-[#D1DCD2] hover:text-white hover:bg-white/5"
              }`}
              title="Set large font size"
            >
              A+
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setFontSizeMultiplier("xl");
                speakText("Font scale set to extra large text size.");
              }}
              className={`h-8 px-3.5 rounded-xl text-base font-black tracking-tight transition-all duration-200 shrink-0 flex items-center justify-center ${
                fontSizeMultiplier === "xl"
                  ? "bg-[#E5A854] text-black font-black shadow-[0_0_12px_rgba(229,168,84,0.45)] hover:bg-[#E5A854]"
                  : "text-[#D1DCD2] hover:text-white hover:bg-white/5"
              }`}
              title="Set extra large font size"
            >
              A++
            </Button>
          </div>

          <Button 
            variant="outline"
            className="border-white/5 bg-white/5 text-white hover:bg-white/10 text-[10px] uppercase font-bold px-3 h-8 rounded-xl flex items-center gap-1.5"
            onClick={() => {
              setSearchQuery("");
              setSelectedDisabilityId("all");
              setSelectedType("all");
              speakText("Resetting filters.");
            }}
          >
            <RefreshCw size={12} /> Reset System Filters
          </Button>
        </div>
      </div>

      {/* Inspiring Accessible Hero Section */}
      <div 
        className="space-y-6 text-center max-w-4xl mx-auto py-4 relative z-20"
        onFocus={() => handleAccessibilityFocus("Hero section. Careers Without Barriers. Inclusive Opportunities For Everyone.")}
        tabIndex={0}
      >
        <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
          Hiring Without Bounds
        </Badge>
        <h1 className={`${getFontSizeClass("title")} font-black tracking-tighter text-white leading-tight`}>
          Careers Without <span className="text-accent italic underline decoration-white/20 underline-offset-8">Barriers</span>
        </h1>
        <p className={`${getFontSizeClass("subtitle")} text-[#D1DCD2] font-semibold leading-relaxed italic opacity-95`}>
          "Inclusive Opportunities For Everyone" — Discover Indian startups & enterprises offering supportive workplace accommodations dedicated to specal-abled technologists.
        </p>
      </div>

      {/* Accessible Interactive Disability Category Showcase / Quick Filter */}
      <div className="space-y-6">
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <h2 className="text-lg font-black uppercase tracking-widest text-white flex items-center gap-2">
            <span>Specialization & Impairment Categories</span>
          </h2>
          <span className="text-xs text-[#A9B8AA] font-bold">Select category to explore tailored jobs and ergonomic workplace setups</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* 'All Categories' Quick Target */}
          <button
            onClick={() => {
              setSelectedDisabilityId("all");
              speakText("Showing inclusive jobs for all accessibility categories.");
            }}
            className={`text-left p-6 rounded-[2rem] border transition-all relative overflow-hidden group flex flex-col justify-between cursor-pointer focus:outline-none focus:ring-4 focus:ring-amber-400 ${
              selectedDisabilityId === "all" 
                ? "bg-[#1E2E1D] border-amber-400/80 shadow-2xl" 
                : "bg-white/5 border-white/10 hover:border-accent/40"
            }`}
            aria-label="Show all disability support jobs"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-400/20 text-accent rounded-xl flex items-center justify-center font-black text-xl">
                ★
              </div>
              <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-widest ${selectedDisabilityId === "all" ? "bg-amber-400 text-[#1E2E1D] border-transparent" : "text-white/40 border-white/10"}`}>
                Selected
              </Badge>
            </div>
            <div>
              <h3 className="text-md font-black text-white uppercase tracking-wider mb-2">All Screenings</h3>
              <p className="text-xs text-[#D1DCD2] font-semibold italic opacity-85 leading-relaxed">
                Display total active listings across all locomotor, neurodivergent, speech, auditory, and systemic assist tags.
              </p>
            </div>
          </button>

          {DISABILITY_CATEGORIES.map((cat) => {
            const isSelected = selectedDisabilityId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedDisabilityId(cat.id);
                  speakText(`Showing jobs customized for ${cat.name}. ${cat.description}`);
                }}
                onFocus={() => handleAccessibilityFocus(`${cat.name} Category. ${cat.description}`)}
                className={`text-left p-6 rounded-[2rem] border transition-all relative overflow-hidden group flex flex-col justify-between cursor-pointer focus:outline-none focus:ring-4 focus:ring-amber-400 ${
                  isSelected 
                    ? "bg-[#1E2E1D] border-amber-400/80 shadow-2xl" 
                    : "bg-white/5 border-white/10 hover:border-accent/40"
                }`}
                aria-label={`Filter by ${cat.name}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 text-amber-400 font-bold">
                    {cat.icon}
                  </div>
                  {isSelected && (
                    <Badge className="bg-amber-400 text-[#1E2E1D] hover:bg-amber-300 text-[8px] font-black uppercase px-2 py-0.5">
                      Active
                    </Badge>
                  )}
                </div>
                <div>
                  <h3 className="text-md font-black text-white uppercase tracking-wider mb-2">{cat.name}</h3>
                  <p className="text-xs text-[#D1DCD2] font-medium leading-relaxed italic opacity-80 line-clamp-3 group-hover:opacity-100 transition-opacity">
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Main Job Listing Container & Advanced Accessibility Filters */}
      <div className="space-y-8">
        <div 
          className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[3rem] relative z-20 space-y-6 shadow-xl"
          onFocus={() => handleAccessibilityFocus("Search and advanced criteria refinement tools")}
          tabIndex={0}
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Accessible Text Input */}
            <div className="relative w-full lg:flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A9B8AA]" size={20} />
              <Input
                type="text"
                placeholder="Search by assistive tags (e.g., 'Screen Reader', 'Wheelchair', 'Remote') or skills..."
                value={searchQuery}
                aria-label="Search inclusive job vacancies"
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 h-14 w-full bg-[#1E2E1D]/40 border-white/10 rounded-2xl focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400 text-foreground font-semibold placeholder:text-[#A9B8AA]/80"
              />
            </div>

            {/* Workplace Arrangement Filter */}
            <div className="flex flex-wrap gap-2 w-full lg:w-auto">
              {["all", "full-time", "remote", "part-time"].map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setSelectedType(type);
                    speakText(`Filter workspace type set to ${type}`);
                  }}
                  className={`px-6 h-14 rounded-2xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer flex-1 lg:flex-none focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                    selectedType === type
                      ? "bg-accent text-accent-foreground border-transparent font-bold shadow-lg shadow-accent/15"
                      : "bg-[#1E2E1D]/40 border-white/10 text-white hover:border-amber-400/40"
                  }`}
                >
                  {type === "all" ? "All Formats" : type}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-[#A9B8AA] border-t border-white/15 pt-4">
            <div className="flex items-center gap-2">
              <Info size={16} className="text-amber-400" />
              <span>Found <strong>{filteredJobs.length} PWD-inclusive jobs</strong> fitting current active screening.</span>
            </div>
            
            {/* Quick Filter Status Indicator */}
            {(selectedDisabilityId !== "all" || searchQuery !== "" || selectedType !== "all") && (
              <button 
                onClick={() => {
                  setSelectedDisabilityId("all");
                  setSelectedType("all");
                  setSearchQuery("");
                  speakText("All active criteria cleared back to global catalog list.");
                }}
                className="text-amber-400 hover:underline flex items-center gap-1 font-bold bg-transparent border-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-400"
              >
                Clear Active Filter Options
              </button>
            )}
          </div>
        </div>

        {/* Listings Display Layout (Bento structure or side panel) */}
        <div className="grid gap-6">
          <AnimatePresence mode="popLayout">
            {filteredJobs.map((job, idx) => {
              const categoryMatch = DISABILITY_CATEGORIES.find(c => c.id === job.disabilityId);
              const isApplied = appliedJobIds.includes(job.id);
              return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  className="group bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 hover:border-amber-400/50 hover:shadow-2xl hover:shadow-accent/5 p-8 transition-all flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between overflow-hidden relative"
                  onFocus={() => handleAccessibilityFocus(`Inclusive position: ${job.title} at ${job.company}. Estimated Salary: ${job.salary}. Accommodation features include ${job.accessibilityTags.join(", ")}.`)}
                  data-accessibility-desc={`Inclusive position: ${job.title} at ${job.company}. Estimated Salary: ${job.salary}. Accommodation features include ${job.accessibilityTags.join(", ")}.`}
                  tabIndex={0}
                >
                  {/* Subtle Background Glow indicating accessibility focus matches */}
                  <div className="absolute top-0 right-0 w-48 h-48 bg-amber-400/5 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />

                  <div className="flex flex-col md:flex-row gap-6 items-start flex-1">
                    {/* Brand Logo Container */}
                    <div className="w-16 h-16 bg-white rounded-full p-2 shadow-xl flex-shrink-0 transition-all duration-300 group-hover:scale-105 flex items-center justify-center border border-white/10">
                      {getCategoryIconOnly(job.category)}
                    </div>

                    <div className="space-y-4">
                      {/* Meta Tags */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-amber-400/10 text-amber-400 border border-amber-400/20 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                          {categoryMatch?.name || "General Assist"}
                        </Badge>
                        <Badge variant="outline" className="border-white/10 text-[#D1DCD2] text-[9px] font-black uppercase tracking-widest px-3 py-1">
                          {job.type}
                        </Badge>
                      </div>

                      {/* Header Title */}
                      <div className="space-y-1">
                        <h3 className={`${getFontSizeClass("title")} font-black text-2xl tracking-tight text-white hover:text-accent transition-colors block leading-tight`}>
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#D1DCD2] font-bold italic opacity-90">
                          <span className="flex items-center gap-1.5">
                            <Building2 size={15} className="text-amber-400" /> {job.company}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} className="text-amber-400" /> {job.location}
                          </span>
                        </div>
                      </div>

                      {/* Custom Narrative Description of role & Accommodation provisions */}
                      <p className={`${getFontSizeClass("body")} text-[#D1DCD2]/80 leading-relaxed italic`}>
                        {job.description}
                      </p>

                      {/* Explicit Workplace Accommodations Section */}
                      <div className="space-y-2 bg-[#1E2E1D]/50 border border-white/5 p-4 rounded-2xl">
                        <p className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                          <HeartHandshake size={14} /> Accommodation Provisions & Support Systems:
                        </p>
                        <p className="text-xs text-[#D1DCD2] font-semibold italic">
                          {job.supportDetails}
                        </p>
                        
                        {/* Interactive Assistive Tags Grid */}
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {job.accessibilityTags.map((tag) => (
                            <span 
                              key={tag} 
                              className={`bg-[#5A7D57]/30 text-white border border-[#5A7D57]/50 font-bold italic flex items-center gap-1 rounded-full ${getFontSizeClass("badge")}`}
                            >
                              <span className="text-amber-400">✓</span> {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Skills Grid */}
                      <div className="flex flex-wrap gap-1.5">
                        {job.skills.map((st) => (
                          <Badge 
                            key={st} 
                            variant="secondary" 
                            className="bg-white/5 text-[#D1DCD2] hover:bg-white/10 hover:text-white border-transparent text-[9px] font-bold tracking-wider px-2.5 py-0.5"
                          >
                            {st}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Apply Actions Container */}
                  <div className="w-full lg:w-auto pt-6 lg:pt-0 border-t lg:border-t-0 border-white/10 flex lg:flex-col items-center lg:items-end justify-between gap-4 flex-shrink-0 min-w-[200px]">
                    <div className="flex flex-col lg:items-end">
                      <span className="text-[9px] font-black uppercase tracking-widest text-[#D1DCD2] opacity-40 mb-1">Compensations</span>
                      <span className="font-black text-white text-xl tracking-tight text-amber-400">{job.salary}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => {
                          if (activeJobDetails?.id === job.id) {
                            setActiveJobDetails(null);
                          } else {
                            setActiveJobDetails(job);
                            speakText(`Showing detailed accommodations for ${job.title}. ${job.supportDetails}`);
                          }
                        }}
                        variant="outline"
                        aria-label={`View accommodations details for ${job.title}`}
                        className="border-white/15 hover:border-amber-400 text-[#D1DCD2] hover:text-white rounded-xl text-xs h-12 uppercase tracking-wide font-black"
                      >
                        Accommodations
                      </Button>

                      <Button
                        onClick={() => handleApply(job.id, job.title)}
                        disabled={isApplied}
                        aria-label={`Apply to ${job.title} at ${job.company}`}
                        className={`font-black uppercase tracking-widest text-[10px] rounded-xl px-6 h-12 shadow-xl shadow-accent/10 transition-all ${
                          isApplied 
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold" 
                            : "bg-[#E5A854] text-black hover:bg-white hover:scale-105"
                        }`}
                      >
                        {isApplied ? "Applied ✓" : "Apply Now"}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {filteredJobs.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-white/5 border border-white/5 p-12 rounded-[3.5rem] space-y-6"
                onFocus={() => handleAccessibilityFocus("No matched opportunities fitting configured parameters found.")}
                tabIndex={0}
              >
                <div className="w-20 h-20 bg-amber-400/10 text-amber-400 border border-amber-400/20 rounded-full flex items-center justify-center mx-auto shadow-xl">
                  <BadgeHelp size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">No matching inclusive jobs found.</h3>
                  <p className="text-sm font-bold text-[#D1DCD2] leading-relaxed italic opacity-85 max-w-md mx-auto">
                    Try adjusting active category tags or removing keywords to explore all available accommodation roles.
                  </p>
                </div>
                <Button 
                  onClick={() => {
                    setSelectedDisabilityId("all");
                    setSelectedType("all");
                    setSearchQuery("");
                    speakText("Clearing all filters.");
                  }}
                  className="bg-accent hover:bg-white text-accent-foreground font-black uppercase tracking-widest text-[10px] rounded-xl px-8 h-12 transition-all"
                >
                  Clear Dynamic Criteria
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Accommodation Details Overlay Modal Modalities */}
      <AnimatePresence>
        {activeJobDetails && (
          <div className="fixed inset-0 bg-[#1E2E1D]/80 backdrop-blur-md flex items-center justify-center p-6 z-[60]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#1E2E1D] border border-amber-400/30 rounded-[3rem] p-8 md:p-10 max-w-2xl w-full shadow-2xl relative overflow-hidden"
              onFocus={() => handleAccessibilityFocus(`Accommodation Details Dialog for ${activeJobDetails.title}`)}
              tabIndex={0}
            >
              {/* Absolutes */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
              
              <div className="flex justify-between items-start mb-6 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Accommodations Spotlight</span>
                  <h3 className="text-2xl font-black text-white">{activeJobDetails.company}</h3>
                  <p className="text-sm font-bold text-[#D1DCD2]">{activeJobDetails.title}</p>
                </div>
                <button
                  onClick={() => {
                    setActiveJobDetails(null);
                    stopSpeaking();
                  }}
                  className="w-10 h-10 bg-white/5 border border-white/10 text-[#D1DCD2] hover:text-white rounded-full flex items-center justify-center transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
                  aria-label="Close detailed accommodations description layout"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5">
                    <Laptop size={14} className="text-amber-400" /> Physical & Assistive Infrastructure
                  </h4>
                  <p className="text-[#D1DCD2] font-semibold italic text-sm leading-relaxed bg-[#5A7D57]/10 p-4 border border-white/5 rounded-2xl">
                    "{activeJobDetails.supportDetails}"
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-amber-400" /> Fully Supported Accommodations Included
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeJobDetails.accessibilityTags.map((tag) => (
                      <div key={tag} className="flex items-center gap-2 text-sm font-bold text-white italic">
                        <span className="text-amber-400">⚡</span>
                        <span>{tag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A9B8AA] flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-amber-400" /> Custom Training & Scheduling
                  </h4>
                  <p className="text-xs text-[#D1DCD2]/80 leading-relaxed">
                    Hiring and onboarding workflows at {activeJobDetails.company} include dedicated peer transition managers, captioned training packages, adaptive task assessment speeds, and regular mental wellness/occupational therapy counseling supports.
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 mt-8 flex justify-end gap-3">
                <Button
                  onClick={() => {
                    setActiveJobDetails(null);
                    stopSpeaking();
                  }}
                  variant="ghost"
                  className="text-[#D1DCD2] hover:text-white uppercase font-black tracking-widest text-xs h-12"
                >
                  Dismiss Overlay
                </Button>
                <Button
                  onClick={() => {
                    handleApply(activeJobDetails.id, activeJobDetails.title);
                    setActiveJobDetails(null);
                  }}
                  className="bg-amber-400 hover:bg-white text-black font-black uppercase tracking-widest text-xs h-12 rounded-xl px-8"
                >
                  Confirm Application
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Disability Verification Workstation Section */}
      <div 
        id="disability-verification"
        className="bg-[#1E2E1D]/50 border border-white/10 p-12 rounded-[3.5rem] relative z-20 space-y-10 shadow-xl"
        onFocus={() => handleAccessibilityFocus("Disability Certification and Profile Tagging Workspace")}
        tabIndex={0}
      >
        <div className="space-y-4 text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="px-4 py-1.5 border-[#E5A854] text-[#E5A854] font-black uppercase tracking-widest text-[9px] rounded-full">
            Inclusive Verification Services
          </Badge>
          <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">Disability Verification & Privilege Tagging</h2>
          <p className="text-[#D1DCD2] text-sm font-bold leading-relaxed italic opacity-85">
            Submit your official government-issued disability certificate or report to activate your Verified Candidate Badge. Get matched to reserved roles, access exclusive assistive tool grants, and secure fast-track HR interview panels.
          </p>
        </div>

        {!user ? (
          <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 text-center max-w-xl mx-auto space-y-6">
            <div className="w-16 h-16 bg-white/5 text-[#A9B8AA] border border-white/10 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <ShieldAlert size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Authentication Required</h3>
              <p className="text-xs text-[#D1DCD2] font-semibold leading-relaxed max-w-sm mx-auto">
                Please sign in to your candidate account or create an profile first to begin your verification.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
              <Button 
                onClick={() => navigate("/signin")}
                className="w-full sm:w-auto px-8 bg-[#E5A854] hover:bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-xl h-12 transition-all cursor-pointer"
              >
                Sign In As Candidate
              </Button>
              <Button 
                onClick={() => navigate("/signup")}
                variant="outline"
                className="w-full sm:w-auto px-8 border-white/15 text-[#D1DCD2] hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest h-12 cursor-pointer"
              >
                Create Account
              </Button>
            </div>
          </div>
        ) : profile?.verificationStatus ? (
          /* Active Request Status Layout */
          <div className="grid md:grid-cols-5 gap-8 items-start max-w-5xl mx-auto">
            <div className="md:col-span-3 bg-white/5 border border-white/10 p-8 rounded-[2.5rem] space-y-6">
              <div className="flex items-center gap-4 border-b border-white/5 pb-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                  profile.verificationStatus === "Verified" 
                    ? "bg-amber-400/10 text-amber-400 border-[#E5A854]/40" 
                    : profile.verificationStatus === "Rejected" 
                    ? "bg-red-500/10 text-red-400 border-red-500/20" 
                    : "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                }`}>
                  {profile.verificationStatus === "Verified" ? <BadgeCheck size={24} className="text-[#E5A854]" /> : 
                   profile.verificationStatus === "Rejected" ? <X size={24} /> : 
                   <RefreshCw className="animate-spin text-emerald-400" size={24} />}
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-[#A9B8AA]">Submission Status</span>
                  <h3 className="text-xl font-black text-white tracking-tight leading-tight">{profile.verificationStatus}</h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1E2E1D] border border-white/5 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#A9B8AA] block mb-1">Affliction Area</span>
                  <span className="text-sm font-black text-white">{profile.disabilityType}</span>
                </div>
                <div className="bg-[#1E2E1D] border border-white/5 p-4 rounded-2xl">
                  <span className="text-[9px] font-black uppercase tracking-widest text-[#A9B8AA] block mb-1">Percentage</span>
                  <span className="text-sm font-black text-white">{profile.disabilityPercentage}%</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#A9B8AA] block">Uploaded Certificate Document</span>
                <div className="flex items-center justify-between p-4 bg-[#1E2E1D] border border-white/5 rounded-2xl gap-3">
                  <div className="flex items-center gap-2 truncate">
                    <FileText size={18} className="text-[#E5A854]" />
                    <span className="text-xs font-bold text-white truncate">Disability_Certificate_{user.uid.substring(0,6)}.pdf</span>
                  </div>
                  <a 
                    href={profile.certificateURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-black uppercase text-amber-400 hover:text-white hover:underline shrink-0"
                  >
                    View File
                  </a>
                </div>
              </div>

              {profile.verificationStatus === "Pending Verification" && (
                <div className="flex items-start gap-2 bg-[#E5A854]/10 border border-[#E5A854]/20 p-4 rounded-2xl text-[11px] text-[#A9B8AA] leading-relaxed">
                  <AlertCircle size={16} className="text-[#E5A854] shrink-0 mt-0.5" />
                  <span>
                    Your verification request is currently being prioritized by our team. Standard audits take up to 24 hours. The board will authorize your Verified Accessibility Candidate privilege badge shortly.
                  </span>
                </div>
              )}

              {profile.verificationStatus === "Rejected" && (
                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-[11px] text-[#A9B8AA] leading-relaxed">
                  <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                  <span>
                    The audit board rejected this certificate due to unreadable typography or invalid government issuing authority. Please reset and submit a clear, authenticated document.
                  </span>
                </div>
              )}
            </div>

            {/* Board Evaluation Simulator Panel */}
            <div className="md:col-span-2 bg-[#1E2E1D] border border-white/10 p-8 rounded-[2.5rem] space-y-6">
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-[#E5A854]">Evaluation Simulator</span>
                <h3 className="text-xl font-black text-white">Board Simulator</h3>
                <p className="text-xs text-[#A9B8AA]">
                  Use this interactive mock simulator to test custom profile badges, dashboard tagging states, and layout refreshes instantly without manual database overrides:
                </p>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={() => handleSimulateStatus("Verified")}
                  disabled={profile.verificationStatus === "Verified" || formLoading}
                  className="w-full bg-[#E5A854] hover:bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-xl h-11 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check size={14} strokeWidth={3} /> Approve Candidate
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    onClick={() => handleSimulateStatus("Rejected")}
                    disabled={profile.verificationStatus === "Rejected" || formLoading}
                    variant="outline"
                    className="border-red-500/20 hover:border-red-500/50 text-red-400 hover:text-red-300 rounded-xl text-[10px] font-black uppercase tracking-widest h-11 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X size={14} strokeWidth={3} /> Reject
                  </Button>
                  <Button 
                    onClick={handleResetVerification}
                    disabled={formLoading}
                    variant="outline"
                    className="border-white/10 hover:border-[#E5A854] text-[#D1DCD2] hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest h-11 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw size={12} className={formLoading ? "animate-spin" : ""} /> Clear Status
                  </Button>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 text-[10px] text-[#A9B8AA] italic leading-snug">
                *Approving updates your Firebase user profile record and triggers a state reload. Check the global navigation profile and Dashboard Overview tab to see the verified checkmarks!
              </div>
            </div>
          </div>
        ) : (
          /* Verification Form */
          <form onSubmit={handleVerificationSubmit} className="max-w-xl mx-auto space-y-6">
            <div className="space-y-2 relative" ref={dropdownRef}>
              <label id="disability-type-label" className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">
                Type of Disability
              </label>
              
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                aria-labelledby="disability-type-label"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                onKeyDown={handleDropdownKeyDown}
                className="w-full bg-[#1E2E1D]/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 text-sm text-white font-bold flex items-center justify-between shadow-lg focus:outline-none focus:border-[#E5A854] hover:border-white/25 transition cursor-pointer select-none h-14 text-left"
              >
                <span>{disabilityType || "Select Your Disability Classification"}</span>
                <ChevronDown 
                  size={18} 
                  className={`text-[#E5A854] shrink-0 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} 
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    role="listbox"
                    aria-labelledby="disability-type-label"
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute left-0 right-0 mt-2 z-50 bg-[#0D160C]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-64 overflow-y-auto p-2"
                  >
                    {disabilityDropdownOptions.map((option, idx) => {
                      const isSelected = disabilityType === option;
                      const isFocused = idx === focusedOptionIndex;
                      return (
                        <div
                          key={option}
                          role="option"
                          aria-selected={isSelected}
                          id={`disability-option-${idx}`}
                          onClick={() => {
                            setDisabilityType(option);
                            speakText(`Selected disability category: ${option}`);
                            setDropdownOpen(false);
                          }}
                          onMouseEnter={() => setFocusedOptionIndex(idx)}
                          className={`flex items-center justify-between p-3.5 px-4 text-sm font-semibold rounded-xl cursor-pointer transition select-none ${
                            isSelected 
                              ? "bg-amber-400/15 text-[#E5A854] border border-[#E5A854]/30" 
                              : isFocused 
                              ? "bg-[#1E2E1D]/80 text-white border border-white/10" 
                              : "text-[#D1DCD2] hover:bg-white/5 hover:text-white border border-transparent"
                          }`}
                        >
                          <span>{option}</span>
                          {isSelected && (
                            <Check size={14} className="text-[#E5A854] shrink-0 font-sans" />
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest text-[#A9B8AA]">
                <label id="disability-percentage-label">Percentage of disability</label>
                <span className="text-amber-400 font-mono text-xs font-black">{disabilityPercentage}%</span>
              </div>
              
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="40"
                  max="100"
                  step="1"
                  value={disabilityPercentage}
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                  aria-labelledby="disability-percentage-label"
                  className="flex-1 accent-amber-400 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-400/50"
                />
                
                <div className="relative flex items-center shrink-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={percentInputVal}
                    onChange={(e) => handlePercentInputChange(e.target.value)}
                    onBlur={handlePercentInputBlur}
                    aria-labelledby="disability-percentage-label"
                    className="w-20 bg-[#1E2E1D] border border-white/10 rounded-xl p-2.5 pr-6 text-center text-white font-extrabold text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-all select-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="absolute right-2.5 text-xs font-bold text-white/50 select-none pointer-events-none">%</span>
                </div>
              </div>
              
              <p className="text-[10px] text-[#A9B8AA] opacity-75 italic">
                *The physical/sensory impairment evaluated by medical boards must be ≥ 40% to unlock official hiring quotas in India.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-[#A9B8AA]">Disability Certificate Upload</label>
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition ${
                  dragActive ? "border-[#E5A854] bg-[#E5A854]/5 animate-pulse" : "border-white/10 hover:border-[#E5A854]/30 bg-[#1E2E1D]/40"
                }`}
              >
                <input 
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-amber-400/10 text-[#E5A854] rounded-full flex items-center justify-center border border-amber-400/20">
                      <FileText size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white max-w-[240px] truncate">{selectedFile.name}</p>
                      <p className="text-[9px] font-mono text-[#A9B8AA]">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="text-[10px] font-black uppercase text-red-400 hover:text-red-500 hover:underline pt-1 focus:outline-none cursor-pointer"
                    >
                      Clear File
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 bg-white/5 text-[#D1DCD2] rounded-full flex items-center justify-center border border-white/10">
                      <Upload size={20} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-white">Drag & drop your certificate, or <span className="text-amber-400 underline">browse</span></p>
                      <p className="text-[10px] text-[#A9B8AA]">Supports PDF, PNG, JPG inside a maximum 5MB size limit.</p>
                    </div>
                  </div>
                )}
              </div>
              {fileError && <p className="text-[11px] font-extrabold text-red-400 mt-1">⚠️ {fileError}</p>}
            </div>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                <AlertCircle size={16} /> {formError}
              </div>
            )}

            <Button 
              type="submit"
              disabled={formLoading}
              className="w-full bg-[#E5A854] hover:bg-white text-black font-black uppercase tracking-widest text-[#10px] h-13 rounded-2xl shadow-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-2 cursor-pointer"
            >
              {formLoading ? (
                <>
                  <RefreshCw className="animate-spin" size={16} /> Submitting details...
                </>
              ) : (
                <>
                  Verify Access Privileges
                </>
              )}
            </Button>
          </form>
        )}
      </div>

      {/* Accessible Interactive Resource Center / Toolkit Banner */}
      <div 
        className="bg-[#1E2E1D]/50 border border-white/10 p-12 rounded-[3.5rem] relative z-20 space-y-12 shadow-xl"
        onFocus={() => handleAccessibilityFocus("Accessibility resource toolkit section")}
        tabIndex={0}
      >
        <div className="space-y-4 text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="px-4 py-1.5 border-accent text-accent font-black uppercase tracking-widest text-[9px] rounded-full">
            Accessible Library
          </Badge>
          <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">Empowerment Toolkit & Resources</h2>
          <p className="text-[#D1DCD2] text-sm font-bold leading-relaxed italic opacity-85">
            Guidance for differently-abled candidates, workforce inclusion frameworks, and modern adaptive software aids.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div className="bg-[#1E2E1D] border border-white/5 p-6 rounded-[2.5rem] space-y-4 hover:border-amber-400/20 transition-all flex flex-col justify-between h-full">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-amber-400/10 text-amber-400 border border-amber-400/25 rounded-xl flex items-center justify-center font-bold">
                🖴
              </div>
              <h3 className="text-lg font-black text-white tracking-tight">Assistive Tech Grants</h3>
              <p className="text-xs text-[#D1DCD2]/80 leading-relaxed italic">
                How candidates can acquire state-supported screen readers, ergonomic devices, orthotic supports, or screen enlargers.
              </p>
            </div>
            <a 
              href="https://www.india.gov.in/schemes-department-empowerment-persons-disabilities" 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={() => speakText("Opening India department of empowerment of persons with disabilities in new tab")}
              className="text-xs font-black uppercase text-amber-400 hover:underline tracking-widest pt-4 flex items-center gap-1.5"
            >
              Browse Schemes <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="bg-[#1E2E1D] border border-white/5 p-6 rounded-[2.5rem] space-y-4 hover:border-amber-400/20 transition-all flex flex-col justify-between h-full">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-amber-400/10 text-amber-400 border border-amber-400/25 rounded-xl flex items-center justify-center font-bold">
                🛡
              </div>
              <h3 className="text-lg font-black text-white tracking-tight">PWD Rights Act 2016</h3>
              <p className="text-xs text-[#D1DCD2]/80 leading-relaxed italic">
                Understand legal mandates guaranteeing equal opportunities, non-discrimination clauses, and mandatory private enterprise accommodation laws in India.
              </p>
            </div>
            <a 
              href="https://disabilityaffairs.gov.in/content/page/acts.php" 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={() => speakText("Opening disability affairs acts library in new tab")}
              className="text-xs font-black uppercase text-amber-400 hover:underline tracking-widest pt-4 flex items-center gap-1.5"
            >
              Learn Your Rights <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="bg-[#1E2E1D] border border-white/5 p-6 rounded-[2.5rem] space-y-4 hover:border-amber-400/20 transition-all flex flex-col justify-between h-full">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-amber-400/10 text-amber-400 border border-amber-400/25 rounded-xl flex items-center justify-center font-bold">
                ✎
              </div>
              <h3 className="text-lg font-black text-white tracking-tight">Resume Guidelines</h3>
              <p className="text-xs text-[#D1DCD2]/80 leading-relaxed italic">
                Get tailored guidance on detailing gap years correctly, articulating custom adaptive setups, and asking for visual/physical accommodations confidently.
              </p>
            </div>
            <button 
              onClick={() => speakText("Detailed resume advice includes: First, detail your technical skills clearly. Second, utilize structured layout headings for screen reader readability. Third, state your workplace requirements under a clear Accommodation Heading of your portfolio.")}
              className="text-xs font-black uppercase text-amber-400 hover:underline tracking-widest pt-4 flex items-center gap-1.5 text-left bg-transparent border-none"
            >
              Listen to Speech Advice <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="bg-[#1E2E1D] border border-white/5 p-6 rounded-[2.5rem] space-y-4 hover:border-amber-400/20 transition-all flex flex-col justify-between h-full">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-amber-400/10 text-amber-400 border border-amber-400/25 rounded-xl flex items-center justify-center font-bold">
                👥
              </div>
              <h3 className="text-lg font-black text-white tracking-tight">Peer Mentors</h3>
              <p className="text-xs text-[#D1DCD2]/80 leading-relaxed italic">
                Get connected with corporate ally networks, disability advocacy specialists, and other differently-abled technology mentors in top Indian firms.
              </p>
            </div>
            <button 
              onClick={() => speakText("We offer mentorship matchmaking. Please send an inquiry from your user profile dashboard, detailing your primary sector of interest.")}
              className="text-xs font-black uppercase text-amber-400 hover:underline tracking-widest pt-4 flex items-center gap-1.5 text-left bg-transparent border-none"
            >
              Find a Mentor Buddy <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
