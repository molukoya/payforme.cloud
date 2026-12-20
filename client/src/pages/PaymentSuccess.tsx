import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Receipt, Lock, ArrowLeft } from "lucide-react";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 left-4 z-50">
        <Link href="/">
          <Button 
            size="icon" 
            variant="outline" 
            className="h-12 w-12 rounded-full shadow-lg bg-background/95 backdrop-blur"
            data-testid="button-back-home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      <div className="border-b-2 border-accent/20 bg-gradient-to-r from-success/10 to-success/5 py-3 pt-6">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Badge className="bg-success">Payment Complete</Badge>
            <span className="text-sm text-muted-foreground">
              Transaction successful
            </span>
          </div>
        </div>
      </div>

      <main className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-3xl border-2 p-12 text-center md:p-16">
          <div className="mb-8 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-success to-primary">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="mb-6 text-4xl font-bold md:text-5xl">Payment Complete!</h1>
          <p className="mb-10 text-xl text-muted-foreground">
            Your payment has been processed successfully. Both parties have received confirmation emails.
          </p>

          <div className="mb-10 space-y-4">
            <div className="rounded-2xl border-2 bg-muted/30 p-6">
              <div className="flex items-center justify-center gap-3 text-muted-foreground">
                <Receipt className="h-6 w-6 text-primary" />
                <span className="font-semibold">Receipt sent to your email</span>
              </div>
            </div>
            <div className="rounded-2xl border-2 border-success/20 bg-success/5 p-6">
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
