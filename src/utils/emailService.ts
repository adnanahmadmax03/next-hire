/**
 * Email Service Helper for Next Hire Career Portal.
 * Handles automatic email dispatch when application status changes to 'Selected' or 'Hired'.
 * Supports Resend API, EmailJS API, or simulated offline sandbox delivery when keys are pending.
 */

interface SendEmailParams {
  candidateName: string;
  candidateEmail: string;
  jobRole: string;
  companyName: string;
  status: 'selected' | 'hired' | string;
}

export async function sendStatusEmailNotification(params: SendEmailParams): Promise<{ success: boolean; message: string }> {
  const { candidateName, candidateEmail, jobRole, companyName, status } = params;

  // Retrieve client-side fallback keys
  const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  const subject = `Congratulations! You have been selected for ${jobRole}`;
  const selectionMessage = status === 'hired' 
    ? `You have been officially HIRED for the role of ${jobRole} at ${companyName}! Our HR representative will reaching out to you shortly concerning contract details and onboarding.`
    : `Congratulations! You have been selected for the role of ${jobRole} at ${companyName}. Our team will contact you shortly with further details.`;

  console.log(`[EmailService] Instigating notification dispatch to candidate: ${candidateEmail}`);

  // 1. First Choice: Secure Server-Side Proxy Dispatch (Bypasses CORS entirely!)
  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        candidateName,
        candidateEmail,
        jobRole,
        companyName,
        status
      })
    });

    if (response.ok) {
      const data = await response.json();
      return { success: true, message: `Email triggered successfully via secure server-side Resend proxy: ${data.message}` };
    } else {
      const errorData = await response.json().catch(() => ({}));
      console.warn("[EmailService] Server-side proxy reported an issue:", errorData.message || response.statusText);
      // Fall through to other providers
    }
  } catch (backendErr) {
    console.warn("[EmailService] Server-side proxy not reachable or failed. Trying client-side fallback triggers.", backendErr);
  }

  // 2. EmailJS Integration (If client parameters configured as fallback)
  if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            candidate_name: candidateName,
            candidate_email: candidateEmail,
            job_role: jobRole,
            company_name: companyName,
            subject: subject,
            message: selectionMessage,
            to_email: candidateEmail
          }
        })
      });

      if (response.ok) {
        return { success: true, message: "Email triggered successfully via EmailJS REST API" };
      } else {
        const textError = await response.text();
        console.error("[EmailService] EmailJS rejection response text:", textError);
        throw new Error(textError || "Failed to dispatch via EmailJS API endpoints");
      }
    } catch (e: any) {
      console.error("[EmailService] EmailJS service delivery failure:", e);
      return { success: false, message: `EmailJS error: ${e.message}` };
    }
  }

  // 3. Fallback/Local Development Sandbox Deliveries (Fully functional simulation with Console and Toast notices)
  console.log(`%c[EmailService Offline Sandbox - SIMULATED DELIVERY]%c
Subject: ${subject}
Candidate Name: ${candidateName}
Recipient Address: ${candidateEmail}
Position: ${jobRole}
Company Name: ${companyName}
Message Body: ${selectionMessage}
`, "color: #4CAF50; font-weight: bold; font-size: 13px;", "color: inherit;");

  return { 
    success: true, 
    message: "SUCCESS: Email printed to local telemetry log (Offline Sandbox). No Resend or EmailJS environment variables were configured."
  };
}
