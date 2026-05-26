import { Link } from "react-router-dom";
import { Briefcase, ArrowLeft, Mail, ShieldAlert, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import React, { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");

    const trimmedEmail = email.trim();
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setMessage("A password reset link has been sent to your email address.");
      setEmail("");
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/user-not-found") {
        setError("No account found with this email. Please sign up instead or check the spelling.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError(err.message || "Failed to reset password. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-secondary/20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8 bg-card p-10 rounded-[2.5rem] border border-border shadow-2xl relative z-10"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto text-accent mb-2">
            <ShieldAlert size={32} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Forgot Password?</h1>
          <p className="text-muted-foreground italic font-medium">Enter your email and we'll send you a link to reset your password.</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-bold border border-destructive/20">
            {error}
          </div>
        )}

        {message && (
          <div className="p-4 rounded-xl bg-green-500/10 text-green-400 text-sm font-bold border border-green-500/20">
            {message}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleResetPassword}>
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
          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 mt-4"
          >
            {isLoading ? <Loader2 className="animate-spin mx-auto" /> : "Send Reset Link"}
          </Button>
        </form>

        <div className="text-center">
          <Link to="/signin">
            <Button variant="ghost" className="text-sm font-bold flex items-center gap-2 mx-auto hover:text-accent">
              <ArrowLeft size={16} /> Back to Sign In
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
