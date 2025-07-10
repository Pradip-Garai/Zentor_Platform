import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' }); // <-- Add this at the very top

import nodemailer from 'nodemailer';

// Log SMTP environment variables for debugging
console.log("SMTP_HOST:", process.env.SMTP_HOST);
console.log("SMTP_PORT:", process.env.SMTP_PORT);
console.log("SMTP_EMAIL:", process.env.SMTP_EMAIL ? "[set]" : "[not set]");
console.log("SMTP_PASSWORD:", process.env.SMTP_PASSWORD ? "[set]" : "[not set]");

// Store emails that have been sent recently to prevent duplicates
// This is an in-memory cache that will be cleared when the server restarts
const recentEmailsSent = new Map();
const EMAIL_COOLDOWN_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export async function sendWelcomeEmail({ to, name }) {
  // Check if we've already sent an email to this address recently
  if (recentEmailsSent.has(to)) {
    const lastSent = recentEmailsSent.get(to);
    const timeSinceLastEmail = Date.now() - lastSent;
    
    if (timeSinceLastEmail < EMAIL_COOLDOWN_PERIOD) {
      console.log(`Skipping welcome email to ${to} - already sent one ${Math.round(timeSinceLastEmail / (60 * 1000))} minutes ago`);
      return { skipped: true, reason: 'Email sent recently' };
    }
  }
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false for others
    auth: {
      user: process.env.SMTP_EMAIL, 
      pass: process.env.SMTP_PASSWORD,
    },
  });

  // Verify SMTP connection
  try {
    await transporter.verify();
    console.log("SMTP connection successful.");
  } catch (err) {
    console.error("SMTP connection failed:", err);
    throw err;
  }

  const html = `
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:0;margin:0;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="margin:40px 0;padding:0;">
            <tr>
              <td style="padding:40px 32px 0 32px; text-align:center;">
                <!-- Show logo image using a public PNG/JPEG URL -->
                <img src="https://images.unsplash.com/vector-1752165827858-9963977aae8f?q=80&w=2320&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                     alt="Zentor Logo"
                     style="width:100%; max-width:600px; height:auto; display:block; margin:0 auto 24px auto;" />
                <h1 style="color:#111; font-size:2.2rem; margin:0 0 12px 0; font-family:'Inter','Segoe UI',Arial,sans-serif; letter-spacing:0.5px; font-weight:600;">
                  Welcome to Zentor, ${name}!
                </h1>
                <p style="color:#111; font-size:1.15rem; margin:0 0 24px 0; font-family:'Inter','Segoe UI',Arial,sans-serif;">
                  We're delighted to have you join our community.<br>
                  Zentor is designed to help you accelerate your career growth with modern, easy-to-use tools.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px;">
                <ul style="font-size:1.05rem; color:#222; line-height:1.8; margin-bottom:20px; padding-left:20px; font-family:'Inter','Segoe UI',Arial,sans-serif;">
                  <li><b>Explore Companies & Tech:</b> Discover company insights, industry trends, and the latest technologies.</li>
                  <li><b>Interview & Placement Prep:</b> Prepare for every round with aptitude, coding, HR, and technical resources.</li>
                  <li><b>Resume & Cover Tools:</b> Build ATS-friendly resumes, generate standout cover letters, and check your resume with AI-powered tools.</li>
                  <li><b>Pathfinder:</b> Generate personalized roadmaps, set goals, and analyze skill gaps for any topic you want to master.</li>
                  <li><b>Assessment Center:</b> Take skill evaluation tests, topic-wise quizzes, and get performance insights to track your growth.</li>
                  <li><b>Community Space:</b> Join discussion forums, share resources, and network with like-minded individuals.</li>
                </ul>
              </td>
            </tr>
            <tr>
              <td style="padding:2px 32px 0 32px; color:#444; font-size:1rem; text-align:center; font-family:'Inter','Segoe UI',Arial,sans-serif;">
                <p style="margin-bottom:16px;">
                  <b style="color:#111;">We'd love your feedback!</b><br>
                  <span style="color:#111;">
                    Please reply to this email or use our 
                    <a href="https://meetzentor.vercel.app/contact" style="color:#111;text-decoration:underline;">contact page</a> 
                    to let us know what you think about Zentor or how we can improve your experience.
                  </span>
                </p>
                <p style="color:#444; font-size:0.97rem;">
                  If you have any questions, just reply to this email or reach out via our 
                  <a href="https://meetzentor.vercel.app/contact" style="color:#111;text-decoration:underline;">contact page</a>. We're here to help!
                </p>
              </td>
            </tr>
            <tr>
              <td style="height:24px;"></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;

  const text = `Welcome to Zentor, ${name}!\nWe're excited to have you join our community. Visit https://meetzentor.vercel.app/dashboard`;

  try {
    const info = await transporter.sendMail({
      from: `Zentor <${process.env.SMTP_EMAIL}>`,
      to,
      subject: 'Welcome to Zentor!',
      text,
      html,
    });
    
    // Add this email to the recently sent cache with current timestamp
    recentEmailsSent.set(to, Date.now());
    
    console.log("Welcome email sent to:", to);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send email:", err);
    if (err.response) {
      console.error("SMTP server response:", err.response);
    }
    throw err;
  }
}