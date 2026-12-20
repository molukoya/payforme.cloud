import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="relative w-full gradient-primary py-20 md:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center text-white">
              <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
                About Payforme
              </h1>
              <p className="mx-auto max-w-2xl text-xl opacity-90 md:text-2xl">
                Making payments flexible for everyone. We enable third-party checkout experiences that work for real-life situations.
              </p>
            </div>
          </div>
        </section>

        <section className="w-full py-24 md:py-32 bg-muted/30">
          <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-12">
              <div>
                <h2 className="mb-6 text-4xl font-bold">Our Mission</h2>
                <p className="text-xl leading-relaxed text-muted-foreground">
                  Payforme empowers merchants to offer flexible payment options and helps customers get what they need, when they need it. We believe payment should adapt to real-life situations—gifts, family support, shared purchases, and more.
                </p>
              </div>

              <div>
                <h2 className="mb-6 text-4xl font-bold">How We're Different</h2>
                <p className="text-xl leading-relaxed text-muted-foreground">
                  Unlike traditional payment processors, Payforme specializes in third-party checkout. Our platform is built from the ground up to handle the unique challenges of someone paying for someone else. No forced account creation. No complex approval flows. Just simple, secure third-party payments.
                </p>
              </div>

              <Card className="border-2 border-primary p-10">
                <h2 className="mb-6 text-4xl font-bold">Built for Scale</h2>
                <p className="text-xl leading-relaxed text-muted-foreground">
                  From small online stores to enterprise ecommerce platforms, Payforme handles millions of transactions with bank-level security and 99.99% uptime. Our API is battle-tested and developer-friendly.
                </p>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
