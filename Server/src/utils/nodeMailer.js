const nodemailer = require("nodemailer");

// Configure transporter
const transporter = nodemailer.createTransport({
  service: "gmail", // Replace with your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Function to send password reset email with a professional template
const sendResetURL = async (to, resetUrl) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: "Password Reset Request",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>             
          /* Reset default styles */
          body { margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; }
          table { border-spacing: 0; }
          td { padding: 0; }
          img { border: 0; display: block; }
          a { text-decoration: none; }
          /* Responsive styles */
          @media only screen and (max-width: 600px) {
            .container { width: 100% !important; }
            .button { font-size: 16px !important; padding: 12px !important; }
          }
        </style>
      </head>
      <body style="background-color: #f4f4f4; margin: 0; padding: 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
          <tr>
            <td align="center">
              <!-- Main container -->
              <table class="container" width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <!-- Header -->
                <tr>
                  <td style="background-color: #40BA9F; padding: 20px; text-align: center;">
                    <img src="https://via.placeholder.com/150x50?text=Your+Logo" alt="Company Logo" style="max-width: 150px; height: auto;" />
                  </td>
                </tr>
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px; text-align: center;">
                    <h1 style="font-size: 24px; color: #333333; margin: 0 0 20px;">Password Reset Request</h1>
                    <p style="font-size: 16px; color: #666666; line-height: 1.5; margin: 0 0 20px;">
                      You requested to reset your password. Click the button below to set a new password. This link will expire in 1 hour.
                    </p>
                    <a href="${resetUrl}" class="button" style="display: inline-block; background-color: #40BA9F; color: #ffffff; font-size: 18px; font-weight: bold; padding: 14px 30px; border-radius: 5px; text-decoration: none;">Reset Password</a>
                    <p style="font-size: 14px; color: #666666; margin: 20px 0 0;">
                      If you didn’t request this, please ignore this email or contact support.
                    </p>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f8f9fa; padding: 20px; text-align: center;">
                    <p style="font-size: 12px; color: #999999; margin: 0;">
                      &copy; ${new Date().getFullYear()} CRPIN. All rights reserved.
                    </p>
                    <p style="font-size: 12px; color: #999999; margin: 10px 0 0;">
                      <a href="mailto:support@yourcompany.com" style="color: #40BA9F; text-decoration: none;">Contact Us</a> | 
                      <a href="#" style="color: #40BA9F; text-decoration: none;">Unsubscribe</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, message: `Email sent to ${to}` };
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Error sending email");
  }
};

module.exports = { sendResetURL };