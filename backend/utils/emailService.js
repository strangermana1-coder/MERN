// Email Service - handles sending emails
const nodemailer = require('nodemailer');

// Create transporter
// For development, using console logging
// For production, configure with real SMTP settings
const createTransporter = () => {
  // If email credentials are provided, use them
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // For development/testing: Log emails to console instead of sending
  return nodemailer.createTransporter({
    jsonTransport: true
  });
};

// Send application confirmation email
const sendApplicationConfirmation = async (jobSeekerEmail, jobSeekerName, jobTitle, companyName) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@jobnest.com',
      to: jobSeekerEmail,
      subject: `Application Confirmation - ${jobTitle} at ${companyName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; padding: 12px 30px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Application Received!</h1>
            </div>
            <div class="content">
              <p>Dear ${jobSeekerName},</p>
              <p>Thank you for your interest in the position <strong>${jobTitle}</strong> at <strong>${companyName}</strong>.</p>
              <p>We have successfully received your application and our hiring team will review it shortly.</p>
              <p><strong>What's next?</strong></p>
              <ul>
                <li>Our team will review your application and profile</li>
                <li>If your qualifications match, we'll contact you via email or phone</li>
                <li>You can check your application status in your Jobnest dashboard</li>
              </ul>
              <p>We appreciate your interest in joining our team and will be in touch soon.</p>
              <p>Best regards,<br>The ${companyName} Hiring Team</p>
            </div>
            <div class="footer">
              <p>This is an automated confirmation email from Jobnest.</p>
              <p>If you did not apply for this position, please contact us immediately.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Application Confirmation
        
        Dear ${jobSeekerName},
        
        Thank you for your interest in the position ${jobTitle} at ${companyName}.
        
        We have successfully received your application and our hiring team will review it shortly.
        
        What's next?
        - Our team will review your application and profile
        - If your qualifications match, we'll contact you via email or phone
        - You can check your application status in your Jobnest dashboard
        
        We appreciate your interest in joining our team and will be in touch soon.
        
        Best regards,
        The ${companyName} Hiring Team
        
        ---
        This is an automated confirmation email from Jobnest.
      `
    };

    const info = await transporter.sendMail(mailOptions);

    // For development: log email instead of sending
    if (process.env.NODE_ENV === 'development' || !process.env.SMTP_HOST) {
      console.log('\n📧 APPLICATION CONFIRMATION EMAIL');
      console.log('================================');
      console.log(`To: ${jobSeekerEmail}`);
      console.log(`Subject: ${mailOptions.subject}`);
      console.log(`\n${mailOptions.text}`);
      console.log('================================\n');
    }

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    // Don't fail the application if email fails
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendApplicationConfirmation
};


