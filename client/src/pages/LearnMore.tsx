import { Link } from "wouter";
import { CreditCard, Link2, ShieldCheck, UserX } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";

const features = [
  { icon: Link2, title: "A secure link for the payer", body: "The payer gets the order by email or text message, with every item and the total, before they pay." },
  { icon: UserX, title: "No account for the payer", body: "They open the link, check the order and pay. Nothing to sign up for, nothing to download." },
  { icon: CreditCard, title: "Your own payment provider", body: "Payments run through the store’s own payment provider. Card details never touch the store or Payforme’s servers." },
  { icon: ShieldCheck, title: "Merchant dashboard", body: "See every request, its status and payouts in one place, and cancel requests that are no longer needed." },
];

export default function LearnMore() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <PageHero
          eyebrow="Learn more"
          title="One person shops. Another pays."
          lead="Payforme adds a “Send to payer” option to any checkout, so orders paid for by someone else don’t get lost."
        />
        <section className="py-16 md:py-20">
          <div className="mx-auto grid max-w-5xl gap-5 px-5 sm:px-8 md:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border p-7" data-testid={`card-feature-${title.toLowerCase().replace(/\s+/g, "-")}`}>
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-[10px] bg-primary-tint">
                  <Icon className="h-5 w-5 text-primary-dark" />
                </div>
                <h2 className="mb-2 text-xl">{title}</h2>
                <p className="leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/demo-store">
              <Button size="lg" className="h-12 rounded-[10px] px-6" data-testid="button-try-demo">Try the live demo</Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
