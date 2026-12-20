import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Users, CreditCard, Shield, Code2, Mail, HelpCircle, Layers } from "lucide-react";
import { Link } from "wouter";

export default function FullDocumentation() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-8">
            <Link href="/docs">
              <Button variant="ghost" className="gap-2 mb-4" data-testid="button-back-to-docs">
                <ArrowLeft className="h-4 w-4" />
                Back to API Docs
              </Button>
            </Link>
            <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
              <BookOpen className="h-10 w-10 text-primary" />
              Payforme Documentation
            </h1>
            <p className="text-xl text-muted-foreground">
              Complete guide to using Payforme's third-party payment processing platform
            </p>
          </div>

          <nav className="mb-12">
            <Card>
              <CardContent className="py-6">
                <h2 className="font-semibold mb-4">Table of Contents</h2>
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
                  <a href="#overview" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span>Overview</span>
                  </a>
                  <a href="#how-it-works" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Layers className="h-4 w-4 text-primary" />
                    <span>How It Works</span>
                  </a>
                  <a href="#user-guides" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Users className="h-4 w-4 text-primary" />
                    <span>User Guides</span>
                  </a>
                  <a href="#api-reference" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Code2 className="h-4 w-4 text-primary" />
                    <span>API Reference</span>
                  </a>
                  <a href="#subscriptions" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <CreditCard className="h-4 w-4 text-primary" />
                    <span>Subscription Plans</span>
                  </a>
                  <a href="#emails" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Mail className="h-4 w-4 text-primary" />
                    <span>Email Notifications</span>
                  </a>
                  <a href="#security" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Shield className="h-4 w-4 text-primary" />
                    <span>Security</span>
                  </a>
                  <a href="#troubleshooting" className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors">
                    <HelpCircle className="h-4 w-4 text-primary" />
                    <span>Troubleshooting</span>
                  </a>
                </div>
              </CardContent>
            </Card>
          </nav>

          <article className="prose prose-slate dark:prose-invert max-w-none">
            <section id="overview" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <BookOpen className="h-8 w-8 text-primary" />
                Overview
              </h2>
              
              <Card className="mb-6">
                <CardContent className="py-6">
                  <h3 className="text-xl font-semibold mb-3">What is Payforme?</h3>
                  <p className="text-muted-foreground mb-4">
                    Payforme is a third-party payment processing platform that enables checkout scenarios where one person (the buyer) shops and another person (the payer) completes the payment. This innovative approach to e-commerce payments solves real-world scenarios that traditional checkout systems cannot handle.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-3 mt-6">Key Use Cases</h3>
                  <ul className="space-y-2 text-muted-foreground">
                    <li><strong>Gift Economy:</strong> Recipients request, givers pay. Perfect for birthdays, holidays, and special occasions.</li>
                    <li><strong>Parent Control:</strong> Kids shop online. Parents approve and pay. Full visibility, total control.</li>
                    <li><strong>Business Expenses:</strong> Employees select items, finance department processes payment.</li>
                    <li><strong>Group Purchases:</strong> One person organizes, another pays for group orders.</li>
                    <li><strong>Caregiver Scenarios:</strong> Caregivers shop for those they assist, families process payments.</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-6">
                  <h3 className="text-xl font-semibold mb-4">Core Concepts</h3>
                  
                  <div className="grid gap-4 md:grid-cols-3 mb-6">
                    <div className="p-4 rounded-lg bg-muted">
                      <h4 className="font-semibold mb-2">Merchant</h4>
                      <p className="text-sm text-muted-foreground">The business selling goods/services, integrates Payforme API</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <h4 className="font-semibold mb-2">Buyer</h4>
                      <p className="text-sm text-muted-foreground">The person shopping and selecting items</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <h4 className="font-semibold mb-2">Payer</h4>
                      <p className="text-sm text-muted-foreground">The person who receives the payment request and completes the transaction</p>
                    </div>
                  </div>

                  <h4 className="font-semibold mb-3">Payment Status Lifecycle</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-4">Status</th>
                          <th className="text-left py-2 px-4">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-muted px-2 py-1 rounded">pending</code></td>
                          <td className="py-2 px-4 text-muted-foreground">Payment request created, awaiting payer action</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-1 rounded text-green-800 dark:text-green-200">paid</code></td>
                          <td className="py-2 px-4 text-muted-foreground">Payment successfully completed via Stripe</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded text-yellow-800 dark:text-yellow-200">refunded</code></td>
                          <td className="py-2 px-4 text-muted-foreground">Full refund issued by merchant</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded text-yellow-800 dark:text-yellow-200">partially_refunded</code></td>
                          <td className="py-2 px-4 text-muted-foreground">Partial refund issued by merchant</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4"><code className="bg-red-100 dark:bg-red-900 px-2 py-1 rounded text-red-800 dark:text-red-200">cancelled</code></td>
                          <td className="py-2 px-4 text-muted-foreground">Payment request cancelled before payment</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="how-it-works" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Layers className="h-8 w-8 text-primary" />
                How It Works
              </h2>
              
              <Card>
                <CardContent className="py-6">
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
                      <div>
                        <h3 className="font-semibold">Customer Shops</h3>
                        <p className="text-muted-foreground">Browse products and add items to cart at merchant's store</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
                      <div>
                        <h3 className="font-semibold">Select Payforme Checkout</h3>
                        <p className="text-muted-foreground">Choose "Pay via Someone Else" option and enter payer's email address</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</div>
                      <div>
                        <h3 className="font-semibold">Payer Receives Notification</h3>
                        <p className="text-muted-foreground">Secure payment link sent via email showing order details and total amount</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">4</div>
                      <div>
                        <h3 className="font-semibold">Payer Completes Payment</h3>
                        <p className="text-muted-foreground">Review items, enter card details via Stripe - no account creation required</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">5</div>
                      <div>
                        <h3 className="font-semibold">Confirmation</h3>
                        <p className="text-muted-foreground">Both parties receive confirmation emails. Buyer can track order using email + PIN</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="user-guides" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Users className="h-8 w-8 text-primary" />
                User Guides
              </h2>
              
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardContent className="py-6">
                    <h3 className="text-xl font-semibold mb-4">For Merchants</h3>
                    <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                      <li><strong>Sign Up:</strong> Create account at <code>/merchant/signup</code></li>
                      <li><strong>Configure Stripe:</strong> Add your Stripe keys in Settings</li>
                      <li><strong>Get API Key:</strong> Find your Payforme API key in dashboard</li>
                      <li><strong>Integrate:</strong> Add Payforme checkout to your store</li>
                      <li><strong>Manage:</strong> View transactions, issue refunds, track orders</li>
                    </ol>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="text-xl font-semibold mb-4">For Buyers</h3>
                    <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                      <li><strong>Shop:</strong> Browse at any Payforme-enabled merchant</li>
                      <li><strong>Select:</strong> Choose "Pay via Someone Else" at checkout</li>
                      <li><strong>Enter Payer:</strong> Provide the payer's email address</li>
                      <li><strong>Receive:</strong> Get confirmation email with 4-digit PIN</li>
                      <li><strong>Track:</strong> Use email + PIN at <code>/track-order</code></li>
                    </ol>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="text-xl font-semibold mb-4">For Payers</h3>
                    <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                      <li><strong>Receive:</strong> Get email with payment request details</li>
                      <li><strong>Review:</strong> Click link to see items and total</li>
                      <li><strong>Pay:</strong> Enter card details (no account needed)</li>
                      <li><strong>Confirm:</strong> Receive payment receipt via email</li>
                    </ol>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="text-xl font-semibold mb-4">For Administrators</h3>
                    <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                      <li><strong>Access:</strong> Login at <code>/payforme-admin-portal</code></li>
                      <li><strong>Monitor:</strong> View platform stats and transactions</li>
                      <li><strong>Manage:</strong> Activate/suspend merchants</li>
                      <li><strong>Configure:</strong> Set subscription tiers and pricing</li>
                      <li><strong>Audit:</strong> Review activity logs</li>
                    </ol>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section id="api-reference" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Code2 className="h-8 w-8 text-primary" />
                API Reference
              </h2>
              
              <Card className="mb-6">
                <CardContent className="py-6">
                  <h3 className="text-xl font-semibold mb-4">Payment Request Endpoints</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-4">Method</th>
                          <th className="text-left py-2 px-4">Endpoint</th>
                          <th className="text-left py-2 px-4">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/payment-requests</td>
                          <td className="py-2 px-4 text-muted-foreground">Create new payment request</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-blue-800 dark:text-blue-200">GET</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/payment-requests/:id</td>
                          <td className="py-2 px-4 text-muted-foreground">Get payment request details</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/payment-requests/:id/create-payment-intent</td>
                          <td className="py-2 px-4 text-muted-foreground">Create Stripe payment intent</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/payment-requests/:id/mark-paid</td>
                          <td className="py-2 px-4 text-muted-foreground">Mark payment as complete</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="mb-6">
                <CardContent className="py-6">
                  <h3 className="text-xl font-semibold mb-4">Merchant Endpoints</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-4">Method</th>
                          <th className="text-left py-2 px-4">Endpoint</th>
                          <th className="text-left py-2 px-4">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/signup</td>
                          <td className="py-2 px-4 text-muted-foreground">Create merchant account</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/login</td>
                          <td className="py-2 px-4 text-muted-foreground">Authenticate merchant</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-blue-800 dark:text-blue-200">GET</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/me</td>
                          <td className="py-2 px-4 text-muted-foreground">Get current merchant</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-blue-800 dark:text-blue-200">GET</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/stats</td>
                          <td className="py-2 px-4 text-muted-foreground">Get merchant statistics</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-blue-100 dark:bg-blue-900 px-2 py-0.5 rounded text-blue-800 dark:text-blue-200">GET</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/transactions</td>
                          <td className="py-2 px-4 text-muted-foreground">List merchant transactions</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/transactions/:id/refund</td>
                          <td className="py-2 px-4 text-muted-foreground">Issue refund</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4"><code className="bg-green-100 dark:bg-green-900 px-2 py-0.5 rounded text-green-800 dark:text-green-200">POST</code></td>
                          <td className="py-2 px-4 font-mono text-xs">/api/merchant/transactions/:id/cancel</td>
                          <td className="py-2 px-4 text-muted-foreground">Cancel transaction</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="py-6">
                  <h3 className="text-xl font-semibold mb-4">Example: Create Payment Request</h3>
                  <pre className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
{`POST /api/payment-requests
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
}`}
                  </pre>
                </CardContent>
              </Card>
            </section>

            <section id="subscriptions" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <CreditCard className="h-8 w-8 text-primary" />
                Subscription Plans
              </h2>
              
              <Card>
                <CardContent className="py-6">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">Feature</th>
                          <th className="text-center py-3 px-4">Free</th>
                          <th className="text-center py-3 px-4">Entry</th>
                          <th className="text-center py-3 px-4">Pro</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="py-3 px-4 font-medium">Monthly Price</td>
                          <td className="py-3 px-4 text-center">$0</td>
                          <td className="py-3 px-4 text-center">$29</td>
                          <td className="py-3 px-4 text-center">$99</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-3 px-4 font-medium">Yearly Price</td>
                          <td className="py-3 px-4 text-center">$0</td>
                          <td className="py-3 px-4 text-center">$290</td>
                          <td className="py-3 px-4 text-center">$990</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-3 px-4 font-medium">Transaction Limit</td>
                          <td className="py-3 px-4 text-center">10/month</td>
                          <td className="py-3 px-4 text-center">100/month</td>
                          <td className="py-3 px-4 text-center">Unlimited</td>
                        </tr>
                        <tr className="border-b">
                          <td className="py-3 px-4 font-medium">Max Transaction</td>
                          <td className="py-3 px-4 text-center">$100</td>
                          <td className="py-3 px-4 text-center">$1,000</td>
                          <td className="py-3 px-4 text-center">Unlimited</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-medium">API Access</td>
                          <td className="py-3 px-4 text-center">Basic</td>
                          <td className="py-3 px-4 text-center">Full</td>
                          <td className="py-3 px-4 text-center">Full</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section id="emails" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Mail className="h-8 w-8 text-primary" />
                Email Notifications
              </h2>
              
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Merchant Emails</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>Welcome - Account creation confirmation</li>
                      <li>Login Alert - New login notification</li>
                      <li>Password Reset - Reset link (24hr expiry)</li>
                      <li>Password Reset Confirmation - Password changed</li>
                      <li>New Payment - Payment completed notification</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Buyer Emails</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>Request Confirmation - Payment request sent, includes PIN</li>
                      <li>Payment Completed - Payer has paid notification</li>
                      <li>Refund Notification - Refund processed</li>
                      <li>Cancellation - Order cancelled</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Payer Emails</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>Payment Request - Request with payment link</li>
                      <li>Payment Receipt - Payment confirmation</li>
                      <li>Refund Notification - Refund processed</li>
                      <li>Cancellation - Order cancelled</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Admin Emails</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>Login Alert - Admin login notification</li>
                      <li>New Merchant - New registration alert</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section id="security" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                Security & Compliance
              </h2>
              
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Data Protection</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>Encryption at Rest - All sensitive data encrypted</li>
                      <li>Encryption in Transit - TLS 1.3 for all communications</li>
                      <li>Password Hashing - bcrypt with secure salt rounds</li>
                      <li>API Key Security - Unique keys per merchant, revocable</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6">
                    <h3 className="font-semibold mb-4">Payment Security</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>PCI Compliance - Processing via Stripe (PCI DSS Level 1)</li>
                      <li>No Card Storage - Payforme never stores card numbers</li>
                      <li>Payment Intent Verification - Server-side validation</li>
                      <li>Secure Payment Links - Unique, time-limited URLs</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            <section id="troubleshooting" className="mb-16">
              <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                <HelpCircle className="h-8 w-8 text-primary" />
                Troubleshooting
              </h2>
              
              <Card>
                <CardContent className="py-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold mb-2">"Payment request not found"</h3>
                      <p className="text-sm text-muted-foreground">Verify the payment request ID is correct. Check if the request was cancelled or deleted.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">"Invalid credentials"</h3>
                      <p className="text-sm text-muted-foreground">Ensure email and password are correct. Try password reset if forgotten. Check if account is suspended.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">"Subscription limit exceeded"</h3>
                      <p className="text-sm text-muted-foreground">Review current plan limits. Upgrade to higher tier for more capacity.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">"Stripe keys not configured"</h3>
                      <p className="text-sm text-muted-foreground">Add valid Stripe keys in Settings. Ensure keys match your Stripe account mode (test/live).</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </article>

          <div className="mt-12 text-center text-muted-foreground text-sm">
            <p>Documentation Version: 1.0 | Last Updated: December 2024</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
