
const nodemailer = require("nodemailer");
const env = require("./env");

// Create transporter
let transporter = null;

if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,

    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD,
    },
  });
}

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!transporter) {
      throw new Error("Email configuration is missing");
    }

    const info = await transporter.sendMail({
      from: env.SMTP_USER, 
      to,subject,html,
    });
    console.log("Email sent successfully:", info.messageId);
    return info;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

module.exports = {
  transporter,
  sendEmail,
};
