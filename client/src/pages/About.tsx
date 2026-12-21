import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";

const sections = [
  {
    title: "Why we built it",
    body: "A lot of online orders are paid for by someone other than the shopper: a parent, a partner, a manager, a friend. Normal checkouts assume the shopper pays, so these orders turn into screenshots, bank transfers and abandoned carts.",
  },
  {
    title: "What Payforme does",
    body: "Payforme adds a “Send to payer” option at checkout. The shopper picks the items, the payer gets a secure link, checks the order and pays by card. The payer never needs an account.",
  },
  {
    title: "How it’s built",
    body: "Card payments run through each store’s own payment provider, so card details go straight to the provider and never touch the store or Payforme’s servers. Merchants add Payforme with one API call and track every request in their dashboard.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <PageHero
          eyebrow="About Payforme"
          title="Checkout that lets someone else pay."
          lead="We make it simple for one person to shop and another to pay, without sharing cards or passwords."
        />
        <section className="py-16 md:py-20">
          <div className="mx-auto max-w-4xl space-y-12 px-5 sm:px-8">
            {sections.map((s) => (
              <div key={s.title}>
                <h2 className="mb-3 text-2xl sm:text-3xl">{s.title}</h2>
                <p className="text-lg leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
            <div className="flex flex-col gap-3 rounded-2xl border bg-surface p-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg font-semibold">See the whole flow in a minute.</p>
              <Link href="/demo-store">
                <Button className="h-11 rounded-[10px] px-5" data-testid="button-try-demo-about">Try the live demo</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
