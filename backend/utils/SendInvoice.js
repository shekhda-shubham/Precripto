const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASSWORD,
  },
});

const sendMail = async (receiverEmail, subject, htmlBody) => {
  try {
    await transporter.sendMail({
      from: `"Precripto" <${process.env.EMAIL}>`,
      to: receiverEmail,
      subject: subject,
      html: htmlBody,
    });
    console.log("✅ Email sent to", receiverEmail);
  } catch (err) {
    console.error("❌ Error sending email:", err);
  }
};

module.exports = { sendMail };
