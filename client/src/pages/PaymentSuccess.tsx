import DemoBar from "@/components/DemoBar";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Receipt, Lock } from "lucide-react";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-background">
      <DemoBar backHref="/demo-store" backLabel="Back to StyleFit" note="Payment complete" />

      <main className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-3xl border p-12 text-center md:p-16">
          <div className="mb-8 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-success">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="mb-6 text-3xl md:text-4xl">Payment Complete!</h1>
          <p className="mb-10 text-xl text-muted-foreground">
            Your payment has been processed successfully. Both parties have received confirmation emails.
          </p>

          <div className="mb-10 space-y-4">
            <div className="rounded-2xl border bg-muted/30 p-6">
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Receipt className="h-6 w-6 text-primary" />
                <span className="font-semibold">Receipt sent to your email</span>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-success-tint p-6">
              <div className="flex items-center justify-center gap-3 text-success">
                <Lock className="h-6 w-6" />
                <span className="font-semibold">4-digit PIN sent for order history access</span>
              </div>
            </div>
          </div>

          <Link href="/order-history">
            <Button size="lg" className="h-14 rounded-full bg-primary px-10 text-lg" data-testid="button-view-history">
              View Order History
            </Button>
          </Link>
        </Card>
      </main>
    </div>
  );
}
