import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DemoCTA() {
  return (
    <section className="bg-gradient-to-r from-primary to-brand-pink py-14 text-center text-white md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-4xl text-white sm:text-5xl">See it in 60 seconds</h2>
        <p className="mx-auto mt-3 max-w-xl text-lg text-white/90">
          Shop the demo store, send the request to yourself, and pay it.
        </p>
        <Link href="/demo-store">
          <Button size="lg" className="mt-8 h-12 rounded-full bg-white px-8 text-base font-bold text-primary-dark hover:bg-white/90" data-testid="button-demo-store">
            Try the live demo <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
