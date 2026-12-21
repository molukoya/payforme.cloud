import { Link } from "wouter";
import { useQueries } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { STORE_BASE, loadOrders, money } from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

const badge = (status: string, cancelReason?: string | null) => {
  if (status === "paid") return ["Paid", "bg-success-tint text-success"];
  if (status === "pending") return ["Waiting for payment", "bg-warning-tint text-warning"];
  if (status.includes("refund")) return ["Refunded", "bg-muted text-muted-foreground"];
  if (status === "cancelled") return [(cancelReason || "").includes("payer") ? "Declined" : "Cancelled", "bg-muted text-muted-foreground"];
  return [status, "bg-muted text-muted-foreground"];
};

export default function StoreOrders() {
  const orders = loadOrders();
  const remote = orders.filter((o) => !o.snapshot);
  const results = useQueries({
    queries: remote.map((o) => ({ queryKey: ["/api/payment-requests", o.id], staleTime: 0 })),
  });
  const byId = new Map(remote.map((o, i) => [o.id, results[i]?.data as PaymentRequestWithItems | undefined]));

  return (
    <StoreLayout>
      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <h1 className="mt-8 text-3xl sm:text-[40px]">My orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">Orders placed in this browser.</p>
        {orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-subtle" />
            <p className="mt-3 text-lg font-semibold">No orders yet</p>
            <Link href={`${STORE_BASE}/c/all`} className="mt-5 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white">Start shopping</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {orders.map((o) => {
              const r = byId.get(o.id);
              const [label, tone] = o.snapshot ? ["Paid", "bg-success-tint text-success"] : r ? badge(r.status, r.cancelReason) : ["Loading…", "bg-muted text-muted-foreground"];
              const images = o.snapshot ? o.snapshot.items.map((i) => i.image) : (r?.items || []).map((i) => i.image || "");
              const total = o.snapshot ? o.snapshot.total : r ? parseFloat(r.total) : null;
              const who = o.snapshot ? "Paid by you" : `Payer: ${r?.payerName || o.payerName || r?.payerContact || "…"}`;
              return (
                <Link key={o.id} href={`${STORE_BASE}/order/${o.id}`} className="flex items-center gap-4 rounded-2xl border p-4 hover:bg-surface sm:p-5" data-testid={`order-row-${o.id}`}>
                  <div className="flex -space-x-3">
                    {images.slice(0, 3).map((src, i) => (
                      <img key={i} src={src} alt="" className="h-14 w-14 rounded-xl border-2 border-background bg-muted object-cover" />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">Order #SF-{o.orderNumber}</p>
                    <p className="text-[13px] text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })} · {who}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-[12px] font-bold ${tone}`}>{label}</span>
                    {total !== null && <p className="mt-1 text-sm font-bold">{money(total)}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </StoreLayout>
  );
}
