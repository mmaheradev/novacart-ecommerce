const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html, text }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL, FROM_NAME } =
    process.env;

  if (!SMTP_USER || !SMTP_PASS) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SMTP_USER and SMTP_PASS are required for production email');
    }

    console.log('--- EMAIL DEV LOG (SMTP not configured) ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text || html}`);
    console.log('-------------------------------------------');
    return { simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST || 'smtp.gmail.com',
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  const info = await transporter.sendMail({
    from: `"${FROM_NAME || 'NovaCart Store'}" <${FROM_EMAIL || SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });

  return info;
};

module.exports = { sendEmail };
