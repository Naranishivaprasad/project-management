const nodemailer = require("nodemailer");

// @desc    Send email using Nodemailer + Mailtrap
const sendEmail = async ({ to, subject, html }) => {
  try {
    // Create transporter using Mailtrap SMTP
   const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: process.env.MAILTRAP_PORT,
  secure: false,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

    // Mail options
    const mailOptions = {
      from: `"Project Management System" <${process.env.MAIL_FROM}>`,
      to,
      subject,
      html,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.messageId}`);

    return info;
  } catch (error) {
    console.error(`Email error: ${error.message}`);
    throw new Error("Email could not be sent");
  }
};

module.exports = sendEmail;