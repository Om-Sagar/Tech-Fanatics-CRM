import nodemailer from 'nodemailer';

/**
 * Email Utility for sending notifications
 */

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

/**
 * Send email notification
 * @param {object} options - Email options
 * @returns {Promise<object>}
 */
export const sendEmail = async ({ to, subject, html, text, from }) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: from || `"Dealer CRM" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Email error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Send welcome email
 * @param {string} email - Recipient email
 * @param {string} name - Recipient name
 * @returns {Promise<object>}
 */
export const sendWelcomeEmail = async (email, name) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Dealer CRM!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for joining Dealer CRM. We're excited to help you manage your dealers, leads, and sales more effectively.</p>
      <p>Your journey starts now. Get started by:</p>
      <ul>
        <li>Adding your first dealer</li>
        <li>Creating a lead</li>
        <li>Exploring our dashboard</li>
      </ul>
      <p>Best regards,<br>The Dealer CRM Team</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: 'Welcome to Dealer CRM!',
    html,
    text: `Welcome to Dealer CRM, ${name}!`
  });
};

/**
 * Send notification about new lead
 * @param {string} email - Recipient email
 * @param {object} lead - Lead details
 * @returns {Promise<object>}
 */
export const sendLeadNotificationEmail = async (email, lead) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">New Lead Assigned!</h2>
      <p>You have been assigned a new lead:</p>
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px;">
        <p><strong>Lead Code:</strong> ${lead.leadCode}</p>
        <p><strong>Name:</strong> ${lead.fullName}</p>
        <p><strong>Phone:</strong> ${lead.phone}</p>
        <p><strong>Area:</strong> ${lead.area}</p>
        <p><strong>Requirement:</strong> ${lead.requirement}</p>
      </div>
      <p>Please follow up with the lead promptly.</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: `New Lead Assigned: ${lead.leadCode}`,
    html,
    text: `New Lead Assigned: ${lead.leadCode} for ${lead.fullName}`
  });
};

/**
 * Send payment reminder email
 * @param {string} email - Recipient email
 * @param {string} companyName - Dealer company name
 * @param {number} amount - Outstanding amount
 * @returns {Promise<object>}
 */
export const sendPaymentReminderEmail = async (email, companyName, amount) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333; color: #e74c3c;">Payment Reminder</h2>
      <p>Dear ${companyName},</p>
      <p>This is a friendly reminder about your outstanding balance.</p>
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; text-align: center;">
        <h3 style="margin: 0;">Outstanding Balance</h3>
        <h1 style="color: #e74c3c; margin: 10px 0;">₹${amount.toLocaleString()}</h1>
        <p>Please process the payment at your earliest convenience.</p>
      </div>
      <p>Thank you for your business!</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: 'Payment Reminder - Outstanding Balance',
    html,
    text: `Payment Reminder: Outstanding balance of ₹${amount.toLocaleString()} for ${companyName}`
  });
};

export default {
  sendEmail,
  sendWelcomeEmail,
  sendLeadNotificationEmail,
  sendPaymentReminderEmail
};
