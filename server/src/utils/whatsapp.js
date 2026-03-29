import axios from 'axios';

/**
 * WhatsApp Integration Utility
 * This utility provides mock/integration functions for WhatsApp messaging
 */

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || '';
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';

/**
 * Send a WhatsApp message
 * @param {string} phoneNumber - Recipient phone number with country code
 * @param {string} message - Message content
 * @param {object} options - Additional options
 * @returns {Promise<object>} - API response
 */
export const sendWhatsAppMessage = async (phoneNumber, message, options = {}) => {
  // Mock mode - simulate sending without actual API call
  if (!WHATSAPP_API_URL || !WHATSAPP_ACCESS_TOKEN) {
    console.log('[WhatsApp Mock] Simulating message to', phoneNumber);
    console.log('[WhatsApp Mock] Message:', message);
    console.log('[WhatsApp Mock] Timestamp:', new Date().toISOString());

    return {
      success: true,
      mock: true,
      to: phoneNumber,
      message,
      timestamp: new Date().toISOString()
    };
  }

  try {
    const response = await axios.post(
      `${WHATSAPP_API_URL}/messages`,
      {
        to: phoneNumber,
        message,
        ...options
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('[WhatsApp] Error sending message:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Send lead notification to dealer
 * @param {object} dealer - Dealer object
 * @param {object} lead - Lead object
 * @returns {Promise<object>}
 */
export const sendLeadNotification = async (dealer, lead) => {
  const message = `*New Lead Assignment!*\n\n*Lead Code:* ${lead.leadCode}\n*Name:* ${lead.fullName}\n*Phone:* ${lead.phone}\n*Area:* ${lead.area}\n*Requirement:* ${lead.requirement.substring(0, 100)}...`;

  return await sendWhatsAppMessage(dealer.phone, message, {
    template: 'lead_assignment'
  });
};

/**
 * Send payment reminder to dealer
 * @param {object} dealer - Dealer object
 * @param {number} amount - Outstanding amount
 * @param {string} dueDate - Due date
 * @returns {Promise<object>}
 */
export const sendPaymentReminder = async (dealer, amount, dueDate) => {
  const message = `*Payment Reminder*\n\nHello ${dealer.companyName},\n\nThis is a reminder about your outstanding balance of *₹${amount.toLocaleString()}* which is due on *${new Date(dueDate).toLocaleDateString()}*.\n\nPlease process the payment at your earliest convenience.`;

  return await sendWhatsAppMessage(dealer.phone, message, {
    template: 'payment_reminder'
  });
};

/**
 * Send promotional broadcast
 * @param {string} message - Message content
 * @param {array} phoneNumbers - List of phone numbers
 * @returns {Promise<object>}
 */
export const sendBroadcast = async (message, phoneNumbers) => {
  const results = [];

  for (const phoneNumber of phoneNumbers) {
    const result = await sendWhatsAppMessage(phoneNumber, message, {
      template: 'promotional'
    });
    results.push({ phoneNumber, ...result });
  }

  return {
    success: true,
    totalSent: results.length,
    results
  };
};

/**
 * Send order status update
 * @param {object} dealer - Dealer object
 * @param {object} order - Order object
 * @param {string} status - New status
 * @returns {Promise<object>}
 */
export const sendOrderUpdate = async (dealer, order, status) => {
  const statusMessages = {
    pending: 'Your order is pending confirmation',
    confirmed: 'Your order has been confirmed',
    processing: 'Your order is being processed',
    shipped: 'Your order has been shipped',
    delivered: 'Your order has been delivered',
    cancelled: 'Your order has been cancelled',
    returned: 'Your order has been returned'
  };

  const message = `*Order Update*\n\nOrder Code: ${order.orderCode}\nNew Status: ${statusMessages[status] || status}`;

  return await sendWhatsAppMessage(dealer.phone, message, {
    template: 'order_update'
  });
};

export default {
  sendWhatsAppMessage,
  sendLeadNotification,
  sendPaymentReminder,
  sendBroadcast,
  sendOrderUpdate
};
