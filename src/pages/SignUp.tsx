import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Briefcase, Mail, Lock, User, Loader2, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import React, { useState, useEffect } from "react";
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth, db, firebaseConfig } from "@/lib/firebase";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"candidate" | "employer">("candidate");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { user, loading, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");

  useEffect(() => {
    if (roleParam === "employer" || roleParam === "candidate") {
      setRole(roleParam);
    }
  }, [roleParam]);

  useEffect(() => {
    // Only auto-redirect to dashboard if we have a user,
    // and if we are NOT in the middle of actively loading or submitting a signup.
    if (!loading && user && !isLoading) {
      if (user.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com") {
        navigate("/admin");
      } else if (profile) {
        navigate("/dashboard");
      }
    }
  }, [user, loading, profile, isLoading, navigate]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;
      
      if (googleUser) {
        const isAdmin = googleUser.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com";
        if (!isAdmin) {
          const userDocRef = doc(db, "users", googleUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (!userDocSnap.exists()) {
            // Store selected role ("candidate" or "employer") in Firebase Auth profile
            await setDoc(userDocRef, {
              uid: googleUser.uid,
              email: googleUser.email,
              fullName: googleUser.displayName || "New User",
              photoURL: googleUser.photoURL || null,
              role: role,
              createdAt: serverTimestamp()
            });
          }
        }
      }
      
      if (googleUser && googleUser.email?.toLowerCase().trim() === "adnanahmad798527@gmail.com") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      console.error("Google sign up error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Sign-in cancelled. Please try again.");
      } else if (err.code === "auth/unauthorized-domain") {
        setError(`Domain not authorized. Please add ${window.location.hostname} to your Firestore Console -> Auth -> Settings -> Authorized Domains.`);
      } else {
        setError(err.message || "Failed to sign up with Google.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const trimmedEmail = email.trim();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      const user = userCredential.user;

      // Update auth profile
      await updateProfile(user, { displayName: name });

      // Create user profile in Firestore
      if (trimmedEmail.toLowerCase().trim() !== "adnanahmad798527@gmail.com") {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          fullName: name,
          photoURL: user.photoURL || null,
          role: role,
          createdAt: serverTimestamp(),
        });
      }

      if (trimmedEmail.toLowerCase().trim() === "adnanahmad798527@gmail.com") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("This email address is already in use by another account.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email address format.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else if (err.code === "auth/operation-not-allowed") {
        setError("This signup method is currently disabled. Please contact support.");
      } else {
        setError(err.message || "Failed to create account.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-secondary/20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,var(--primary),transparent)] opacity-[0.05] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-full max-w-md space-y-8 bg-card p-10 rounded-[2.5rem] border border-border shadow-2xl relative z-10"
      >
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
              <Briefcase size={22} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-black tracking-tight">
              Next<span className="text-accent">Hire</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Join Next Hire</h1>
          <p className="text-muted-foreground italic font-medium">India's most trusted career platform.</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-bold border border-destructive/20">
            {error}
          </div>
        )}

        <div className="flex gap-2 p-1 bg-secondary/30 rounded-xl mb-4">
          <Button 
            type="button"
            variant="ghost" 
            className={`flex-1 text-xs font-bold uppercase tracking-wider italic rounded-lg transition-all ${role === "candidate" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
            onClick={() => setRole("candidate")}
          >
            Candidate
          </Button>
          <Button 
            type="button"
            variant="ghost" 
            className={`flex-1 text-xs font-bold uppercase tracking-wider italic rounded-lg transition-all ${role === "employer" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
            onClick={() => setRole("employer")}
          >
            Employer
          </Button>
        </div>

        <form className="space-y-4" onSubmit={handleSignUp}>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1 italic">Full Name</label>
            <div className="relative flex items-center">
              <User size={18} className="absolute left-4 text-muted-foreground" />
              <Input 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Adnan Ansari" 
                className="pl-12 h-14 rounded-2xl bg-secondary/30 border-none focus-visible:ring-1 focus-visible:ring-primary" 
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1 italic">Email Address</label>
            <div className="relative flex items-center">
              <Mail size={18} className="absolute left-4 text-muted-foreground" />
              <Input 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com" 
                className="pl-12 h-14 rounded-2xl bg-secondary/30 border-none focus-visible:ring-1 focus-visible:ring-primary" 
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1 italic">Password</label>
            <div className="relative flex items-center">
              <Lock size={18} className="absolute left-4 text-muted-foreground" />
              <Input 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password" 
                className="pl-12 h-14 rounded-2xl bg-secondary/30 border-none focus-visible:ring-1 focus-visible:ring-primary" 
              />
            </div>
          </div>
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 mt-4"
          >
            {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Create Account"}
          </Button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center text-xs uppercase tracking-widest font-black italic"><span className="bg-card px-4 text-muted-foreground">Or continue with</span></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" className="h-12 rounded-2xl border-border hover:bg-secondary/50 font-bold" disabled={isLoading}>
            <Github size={18} className="mr-2" /> GitHub
          </Button>
          <Button 
            variant="outline" 
            className="h-12 rounded-2xl border-border hover:bg-secondary/50 font-bold" 
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Google
          </Button>
        </div>

        <p className="text-center text-sm font-medium">
          Already have an account? <Link to="/signin" className="text-secondary-foreground font-black italic hover:text-accent underline underline-offset-4 decoration-accent/30">Log in</Link>
        </p>

        <p className="text-center text-[10px] text-muted-foreground/60 px-6 font-medium italic">
          By signing up, you agree to our Terms of Service and Privacy Policy. No spam, we promise.
        </p>
      </motion.div>
    </div>
  );
}
