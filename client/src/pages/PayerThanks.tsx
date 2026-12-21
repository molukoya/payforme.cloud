import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Lock } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_STORE_NAME } from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

/** What the payer sees after paying: their own receipt, not the shopper's order page. */
export default function PayerThanks() {
  const { id } = useParams<{ id: string }>();
  const { data: r, isLoading } = useQuery<PaymentRequestWithItems>({ queryKey: ["/api/payment-requests", id], staleTime: 0 });
  const shopperFirst = r?.buyerName ? r.buyerName.split(" ")[0] : "The shopper";
  const storeName = r?.merchantId ? "the store" : DEMO_STORE_NAME;

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" aria-label="Payforme home">
            <Logo markClassName="h-8 w-8" wordmarkClassName="text-xl" className="gap-2" />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" /> Secure payment
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-lg px-5 py-12">
        {isLoading ? (
          <div className="grid place-items-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="rounded-2xl border bg-card p-8 text-center sm:p-10">
            <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-success-tint text-success">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h1 className="text-[28px] leading-tight" data-testid="text-payer-thanks">Thank you, payment sent</h1>
            {r && (
              <>
                <p className="mt-3 text-muted-foreground">
                  You paid <b className="text-foreground">${parseFloat(r.total).toFixed(2)}</b> to {storeName} for {shopperFirst}’s order
                  {r.orderNumber ? ` #SF-${r.orderNumber}` : ""}. We’ve let {shopperFirst} know, and the order is on its way to being packed.
                </p>
                <div className="mt-6 rounded-xl bg-surface p-4 text-left text-sm">
                  {r.items.map((i) => (
                    <div key={i.id} className="flex items-center gap-3 py-1.5">
                      {i.image && <img src={i.image} alt="" className="h-10 w-10 rounded-lg border object-cover" />}
                      <span className="flex-1 truncate">{i.name.replace(/ \([^()]*\)$/, "")}</span>
                      <span className="text-muted-foreground">×{i.quantity}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            <p className="mt-6 text-[13px] text-muted-foreground">A receipt is on its way to the email you entered. Your card was handled by a secure payment provider; the store never saw it.</p>
            <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-[10px] border px-5 text-sm font-semibold">
              What is Payforme?
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
