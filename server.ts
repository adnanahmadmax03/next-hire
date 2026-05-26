import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Send Email via Resend securely from the backend (no CORS browser limitations!)
  app.post("/api/send-email", async (req, res) => {
    try {
      const { candidateName, candidateEmail, jobRole, companyName, status } = req.body;
      
      const RESEND_API_KEY = process.env.RESEND_API_KEY;

      if (!RESEND_API_KEY || RESEND_API_KEY.trim() === "" || RESEND_API_KEY === "YOUR_RESEND_API_KEY") {
        console.warn("[Server Email API] RESEND_API_KEY is not configured on the server environment variables.");
        return res.status(400).json({ 
          success: false, 
          message: "RESEND_API_KEY is missing on server environment setup. Please check Settings menu." 
        });
      }

      const subject = `Congratulations! You have been selected for ${jobRole}`;
      const selectionMessage = status === 'hired'
        ? `You have been officially HIRED for the role of ${jobRole} at ${companyName}! Our HR representative will reaching out to you shortly concerning contract details and onboarding.`
        : `Congratulations! You have been selected for the role of ${jobRole} at ${companyName}. Our team will contact you shortly with further details.`;

      console.log(`[Server Email API] Dispatching email to: ${candidateEmail}`);

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${RESEND_API_KEY.trim()}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "NextHire <onboarding@resend.dev>",
          to: [candidateEmail],
          subject: subject,
          html: `
            <div style="font-family: inherit, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; background-color: #142313; color: #ffffff; text-align: left;">
              <div style="border-bottom: 2px solid #556B2F; padding-bottom: 16px; margin-bottom: 24px;">
                <h1 style="color: #639F66; font-size: 24px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: -0.025em;">Next Hire Portal</h1>
                <p style="color: #A9B8AA; font-size: 11px; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 0.1em;">Candidate Assessment notification</p>
              </div>
              <h2 style="color: #ffffff; font-size: 20px; font-weight: 800; margin-top: 0; margin-bottom: 16px;">Congratulations, ${candidateName}!</h2>
              <p style="color: #D1DCD2; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
                ${selectionMessage}
              </p>
              <div style="background-color: rgba(99,159,102,0.1); border: 1px solid rgba(99,159,102,0.2); border-radius: 12px; padding: 16px; margin-bottom: 24px;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="color: #A9B8AA; font-size: 11px; text-transform: uppercase; font-weight: bold; width: 35%; padding-bottom: 6px;">Applied Position</td>
                    <td style="color: #ffffff; font-size: 13px; font-weight: bold; padding-bottom: 6px;">${jobRole}</td>
                  </tr>
                  <tr>
                    <td style="color: #A9B8AA; font-size: 11px; text-transform: uppercase; font-weight: bold; width: 35%;">Company Name</td>
                    <td style="color: #ffffff; font-size: 13px; font-weight: bold;">${companyName}</td>
                  </tr>
                </table>
              </div>
              <p style="color: #A9B8AA; font-size: 11px; font-style: italic; margin-top: 32px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 16px;">
                This represents an automated message. Please do not reply directly to this notification.
              </p>
            </div>
          `
        })
      });

      if (response.ok) {
        return res.json({ success: true, message: "Email sent successfully!" });
      } else {
        const errorData = await response.json();
        console.error("[Server Email API Error]", errorData);
        return res.status(response.status).json({ success: false, message: errorData.message || "Failed to deliver email" });
      }
    } catch (err: any) {
      console.error("[Server Email API Fatal Exception]", err);
      return res.status(500).json({ success: false, message: err.message || "Internal server error" });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Fullstack Server] Server running on port ${PORT}`);
  });
}

startServer();
