# Payforme Documentation

## Table of Contents
1. [Overview](#overview)
2. [Core Concepts](#core-concepts)
3. [How It Works](#how-it-works)
4. [User Guides](#user-guides)
   - [For Merchants](#merchant-guide)
   - [For Buyers](#buyer-guide)
   - [For Payers](#payer-guide)
   - [For Administrators](#admin-guide)
5. [API Reference](#api-reference)
6. [Subscription Plans](#subscription-plans)
7. [Email Notifications](#email-notifications)
8. [Security & Compliance](#security--compliance)
9. [Troubleshooting](#troubleshooting)

---

## Overview

### What is Payforme?

Payforme is a third-party payment processing platform that enables checkout scenarios where one person (the buyer) shops and another person (the payer) completes the payment. This innovative approach to e-commerce payments solves real-world scenarios that traditional checkout systems cannot handle.

### Mission

Payforme empowers merchants to offer flexible payment options and helps customers get what they need, when they need it. We believe payment should adapt to real-life situations—gifts, family support, shared purchases, and more.

### Key Use Cases

- **Gift Economy**: Recipients request, givers pay. Perfect for birthdays, holidays, and special occasions.
- **Parent Control**: Kids shop online. Parents approve and pay. Full visibility, total control.
- **Business Expenses**: Employees select items, finance department processes payment.
- **Group Purchases**: One person organizes, another pays for group orders.
- **Caregiver Scenarios**: Caregivers shop for those they assist, families process payments.

### Why Payforme?

| Feature | Traditional Checkout | Payforme |
|---------|---------------------|----------|
| Single-party payments | ✓ | ✓ |
| Third-party payments | ✗ | ✓ |
| No payer account required | ✗ | ✓ |
| Order tracking with PIN | ✗ | ✓ |
| Gift-ready checkout | ✗ | ✓ |
| Automatic notifications | Limited | Full lifecycle |

---

## Core Concepts

### Three-Party Transaction Model

Payforme operates on a three-party model that separates shopping from payment:

1. **Merchant**: The business selling goods/services, integrates Payforme API
2. **Buyer**: The person shopping and selecting items
3. **Payer**: The person who receives the payment request and completes the transaction

### Key Terms

- **Payment Request**: A record created when a buyer requests payment from a payer
- **Access PIN**: A 4-digit code given to buyers for tracking their orders
- **Payforme API Key**: Unique identifier for merchants to authenticate API calls
- **Payment Intent**: Stripe object representing the payment to be collected

### Status Lifecycle

Payment requests progress through these statuses:

```
                    ┌─────────────────┐
                    │                 │
                    ▼                 │
pending ──────► paid ──────► refunded │
    │               │                 │
    │               └──► partially_refunded
    │
    └──────► cancelled
```

| Status | Description |
|--------|-------------|
| `pending` | Payment request created, awaiting payer action |
| `paid` | Payment successfully completed via Stripe |
| `refunded` | Full refund issued by merchant |
| `partially_refunded` | Partial refund issued by merchant |
| `cancelled` | Payment request cancelled before payment |

---

## How It Works

### The Payforme Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: Customer Shops                                        │
│  Browse products and add items to cart at merchant's store     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: Select Payforme Checkout                              │
│  Choose "Pay via Someone Else" option at checkout              │
│  Enter payer's email address                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: Payer Receives Notification                           │
│  Secure payment link sent via email                            │
│  Link shows order details and total amount                     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 4: Payer Completes Payment                               │
│  Review items, enter card details via Stripe                   │
│  No account creation required                                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│  STEP 5: Confirmation                                          │
│  Both parties receive confirmation emails                      │
│  Merchant notified of completed payment                        │
│  Buyer can track order using email + PIN                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## User Guides

### Merchant Guide

#### Getting Started

1. **Sign Up**: Visit `/merchant/signup` and create your account
   - Provide business name
   - Email address
   - Secure password
   - Optional website URL

2. **Configure Stripe Keys**: In Settings, add your Stripe credentials
   - Stripe Publishable Key (starts with `pk_`)
   - Stripe Secret Key (starts with `sk_`)
   
3. **Get Your API Key**: Your unique Payforme API key is generated automatically
   - Find it in your dashboard
   - Use it to authenticate API requests

#### Dashboard Features

- **Overview Stats**: View total transactions, revenue, pending/completed payments
- **Transaction Management**: Monitor all payment requests
- **Refund Processing**: Issue full or partial refunds
- **Order Cancellation**: Cancel pending payment requests

#### API Integration

Add Payforme checkout to your store:

```javascript
// Create a payment request
const response = await fetch('/api/payment-requests', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_PAYFORME_API_KEY'
  },
  body: JSON.stringify({
    merchantId: 'your-merchant-id',
    buyerEmail: 'buyer@example.com',
    payerContactType: 'email',
    payerContact: 'payer@example.com',
    items: [
      { name: 'Product Name', price: 29.99, quantity: 1, image: 'url' }
    ]
  })
});

const paymentRequest = await response.json();
// Redirect buyer to confirmation page
// Payer receives email with payment link
```

#### Subscription Management

Access `/merchant/subscription` to:
- View current plan and usage
- Upgrade to higher tiers
- Switch between monthly/yearly billing
- View billing history

#### Password Reset

1. Visit `/merchant/forgot-password`
2. Enter your registered email
3. Check email for reset link (valid 24 hours)
4. Set new password at `/merchant/reset-password`

---

### Buyer Guide

#### How to Shop with Payforme

1. **Browse & Select**: Shop at any Payforme-enabled merchant
2. **Choose Payforme Checkout**: Select the option to have someone else pay
3. **Enter Payer Details**: Provide the payer's email address
4. **Submit Request**: Complete the checkout to send the payment request

#### What You'll Receive

After submitting a payment request:
- **Confirmation Email**: Details of your order
- **4-Digit Access PIN**: Used to track your order status
- **Order Summary**: List of items and total amount

#### Tracking Your Orders

1. Visit `/track-order`
2. Enter your email address
3. Enter your 4-digit PIN
4. View all your payment requests and their status

---

### Payer Guide

#### Completing a Payment

1. **Receive Email**: You'll get an email with payment details
2. **Review Order**: Click the secure link to see:
   - Who is requesting payment
   - Items being purchased
   - Total amount due
3. **Pay Securely**: Enter your card details (processed by Stripe)
4. **Get Receipt**: Receive confirmation email with receipt

#### What You Need to Know

- **No Account Required**: Complete payments without creating an account
- **Secure Processing**: All payments processed through Stripe
- **Transparent Pricing**: See exactly what you're paying for
- **Email Receipt**: Automatic receipt sent after payment

---

### Admin Guide

#### Accessing Admin Portal

1. Navigate to `/payforme-admin-portal`
2. Login with admin credentials
3. Initial setup: create the first admin once, using the `ADMIN_SETUP_TOKEN` value from the Render dashboard:
   ```bash
   curl -X POST https://payforme.cloud/api/admin/setup \
     -H "Content-Type: application/json" \
     -H "X-Setup-Token: <ADMIN_SETUP_TOKEN>" \
     -d '{"username":"you","password":"a-long-password","email":"you@example.com"}'
   ```
   The route refuses to run once any admin exists.

#### Dashboard Sections

**Overview Stats**
- Total merchants (active/inactive)
- Transaction volume and revenue
- Pending vs completed payments

**Merchant Management**
- View all registered merchants
- Activate or suspend accounts
- Search merchants by name/email
- Initiate password resets
- View individual merchant details and stats

**Subscription Management**
- Configure subscription tiers (Free, Entry, Pro)
- Set pricing and transaction limits
- Manage Stripe price IDs for billing
- View subscriber stats (MRR/ARR)

**Transaction Monitoring**
- View all platform transactions
- Filter by status, merchant, date
- Access transaction details

**Activity Logs**
- Track admin and merchant actions
- Audit trail for compliance
- Filter by user type and action

**Admin Management**
- Create additional admin accounts
- View all administrators

---

## API Reference

### Authentication

All merchant API endpoints require authentication via session cookie or API key.

```
Cookie: merchant_session=<token>
```

### Endpoints

#### Payment Requests

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/payment-requests` | Create new payment request |
| `GET` | `/api/payment-requests/:id` | Get payment request details |
| `POST` | `/api/payment-requests/:id/create-payment-intent` | Create Stripe payment intent |
| `POST` | `/api/payment-requests/:id/mark-paid` | Mark payment as complete |

**Create Payment Request**

```http
POST /api/payment-requests
Content-Type: application/json

{
  "merchantId": "uuid",
  "buyerEmail": "buyer@example.com",
  "payerContactType": "email",
  "payerContact": "payer@example.com",
  "items": [
    {
      "name": "Product Name",
      "price": 29.99,
      "quantity": 1,
      "image": "https://example.com/image.jpg"
    }
  ]
}
```

**Response**
```json
{
  "id": "uuid",
  "buyerEmail": "buyer@example.com",
  "payerContactType": "email",
  "payerContact": "payer@example.com",
  "status": "pending",
  "subtotal": "29.99",
  "tax": "2.40",
  "total": "32.39",
  "accessPin": "1234",
  "items": [...]
}
```

#### Order History

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/order-history?email=X&pin=XXXX` | Get orders by email + PIN |

#### Merchant Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/merchant/signup` | Create merchant account |
| `POST` | `/api/merchant/login` | Authenticate merchant |
| `POST` | `/api/merchant/logout` | End session |
| `GET` | `/api/merchant/me` | Get current merchant |
| `POST` | `/api/merchant/stripe-keys` | Update Stripe credentials |
| `POST` | `/api/merchant/regenerate-api-key` | Generate new API key |
| `GET` | `/api/merchant/stats` | Get merchant statistics |
| `GET` | `/api/merchant/transactions` | List merchant transactions |
| `POST` | `/api/merchant/transactions/:id/refund` | Issue refund |
| `POST` | `/api/merchant/transactions/:id/cancel` | Cancel transaction |
| `POST` | `/api/merchant/forgot-password` | Request password reset |
| `POST` | `/api/merchant/reset-password` | Reset password with token |

#### Subscription Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/subscription-tiers` | List available tiers (public) |
| `GET` | `/api/merchant/subscription` | Get current subscription |
| `POST` | `/api/merchant/subscription` | Create/update subscription |
| `POST` | `/api/merchant/subscription/confirm` | Confirm Stripe subscription |
| `POST` | `/api/merchant/subscription/cancel` | Cancel subscription |

#### Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/admin/login` | Admin authentication |
| `POST` | `/api/admin/logout` | End admin session |
| `GET` | `/api/admin/me` | Get current admin |
| `GET` | `/api/admin/stats` | Platform statistics |
| `GET` | `/api/admin/merchants` | List all merchants |
| `GET` | `/api/admin/merchants/:id` | Get merchant details |
| `GET` | `/api/admin/merchants/search?q=X` | Search merchants |
| `PATCH` | `/api/admin/merchants/:id/status` | Update merchant status |
| `POST` | `/api/admin/merchants/:id/password-reset` | Trigger password reset |
| `GET` | `/api/admin/transactions` | All platform transactions |
| `GET` | `/api/admin/subscriptions` | Subscription stats & list |
| `GET` | `/api/admin/activity-logs` | Activity audit logs |
| `GET` | `/api/admin/admins` | List administrators |
| `POST` | `/api/admin/admins` | Create new admin |
| `GET` | `/api/admin/subscription-tiers` | List tiers (admin) |
| `POST` | `/api/admin/subscription-tiers` | Create tier |
| `PATCH` | `/api/admin/subscription-tiers/:id` | Update tier |
| `DELETE` | `/api/admin/subscription-tiers/:id` | Delete tier |
| `GET` | `/api/admin/platform-settings` | Get platform settings |
| `POST` | `/api/admin/platform-settings` | Update settings |

---

## Subscription Plans

### Available Tiers

| Feature | Free | Entry | Pro |
|---------|------|-------|-----|
| Monthly Price | $0 | $29 | $99 |
| Yearly Price | $0 | $290 | $990 |
| Transaction Limit | 10/month | 100/month | Unlimited |
| Max Transaction | $100 | $1,000 | Unlimited |
| API Access | Basic | Full | Full |
| Priority Support | - | Email | Email + Phone |
| Custom Branding | - | - | ✓ |

### Billing

- **Monthly Billing**: Pay each month, cancel anytime
- **Yearly Billing**: Save ~17% with annual payment
- **Proration**: Upgrades are prorated; credit applied to new plan
- **Cancellation**: Service continues until end of billing period

### Subscription Limits

When limits are exceeded:
- API returns `403` status code
- Error code: `SUBSCRIPTION_LIMIT_EXCEEDED`
- Merchant receives upgrade prompt

---

## Email Notifications

Payforme sends branded, responsive email notifications for all major events:

### Merchant Emails

| Event | Recipient | Description |
|-------|-----------|-------------|
| Welcome | Merchant | Account creation confirmation |
| Login Alert | Merchant | New login notification |
| Password Reset | Merchant | Reset link (24hr expiry) |
| Password Reset Confirmation | Merchant | Password changed confirmation |
| New Payment | Merchant | Payment completed notification |

### Buyer Emails

| Event | Recipient | Description |
|-------|-----------|-------------|
| Request Confirmation | Buyer | Payment request sent, includes PIN |
| Payment Completed | Buyer | Payer has paid notification |
| Refund Notification | Buyer | Refund processed |
| Cancellation | Buyer | Order cancelled |

### Payer Emails

| Event | Recipient | Description |
|-------|-----------|-------------|
| Payment Request | Payer | Request with payment link |
| Payment Receipt | Payer | Payment confirmation |
| Refund Notification | Payer | Refund processed |
| Cancellation | Payer | Order cancelled |

### Admin Emails

| Event | Recipient | Description |
|-------|-----------|-------------|
| Login Alert | All Admins | Admin login notification |
| New Merchant | All Admins | New registration alert |

---

## Security & Compliance

### Data Protection

- **Encryption at Rest**: All sensitive data encrypted in database
- **Encryption in Transit**: TLS 1.3 for all communications
- **Password Hashing**: bcrypt with secure salt rounds
- **API Key Security**: Unique keys per merchant, revocable

### Payment Security

- **PCI Compliance**: Payment processing via Stripe (PCI DSS Level 1)
- **No Card Storage**: Payforme never stores card numbers
- **Payment Intent Verification**: Server-side validation of Stripe payments
- **Secure Payment Links**: Unique, time-limited payment URLs

### Access Control

- **Session Management**: HTTP-only cookies, secure flags in production
- **Role Separation**: Merchant and Admin authentication isolated
- **Activity Logging**: All sensitive operations logged

### API Security

- **Input Validation**: Zod schemas validate all requests
- **Rate Limiting**: Protection against abuse
- **CORS Configuration**: Restricted origins

---

## Troubleshooting

### Common Issues

#### "Payment request not found"
- Verify the payment request ID is correct
- Check if the request was cancelled or deleted

#### "Invalid credentials"
- Ensure email and password are correct
- Try password reset if forgotten
- Check if account is suspended

#### "Subscription limit exceeded"
- Review current plan limits
- Upgrade to higher tier for more capacity

#### "Stripe keys not configured"
- Add valid Stripe keys in Settings
- Ensure keys match your Stripe account mode (test/live)

#### "Payment intent does not match"
- Verify the payment intent was created for this request
- Check for duplicate payment attempts

### Getting Help

1. **Documentation**: Review this guide thoroughly
2. **API Docs**: Check endpoint specifications
3. **Contact Support**: Available through your subscription tier

---

## Quick Start Checklist

### For Merchants

- [ ] Create merchant account
- [ ] Verify email
- [ ] Add Stripe credentials
- [ ] Choose subscription plan
- [ ] Integrate API into checkout
- [ ] Test with demo store

### For Developers

- [ ] Review API documentation
- [ ] Get Payforme API key
- [ ] Implement create payment request
- [ ] Handle payment callbacks
- [ ] Test order tracking

---

*Documentation Version: 1.0*
*Last Updated: December 2024*
