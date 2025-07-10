import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' }); // <-- Add this at the very top

import nodemailer from 'nodemailer';

// Log SMTP environment variables for debugging
console.log("SMTP_HOST:", process.env.SMTP_HOST);
console.log("SMTP_PORT:", process.env.SMTP_PORT);
console.log("SMTP_EMAIL:", process.env.SMTP_EMAIL ? "[set]" : "[not set]");
console.log("SMTP_PASSWORD:", process.env.SMTP_PASSWORD ? "[set]" : "[not set]");

export async function sendWelcomeEmail({ to, name }) {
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
    <!-- Use Google Fonts -->
    <link href="https://fonts.googleapis.com/css?family=Inter:400,600&display=swap" rel="stylesheet" />
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:0;margin:0;">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="margin:40px 0;padding:0;">
            <tr>
              <td style="padding:40px 32px 0 32px; text-align:center;">
                <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIzMCIgZmlsbD0iIzI1NjNlYiIvPjx0ZXh0IHg9IjMwIiB5PSIzNSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZG9taW5hbnQtYmFzZWxpbmU9ImNlbnRyYWwiIGZvbnQtc2l6ZT0iMjBweCIgZmlsbD0id2hpdGUiPkpaPC90ZXh0Pjwvc3ZnPg==" alt="Zentor Logo" style="height:60px; margin-bottom:24px;" />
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

  const text = `Welcome to Zentor, ${name}!\nWe're excited to have you join our community. Visit https://yourdomain.com/dashboard`;

  try {
    const info = await transporter.sendMail({
      from: `Zentor <${process.env.SMTP_EMAIL}>`,
      to,
      subject: 'Welcome to Zentor!',
      text,
      html,
    });
    console.log("Email sent:", info);
  } catch (err) {
    console.error("Failed to send email:", err);
    if (err.response) {
      console.error("SMTP server response:", err.response);
    }
    throw err;
  }
}

// ES module compatible test block (cross-platform)
const isMain = process.argv[1] && process.argv[1].endsWith('sendWelcomeEmail.js');
if (isMain) {
  (async () => {
    try {
      await sendWelcomeEmail({
        to: process.env.SMTP_EMAIL, // send to yourself for test
        name: "Test User"
      });
      console.log("Test email sent successfully.");
    } catch (err) {
      console.error("Failed to send test email:", err);
    }
  })();
}