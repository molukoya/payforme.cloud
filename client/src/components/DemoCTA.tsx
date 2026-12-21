import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DemoCTA() {
  return (
    <section className="py-20 text-center md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-3xl sm:text-4xl">See it in 60 seconds</h2>
        <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">
          Shop the demo store, send the request to yourself, and pay it.
        </p>
        <Link href="/demo-store">
          <Button size="lg" className="mt-8 h-12 rounded-[10px] px-6 text-base" data-testid="button-demo-store">
            Try the live demo <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
