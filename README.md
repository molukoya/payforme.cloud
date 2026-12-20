# payforme.cloud
Payforme is a third-party payment processing platform that enables checkout scenarios where one person (the buyer) shops and another person (the payer) completes the payment. This innovative approach to e-commerce payments solves real-world scenarios that traditional checkout systems cannot handle.

## Stack

Express API + React (Vite) client served from one Node process, PostgreSQL via Drizzle ORM, Stripe for payments, Resend for email.

## Local development

```bash
cp .env.example .env   # fill in values
npm install
npm run db:push        # create tables
npm run dev            # http://localhost:5000
```

## Deploying on Render

`render.yaml` is a Render Blueprint that creates the `payforme` web service and the `payforme-db` Postgres database.

1. In Render: **New → Blueprint**, pick this repo, and apply.
2. Enter `STRIPE_SECRET_KEY`, `VITE_STRIPE_PUBLIC_KEY`, `RESEND_API_KEY` and `RESEND_FROM_EMAIL` when prompted.
3. Database tables are created by the pre-deploy step (`npm run db:push`).
4. Create the first admin with the generated `ADMIN_SETUP_TOKEN` (see DOCUMENTATION.md, Admin Guide).
5. Point DNS for `payforme.cloud` and `www.payforme.cloud` at Render (Render shows the records under the service's **Custom Domains**).
