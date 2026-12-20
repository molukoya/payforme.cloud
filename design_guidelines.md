# Design Guidelines: Third-Party Payment Processing Platform

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Stripe Checkout and PayPal's payment flows, emphasizing trust, security, and clarity. The platform combines financial service credibility with modern SaaS aesthetics.

## Core Design Principles
1. **Trust-First Design**: Every interaction reinforces security and legitimacy
2. **Progressive Disclosure**: Guide users step-by-step through complex payment flows
3. **Dual-Audience Interface**: Seamless experience for both buyers (requesting payment) and payers (completing payment)

## Typography System
**Font Stack**: Inter for UI elements, Source Sans Pro for body content

**Hierarchy**:
- Hero Headlines: 56px/64px, font-weight 700
- Section Headers: 40px/48px, font-weight 700
- Subsection Titles: 28px/36px, font-weight 600
- Body Large: 18px/28px, font-weight 400
- Body Regular: 16px/24px, font-weight 400
- Small Text/Labels: 14px/20px, font-weight 500
- Fine Print/Legal: 12px/16px, font-weight 400

## Layout System
**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, and 24 for consistent rhythm

**Container Strategy**:
- Full-width sections: w-full with max-w-7xl centered
- Content sections: max-w-6xl
- Payment flows/forms: max-w-2xl for focused interaction
- Documentation: max-w-4xl for readability

**Vertical Rhythm**: py-16 for mobile, py-24 for desktop section spacing

## Landing Page Structure

**Hero Section** (80vh):
- Left-aligned content (60% width) with compelling headline, subheadline, dual CTAs
- Right side: Animated mockup/illustration of payment flow or product screenshots showing the checkout process
- Hero image: Abstract fintech illustration or dashboard mockup showcasing the payment request interface
- Trust indicators row below: "Trusted by X businesses" + security badges + quick stats

**How It Works** (3-column grid on desktop):
- Visual step-by-step flow with numbered icons
- Buyer flow → Payment request → Payer completion
- Each step with icon, title, 2-3 line description

**Key Benefits** (2-column asymmetric layout):
- Left: Large benefit statement with supporting text
- Right: Visual representation (screenshot or illustration)
- Alternating layout for 3-4 benefits

**Use Cases** (4-column card grid):
- Parent purchases, gift giving, group payments, business expenses
- Icon + title + brief scenario description per card

**Integration Preview**:
- Full-width dark section (#0A2540 background)
- Code snippet carousel showing API examples
- "View Full Docs" CTA button

**Demo CTA Section**:
- Split layout: Text + embedded mini demo or screenshot
- "Try Demo Store" prominent button

**Footer** (4-column):
- Product links, Resources, Company, Contact info
- Newsletter signup with email input
- Social links and trust badges

## Payment Flow Pages

**Checkout Interface** (multi-step):
- Progress indicator at top (1. Item Details → 2. Payer Info → 3. Confirmation)
- Centered card layout (max-w-2xl) with generous padding (p-8 to p-12)
- Each step clearly labeled with step number and title
- Form fields with floating labels, consistent spacing (space-y-6)
- Security badges footer: "Secured by SSL" + payment processor logos
- Sticky summary sidebar on desktop (right rail) showing item details

**Payer Payment Page**:
- Trust header: Logo + "Secure Payment Request from [Buyer Name]"
- Order summary card with item details, amount, buyer info
- Payment form below with Stripe-inspired card input styling
- Trust indicators: Lock icon + "Your payment information is secure"
- "Complete Payment" button with loading states

**Order History (Payer View)**:
- 4-digit PIN entry screen (centered, minimal design)
- After auth: Timeline-style order list
- Each order card: Date, buyer name, item, amount, status badge
- Filter/search functionality at top
- Empty state: Friendly illustration + "No payments yet"

## Demo Store (StyleFitAI)

**Store Header**:
- Logo, navigation (Shop, Cart, About), cart icon with badge
- Thin banner: "This is a demo store to test third-party payments"

**Product Grid** (3-column on desktop):
- Product cards with image, title, price, "Add to Cart" button
- Hover state: Subtle elevation increase

**Cart Page**:
- Items list with quantity controls
- Summary sidebar with total
- "Request Payment from Someone Else" primary button
- "Pay Myself" secondary option

## Documentation Pages

**API Docs Layout**:
- Sticky sidebar navigation (left, 280px width) with categorized endpoints
- Main content area (max-w-4xl) with code examples on right
- Language selector tabs: Python, JavaScript, PHP, WordPress
- Copy button on all code blocks
- Endpoint cards with method badge, URL, description, parameters table

## Component Library

**Buttons**:
- Primary: Pill-shaped (rounded-full), medium padding (px-8 py-3)
- Secondary: Outlined version
- Text buttons for tertiary actions
- All buttons: Smooth hover transitions, disabled states

**Form Inputs**:
- Floating label design
- Border on all sides (not just bottom)
- Focus state: Border color shift
- Error states: Red border + error message below

**Cards**:
- Subtle shadow (shadow-sm default, shadow-lg on hover for interactive cards)
- Rounded corners (rounded-xl)
- Consistent padding (p-6 to p-8)

**Badges**:
- Pill-shaped status indicators
- Success (green), Processing (orange), Completed (purple)
- Small size (px-3 py-1, text-sm)

**Navigation**:
- Clean horizontal nav with subtle active state underline
- Mobile: Hamburger menu with slide-in drawer

## Trust & Security Elements
- SSL badge placement in footer and payment flows
- Lock icons paired with security messaging
- PCI compliance badge
- "Powered by [Payment Processor]" attribution

## Responsive Behavior
- 3-column grids → 2-column (md) → 1-column (mobile)
- Side-by-side layouts stack on mobile
- Sticky elements become relative on mobile
- Minimum touch target: 44px height for mobile buttons

## Animations
Use sparingly:
- Subtle fade-in on scroll for landing page sections
- Button hover scale (1.02)
- Form input focus transitions
- Loading spinners on payment submission
- No distracting parallax or excessive motion