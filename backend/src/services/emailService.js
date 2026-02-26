import nodemailer from 'nodemailer';

let transporter = null;

function createTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export async function sendEmail(to, subject, body) {
  const trans = createTransporter();
  if (!trans) throw new Error('SMTP not configured');
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  await trans.sendMail({
    from,
    to: Array.isArray(to) ? to.join(', ') : to,
    subject: subject || '(No subject)',
    text: body || '',
  });
}

export function isEmailConfigured() {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}
