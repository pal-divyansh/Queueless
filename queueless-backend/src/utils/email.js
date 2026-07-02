const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
      text,
    });
    return info;
  } catch (err) {
    console.error('Email send failed:', err.message);
    // Do not throw — email failures shouldn't break core flows like queue join
    return null;
  }
};

const emailTemplates = {
  tokenConfirmation: ({ name, businessName, tokenNumber, estimatedTime }) => ({
    subject: `Your token #${tokenNumber} for ${businessName} is confirmed`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2 style="color:#2563eb">QueueLess</h2>
        <p>Hi ${name},</p>
        <p>You've successfully joined the queue at <strong>${businessName}</strong>.</p>
        <p style="font-size:28px;font-weight:bold;color:#2563eb">Token #${tokenNumber}</p>
        <p>Estimated time: <strong>${estimatedTime}</strong></p>
        <p>Track your live status in the QueueLess app.</p>
      </div>
    `,
  }),
  turnApproaching: ({ name, businessName, tokenNumber, peopleAhead }) => ({
    subject: `Your turn is coming up at ${businessName}`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h2 style="color:#2563eb">QueueLess</h2>
        <p>Hi ${name},</p>
        <p>Your token <strong>#${tokenNumber}</strong> at <strong>${businessName}</strong> is almost up.</p>
        <p>${peopleAhead} ${peopleAhead === 1 ? 'person is' : 'people are'} ahead of you. Please be ready!</p>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
