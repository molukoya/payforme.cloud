import { Resend } from 'resend';

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set; email sending is disabled");
  }
  return {
    client: new Resend(apiKey),
    fromEmail: process.env.RESEND_FROM_EMAIL,
  };
}

function getBaseUrl(): string {
  return (process.env.APP_URL || "http://localhost:5000").replace(/\/$/, "");
}

const BASE_URL = getBaseUrl();

function getBaseTemplate(content: string, preheader?: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payforme</title>
  ${preheader ? `<span style="display:none;font-size:1px;color:#fff;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${preheader}</span>` : ''}
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="padding:24px 32px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <a href="${BASE_URL}" style="text-decoration:none;">
                      <img src="${BASE_URL}/email-logo.png" width="213" height="52" alt="Payforme" style="display:block;border:0;outline:none;color:#ffffff;font-size:28px;font-weight:700;">
                    </a>
                    <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Someone pays for you</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding:32px;background-color:#ffffff;">
              ${content}
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px;background-color:#fafafa;border-radius:0 0 12px 12px;border-top:1px solid #e4e4e7;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;">
                    <p style="margin:0 0 8px;color:#71717a;font-size:12px;">
                      This email was sent by Payforme. Please do not reply directly to this email.
                    </p>
                    <p style="margin:0;color:#a1a1aa;font-size:11px;">
                      &copy; ${new Date().getFullYear()} Payforme. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

function formatCurrency(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { 
    dateStyle: 'medium', 
    timeStyle: 'short' 
  }).format(date);
}

export const emailTemplates = {
  merchantWelcome: (businessName: string): string => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Welcome to Payforme!</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi <strong>${businessName}</strong>,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Your merchant account has been successfully created. You're now part of a platform that makes third-party payment processing seamless for your customers.
      </p>
      <p style="margin:0 0 24px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Here's what you can do next:
      </p>
      <ul style="margin:0 0 24px;padding:0 0 0 20px;color:#3f3f46;font-size:15px;line-height:1.8;">
        <li>Configure your Stripe keys in Settings</li>
        <li>Access your API documentation</li>
        <li>Start integrating Payforme into your checkout</li>
      </ul>
      <a href="${BASE_URL}/merchant/dashboard" style="display:inline-block;padding:14px 28px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
        Go to Dashboard
      </a>
    `;
    return getBaseTemplate(content, 'Welcome to Payforme - Your merchant account is ready!');
  },

  merchantLogin: (businessName: string, ipAddress?: string): string => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">New Login Detected</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi <strong>${businessName}</strong>,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        We noticed a new login to your Payforme merchant account.
      </p>
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:16px;width:100%;">
        <tr>
          <td style="padding:8px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">Time</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${formatDate(new Date())}</p>
          </td>
        </tr>
        ${ipAddress ? `
        <tr>
          <td style="padding:8px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">IP Address</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${ipAddress}</p>
          </td>
        </tr>
        ` : ''}
      </table>
      <p style="margin:0;color:#71717a;font-size:14px;">
        If this wasn't you, please secure your account immediately by changing your password.
      </p>
    `;
    return getBaseTemplate(content, 'New login to your Payforme account');
  },

  merchantPasswordReset: (businessName: string, resetToken: string): string => {
    const resetUrl = `${BASE_URL}/merchant/reset-password?token=${resetToken}`;
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Password Reset Request</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi <strong>${businessName}</strong>,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        We received a request to reset your Payforme account password. Click the button below to set a new password:
      </p>
      <a href="${resetUrl}" style="display:inline-block;padding:14px 28px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;margin-bottom:24px;">
        Reset Password
      </a>
      <p style="margin:24px 0 0;color:#71717a;font-size:14px;">
        This link will expire in 24 hours. If you didn't request this, you can safely ignore this email.
      </p>
    `;
    return getBaseTemplate(content, 'Reset your Payforme password');
  },

  adminLoginAlert: (username: string, ipAddress?: string): string => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Admin Login Alert</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Admin user <strong>${username}</strong> has logged into the Payforme admin portal.
      </p>
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:16px;width:100%;">
        <tr>
          <td style="padding:8px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">Time</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${formatDate(new Date())}</p>
          </td>
        </tr>
        ${ipAddress ? `
        <tr>
          <td style="padding:8px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">IP Address</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${ipAddress}</p>
          </td>
        </tr>
        ` : ''}
      </table>
    `;
    return getBaseTemplate(content, 'Admin login notification');
  },

  newMerchantRegistration: (businessName: string, email: string): string => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">New Merchant Registration</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        A new merchant has registered on Payforme and is awaiting approval.
      </p>
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;width:100%;">
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #e4e4e7;">
            <p style="margin:0;color:#71717a;font-size:13px;">Business Name</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${businessName}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">Email</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${email}</p>
          </td>
        </tr>
      </table>
      <a href="${BASE_URL}/payforme-admin-portal" style="display:inline-block;padding:14px 28px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
        Review in Admin Portal
      </a>
    `;
    return getBaseTemplate(content, 'New merchant awaiting approval');
  },

  paymentRequestToPayer: (payerName: string, buyerEmail: string, total: string, items: Array<{name: string, price: string, quantity: number}>, paymentLink: string): string => {
    const itemsHtml = items.map(item => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e4e4e7;">
          <p style="margin:0;color:#18181b;font-size:15px;">${item.name}</p>
          <p style="margin:4px 0 0;color:#71717a;font-size:13px;">Qty: ${item.quantity}</p>
        </td>
        <td style="padding:12px 0;border-bottom:1px solid #e4e4e7;text-align:right;">
          <p style="margin:0;color:#18181b;font-size:15px;font-weight:500;">${formatCurrency(item.price)}</p>
        </td>
      </tr>
    `).join('');

    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Payment Request</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi there,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        <strong>${buyerEmail}</strong> has requested that you complete a payment of <strong>${formatCurrency(total)}</strong>.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;width:100%;">
        <thead>
          <tr>
            <td style="padding:12px 0;border-bottom:2px solid #e4e4e7;color:#71717a;font-size:13px;font-weight:600;">Item</td>
            <td style="padding:12px 0;border-bottom:2px solid #e4e4e7;text-align:right;color:#71717a;font-size:13px;font-weight:600;">Price</td>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td style="padding:16px 0;font-size:16px;font-weight:600;color:#18181b;">Total</td>
            <td style="padding:16px 0;text-align:right;font-size:18px;font-weight:700;color:#7c3bed;">${formatCurrency(total)}</td>
          </tr>
        </tfoot>
      </table>
      
      <a href="${paymentLink}" style="display:inline-block;padding:16px 32px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:16px;width:100%;text-align:center;box-sizing:border-box;">
        Complete Payment
      </a>
      
      <p style="margin:24px 0 0;color:#71717a;font-size:14px;text-align:center;">
        This link is secure and unique to this payment request.
      </p>
    `;
    return getBaseTemplate(content, `Payment request for ${formatCurrency(total)} from ${buyerEmail}`);
  },

  paymentRequestConfirmationToBuyer: (buyerEmail: string, payerContact: string, total: string, accessPin: string, items: Array<{name: string, price: string, quantity: number}>): string => {
    const itemsHtml = items.map(item => `
      <tr>
        <td style="padding:8px 0;color:#3f3f46;font-size:14px;">${item.name} x${item.quantity}</td>
        <td style="padding:8px 0;text-align:right;color:#3f3f46;font-size:14px;">${formatCurrency(item.price)}</td>
      </tr>
    `).join('');

    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Payment Request Sent!</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi there,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Your payment request has been sent to <strong>${payerContact}</strong>. They will receive a link to complete the payment.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:20px;width:100%;">
        <tr>
          <td>
            <p style="margin:0 0 8px;color:#71717a;font-size:13px;">Your Access PIN</p>
            <p style="margin:0;color:#7c3bed;font-size:32px;font-weight:700;letter-spacing:8px;">${accessPin}</p>
            <p style="margin:8px 0 0;color:#71717a;font-size:12px;">Use this PIN with your email to track your orders</p>
          </td>
        </tr>
      </table>
      
      <table role="presentation" style="margin:0 0 16px;width:100%;">
        ${itemsHtml}
        <tr>
          <td style="padding:12px 0;border-top:1px solid #e4e4e7;font-weight:600;color:#18181b;">Total</td>
          <td style="padding:12px 0;border-top:1px solid #e4e4e7;text-align:right;font-weight:600;color:#7c3bed;">${formatCurrency(total)}</td>
        </tr>
      </table>
      
      <a href="${BASE_URL}/track-order" style="display:inline-block;padding:14px 28px;background-color:#f4f4f5;color:#18181b;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
        Track Your Order
      </a>
    `;
    return getBaseTemplate(content, 'Your payment request has been sent');
  },

  paymentCompletedToPayer: (total: string, items: Array<{name: string, price: string, quantity: number}>): string => {
    const itemsHtml = items.map(item => `
      <tr>
        <td style="padding:8px 0;color:#3f3f46;font-size:14px;">${item.name} x${item.quantity}</td>
        <td style="padding:8px 0;text-align:right;color:#3f3f46;font-size:14px;">${formatCurrency(item.price)}</td>
      </tr>
    `).join('');

    const content = `
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;width:64px;height:64px;background-color:#dcfce7;border-radius:50%;line-height:64px;font-size:32px;">
          &#10003;
        </div>
      </div>
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;text-align:center;">Payment Successful!</h2>
      <p style="margin:0 0 24px;color:#3f3f46;font-size:16px;line-height:1.6;text-align:center;">
        Thank you for completing this payment. Here's your receipt:
      </p>
      
      <table role="presentation" style="margin:0 0 16px;width:100%;background-color:#fafafa;border-radius:8px;padding:16px;">
        ${itemsHtml}
        <tr>
          <td style="padding:16px 0 8px;border-top:2px solid #e4e4e7;font-weight:600;color:#18181b;font-size:16px;">Total Paid</td>
          <td style="padding:16px 0 8px;border-top:2px solid #e4e4e7;text-align:right;font-weight:700;color:#22c55e;font-size:18px;">${formatCurrency(total)}</td>
        </tr>
      </table>
      
      <p style="margin:16px 0 0;color:#71717a;font-size:14px;text-align:center;">
        Transaction completed on ${formatDate(new Date())}
      </p>
    `;
    return getBaseTemplate(content, `Payment of ${formatCurrency(total)} completed successfully`);
  },

  paymentCompletedToBuyer: (payerContact: string, total: string): string => {
    const content = `
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;width:64px;height:64px;background-color:#dcfce7;border-radius:50%;line-height:64px;font-size:32px;">
          &#10003;
        </div>
      </div>
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;text-align:center;">Payment Received!</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;text-align:center;">
        Great news! <strong>${payerContact}</strong> has completed the payment of <strong>${formatCurrency(total)}</strong> for your order.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:20px;width:100%;">
        <tr>
          <td style="text-align:center;">
            <p style="margin:0 0 4px;color:#71717a;font-size:13px;">Amount Paid</p>
            <p style="margin:0;color:#22c55e;font-size:28px;font-weight:700;">${formatCurrency(total)}</p>
          </td>
        </tr>
      </table>
      
      <a href="${BASE_URL}/track-order" style="display:inline-block;padding:14px 28px;background-color:#f4f4f5;color:#18181b;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;width:100%;text-align:center;box-sizing:border-box;">
        View Order Details
      </a>
    `;
    return getBaseTemplate(content, 'Your payment request has been paid!');
  },

  paymentCompletedToMerchant: (businessName: string, buyerEmail: string, total: string, transactionId: string): string => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">New Payment Received</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi <strong>${businessName}</strong>,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        A payment has been completed through Payforme.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;width:100%;">
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #e4e4e7;">
            <p style="margin:0;color:#71717a;font-size:13px;">Amount</p>
            <p style="margin:4px 0 0;color:#22c55e;font-size:20px;font-weight:700;">${formatCurrency(total)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;border-bottom:1px solid #e4e4e7;">
            <p style="margin:0;color:#71717a;font-size:13px;">Buyer</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:15px;font-weight:500;">${buyerEmail}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 16px;">
            <p style="margin:0;color:#71717a;font-size:13px;">Transaction ID</p>
            <p style="margin:4px 0 0;color:#18181b;font-size:13px;font-family:monospace;">${transactionId}</p>
          </td>
        </tr>
      </table>
      
      <a href="${BASE_URL}/merchant/dashboard" style="display:inline-block;padding:14px 28px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
        View in Dashboard
      </a>
    `;
    return getBaseTemplate(content, `Payment of ${formatCurrency(total)} received`);
  },

  refundNotification: (recipientType: 'buyer' | 'payer', amount: string, originalTotal: string): string => {
    const isFullRefund = parseFloat(amount) >= parseFloat(originalTotal);
    const content = `
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;width:64px;height:64px;background-color:#fef3c7;border-radius:50%;line-height:64px;font-size:32px;">
          &#8634;
        </div>
      </div>
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;text-align:center;">
        ${isFullRefund ? 'Full Refund Processed' : 'Partial Refund Processed'}
      </h2>
      <p style="margin:0 0 24px;color:#3f3f46;font-size:16px;line-height:1.6;text-align:center;">
        A refund has been issued for your ${recipientType === 'buyer' ? 'order' : 'payment'}.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:20px;width:100%;">
        <tr>
          <td style="text-align:center;">
            <p style="margin:0 0 4px;color:#71717a;font-size:13px;">Refund Amount</p>
            <p style="margin:0;color:#f59e0b;font-size:28px;font-weight:700;">${formatCurrency(amount)}</p>
          </td>
        </tr>
      </table>
      
      <p style="margin:0;color:#71717a;font-size:14px;text-align:center;">
        The refund should appear in your account within 5-10 business days.
      </p>
    `;
    return getBaseTemplate(content, `Refund of ${formatCurrency(amount)} has been processed`);
  },

  cancellationNotification: (recipientType: 'buyer' | 'payer', reason: string): string => {
    const content = `
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;width:64px;height:64px;background-color:#fee2e2;border-radius:50%;line-height:64px;font-size:32px;">
          &#10005;
        </div>
      </div>
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;text-align:center;">
        ${recipientType === 'buyer' ? 'Order' : 'Payment Request'} Cancelled
      </h2>
      <p style="margin:0 0 24px;color:#3f3f46;font-size:16px;line-height:1.6;text-align:center;">
        This ${recipientType === 'buyer' ? 'order' : 'payment request'} has been cancelled.
      </p>
      
      <table role="presentation" style="margin:0 0 24px;background-color:#fafafa;border-radius:8px;padding:20px;width:100%;">
        <tr>
          <td>
            <p style="margin:0 0 8px;color:#71717a;font-size:13px;">Reason</p>
            <p style="margin:0;color:#18181b;font-size:15px;">${reason}</p>
          </td>
        </tr>
      </table>
      
      <p style="margin:0;color:#71717a;font-size:14px;text-align:center;">
        If you have any questions, please contact the merchant.
      </p>
    `;
    return getBaseTemplate(content, `Your ${recipientType === 'buyer' ? 'order' : 'payment request'} has been cancelled`);
  },
};

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const { client, fromEmail } = getResendClient();
    
    await client.emails.send({
      from: fromEmail || 'Payforme <onboarding@resend.dev>',
      to,
      subject,
      html,
    });
    
    console.log(`Email sent successfully to ${to}: ${subject}`);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export const emailService = {
  sendMerchantWelcome: async (email: string, businessName: string) => {
    return sendEmail(email, 'Welcome to Payforme!', emailTemplates.merchantWelcome(businessName));
  },

  sendMerchantLoginAlert: async (email: string, businessName: string, ipAddress?: string) => {
    return sendEmail(email, 'New Login to Your Payforme Account', emailTemplates.merchantLogin(businessName, ipAddress));
  },

  sendMerchantPasswordReset: async (email: string, businessName: string, resetToken: string) => {
    return sendEmail(email, 'Reset Your Payforme Password', emailTemplates.merchantPasswordReset(businessName, resetToken));
  },

  sendMerchantPasswordResetConfirmation: async (email: string, businessName: string) => {
    const content = `
      <h2 style="margin:0 0 16px;color:#18181b;font-size:24px;font-weight:600;">Password Reset Complete</h2>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Hi <strong>${businessName}</strong>,
      </p>
      <p style="margin:0 0 20px;color:#3f3f46;font-size:16px;line-height:1.6;">
        Your Payforme merchant account password has been successfully reset. You can now log in with your new password.
      </p>
      <p style="margin:0 0 24px;color:#3f3f46;font-size:16px;line-height:1.6;">
        If you did not make this change, please contact our support team immediately as your account may be compromised.
      </p>
      <a href="${BASE_URL}/merchant/login" style="display:inline-block;padding:14px 28px;background-color:#7c3bed;background-image:linear-gradient(135deg,#7c3bed 0%,#e92063 100%);color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;">
        Log In to Your Account
      </a>
    `;
    return sendEmail(email, 'Password Reset Successful', getBaseTemplate(content, 'Your Payforme password has been successfully reset'));
  },

  sendAdminLoginAlert: async (adminEmail: string, username: string, ipAddress?: string) => {
    return sendEmail(adminEmail, 'Admin Login Alert', emailTemplates.adminLoginAlert(username, ipAddress));
  },

  sendNewMerchantNotification: async (adminEmail: string, businessName: string, merchantEmail: string) => {
    return sendEmail(adminEmail, 'New Merchant Registration', emailTemplates.newMerchantRegistration(businessName, merchantEmail));
  },

  sendPaymentRequestToPayer: async (
    payerEmail: string, 
    buyerEmail: string, 
    total: string, 
    items: Array<{name: string, price: string, quantity: number}>,
    paymentRequestId: string
  ) => {
    const paymentLink = `${BASE_URL}/pay/${paymentRequestId}`;
    return sendEmail(payerEmail, `Payment Request for ${formatCurrency(total)}`, emailTemplates.paymentRequestToPayer('', buyerEmail, total, items, paymentLink));
  },

  sendPaymentRequestConfirmationToBuyer: async (
    buyerEmail: string,
    payerContact: string,
    total: string,
    accessPin: string,
    items: Array<{name: string, price: string, quantity: number}>
  ) => {
    return sendEmail(buyerEmail, 'Your Payment Request Has Been Sent', emailTemplates.paymentRequestConfirmationToBuyer(buyerEmail, payerContact, total, accessPin, items));
  },

  sendPaymentCompletedToPayer: async (payerEmail: string, total: string, items: Array<{name: string, price: string, quantity: number}>) => {
    return sendEmail(payerEmail, 'Payment Successful - Receipt', emailTemplates.paymentCompletedToPayer(total, items));
  },

  sendPaymentCompletedToBuyer: async (buyerEmail: string, payerContact: string, total: string) => {
    return sendEmail(buyerEmail, 'Your Payment Has Been Received!', emailTemplates.paymentCompletedToBuyer(payerContact, total));
  },

  sendPaymentCompletedToMerchant: async (merchantEmail: string, businessName: string, buyerEmail: string, total: string, transactionId: string) => {
    return sendEmail(merchantEmail, `New Payment Received - ${formatCurrency(total)}`, emailTemplates.paymentCompletedToMerchant(businessName, buyerEmail, total, transactionId));
  },

  sendRefundNotification: async (email: string, recipientType: 'buyer' | 'payer', amount: string, originalTotal: string) => {
    return sendEmail(email, 'Refund Processed', emailTemplates.refundNotification(recipientType, amount, originalTotal));
  },

  sendCancellationNotification: async (email: string, recipientType: 'buyer' | 'payer', reason: string) => {
    return sendEmail(email, `${recipientType === 'buyer' ? 'Order' : 'Payment Request'} Cancelled`, emailTemplates.cancellationNotification(recipientType, reason));
  },

  sendGenericEmail: async (to: string, subject: string, htmlContent: string) => {
    return sendEmail(to, subject, htmlContent);
  },
};
