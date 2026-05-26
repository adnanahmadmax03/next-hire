import { Briefcase, Heart, Bell, User, Menu, X, Search, LogOut } from "lucide-react";
import * as React from "react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Find Jobs", href: "/jobs" },
    { name: "Inclusive Jobs", href: "/inclusive-jobs" },
    { name: "Companies", href: "/companies" },
    { name: "Categories", href: "/categories" },
  ];

  const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsOpen(false);
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
        scrolled 
          ? "bg-[#1E2E1D]/70 backdrop-blur-lg border-white/10 py-3 shadow-2xl" 
          : "bg-transparent border-transparent py-6"
      )}
    >
      <div className="container mx-auto px-6 md:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group" onClick={() => setIsOpen(false)}>
            <div className="bg-accent text-accent-foreground p-2 rounded-xl transition-transform group-hover:scale-105 shadow-lg shadow-accent/20">
              <Briefcase size={22} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              Next<span className="text-accent underline decoration-white/20 underline-offset-4">Hire</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={(e) => handleNavLinkClick(e, link.href)}
                className={cn(
                  "text-sm font-bold uppercase tracking-widest transition-all hover:text-accent",
                  location.pathname === link.href ? "text-accent border-b-2 border-accent pb-1" : "text-[#D1DCD2] hover:translate-y-[-1px]"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-3 bg-[#1E2E1D]/80 hover:bg-[#1E2E1D]/90 border border-white/10 px-4 py-2 rounded-full cursor-pointer transition-all active:scale-95 focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-primary/20 border-2 border-accent flex items-center justify-center relative">
                    {profile?.photoUrl ? (
                      <img src={profile.photoUrl} alt={profile.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="text-xs font-black text-accent">{profile?.fullName?.charAt(0) || user.email?.charAt(0)}</span>
                    )}
                  </div>
                  <span className="text-sm font-extrabold text-white max-w-[120px] truncate flex items-center gap-1">
                    {profile?.fullName || user.displayName || "User"}
                    {profile?.verificationStatus === "Verified" && (
                      <span className="text-[#E5A854] shrink-0 font-sans" title="Verified Accessibility Candidate">✔</span>
                    )}
                  </span>
                </button>

                <AnimatePresence>
                  {showDropdown && (
                    <>
                      {/* Invisible backdrop */}
                      <div 
                        className="fixed inset-0 z-40 cursor-default" 
                        onClick={() => setShowDropdown(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="absolute right-0 mt-3 w-64 bg-[#1E2E1D] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-2 backdrop-blur-xl bg-opacity-95"
                      >
                        <div className="px-5 py-4 border-b border-white/5 space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-wider text-accent leading-none">Logged in as</p>
                          <div className="flex items-center gap-1 flex-wrap">
                            <p className="text-sm font-bold text-white truncate max-w-[140px]">{profile?.fullName || "User"}</p>
                            {profile?.verificationStatus === "Verified" && (
                              <span className="text-[8px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-90">
                                Verified ✔
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#A9B8AA] truncate">{user.email}</p>
                        </div>
                        <div className="p-2 space-y-1">
                          {user.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com" ? (
                            <button
                              onClick={() => {
                                  setShowDropdown(false);
                                  navigate("/admin");
                              }}
                              className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold text-[#D1DCD2] hover:bg-white/5 hover:text-white transition-all flex items-center gap-2.5"
                            >
                              <Briefcase size={16} className="text-accent" />
                              Admin Panel
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setShowDropdown(false);
                                  navigate("/dashboard?tab=overview");
                                }}
                                className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold text-[#D1DCD2] hover:bg-white/5 hover:text-white transition-all flex items-center gap-2.5"
                              >
                                <Briefcase size={16} className="text-accent" />
                                Dashboard Overview
                              </button>
                              <button
                                onClick={() => {
                                  setShowDropdown(false);
                                  navigate("/dashboard?tab=profile");
                                }}
                                className="w-full text-left px-4 py-3 rounded-xl text-sm font-bold text-[#D1DCD2] hover:bg-white/5 hover:text-white transition-all flex items-center gap-2.5"
                              >
                                <User size={16} className="text-accent" />
                                Edit Profile
                              </button>
                            </>
                          )}
                          <hr className="border-white/5 my-1.5" />
                          <button
                            onClick={async () => {
                              setShowDropdown(false);
                              await signOut(auth);
                              navigate("/");
                            }}
                            className="w-full text-left px-4 py-3 rounded-xl text-sm font-extrabold text-red-400 hover:bg-red-500/10 transition-all flex items-center gap-2.5"
                          >
                            <LogOut size={16} />
                            Log Out
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/signin">
                <Button variant="ghost" className="text-sm font-bold uppercase tracking-widest text-[#D1DCD2] hover:text-white hover:bg-transparent">
                  Sign In
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background border-b border-border overflow-hidden"
          >
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={cn(
                    "text-lg font-bold uppercase tracking-widest text-[#D1DCD2] hover:text-white transition-colors",
                    location.pathname === link.href && "text-accent"
                  )}
                  onClick={(e) => handleNavLinkClick(e, link.href)}
                >
                  {link.name}
                </Link>
              ))}
              <hr className="border-border" />
              {user ? (
                <div className="flex flex-col gap-4">
                  <div className="px-1 py-1">
                    <p className="text-[10px] font-black uppercase tracking-wider text-accent leading-none mb-1">Signed in as</p>
                    <p className="text-md font-bold text-white truncate">{profile?.fullName || "User"}</p>
                    <p className="text-xs text-[#A9B8AA] truncate">{user.email}</p>
                  </div>
                  {user.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com" ? (
                    <Link 
                      to="/admin" 
                      onClick={() => setIsOpen(false)}
                      className="text-lg font-bold uppercase tracking-widest text-[#D1DCD2] hover:text-white flex items-center gap-2"
                    >
                      <Briefcase size={18} className="text-accent" /> Admin Panel
                    </Link>
                  ) : (
                    <>
                      <Link 
                        to="/dashboard?tab=overview" 
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-bold uppercase tracking-widest text-[#D1DCD2] hover:text-white flex items-center gap-2"
                      >
                        <Briefcase size={18} className="text-accent" /> Dashboard
                      </Link>
                      <Link 
                        to="/dashboard?tab=profile" 
                        onClick={() => setIsOpen(false)}
                        className="text-lg font-bold uppercase tracking-widest text-[#D1DCD2] hover:text-white flex items-center gap-2"
                      >
                        <User size={18} className="text-accent" /> Edit Profile
                      </Link>
                    </>
                  )}
                  <button 
                    onClick={async () => {
                      setIsOpen(false);
                      await signOut(auth);
                      navigate("/");
                    }}
                    className="text-lg font-bold uppercase tracking-widest text-red-400 hover:text-red-300 text-left flex items-center gap-2"
                  >
                    <LogOut size={18} /> Log Out
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/signin" onClick={() => setIsOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-[#D1DCD2] hover:text-white hover:bg-white/5 font-bold uppercase tracking-widest">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setIsOpen(false)}>
                    <Button className="w-full bg-accent text-accent-foreground font-black uppercase tracking-widest rounded-full shadow-lg">Post a Job</Button>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
