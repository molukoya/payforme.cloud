import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Mail, ArrowRight, Copy, Check, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PaymentRequestWithItems } from "@shared/schema";

export default function PaymentSent() {
  const [paymentRequest, setPaymentRequest] = useState<PaymentRequestWithItems | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const stored = sessionStorage.getItem('lastPaymentRequest');
    if (stored) {
      try {
        setPaymentRequest(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse payment request:', e);
      }
    }
  }, []);

  const paymentLink = paymentRequest 
    ? `${window.location.origin}/pay/${paymentRequest.id}`
    : null;

  const handleCopyLink = () => {
    if (paymentLink) {
      navigator.clipboard.writeText(paymentLink);
      setCopied(true);
      toast({
        title: "Link Copied!",
        description: "Payment link copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

      <div className="border-b-2 border-accent/20 bg-gradient-to-r from-accent/10 to-accent/5 py-3 pt-6">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Badge className="bg-success">Payment Request Sent</Badge>
            <span className="text-sm text-muted-foreground">
              Demo transaction complete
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
          
          <h1 className="mb-6 text-4xl font-bold md:text-5xl">Request Sent!</h1>
          <p className="mb-10 text-xl text-muted-foreground">
            The payer will receive a secure link via {paymentRequest?.payerContactType === 'phone' ? 'SMS' : 'email'}. You'll be notified when payment is complete.
          </p>

          {paymentRequest && (
            <div className="mb-8 space-y-4">
              <div className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 p-6">
                <div className="flex items-center justify-center gap-3 text-muted-foreground mb-4">
                  <Mail className="h-6 w-6 text-primary" />
                  <span>Confirmation sent to {paymentRequest.payerContact}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p className="mb-2">Your 4-digit access PIN: <span className="font-mono font-bold text-foreground">{paymentRequest.accessPin}</span></p>
                  <p className="text-xs">Save this PIN to track your order history</p>
                </div>
              </div>

              {paymentLink && (
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="mb-2 text-sm font-medium text-muted-foreground">Or share this payment link directly:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded bg-muted px-3 py-2 text-sm truncate">
                      {paymentLink}
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCopyLink}
                      className="shrink-0"
                      data-testid="button-copy-link"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/demo-store">
              <Button size="lg" className="w-full rounded-full sm:w-auto" data-testid="button-continue-shopping">
                Continue Shopping <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            {paymentLink && (
              <Link href={`/pay/${paymentRequest?.id}`}>
                <Button size="lg" variant="outline" className="w-full rounded-full sm:w-auto" data-testid="button-view-payment">
                  View as Payer
                </Button>
              </Link>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
}
