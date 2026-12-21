import { useState } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, XCircle } from "lucide-react";
import { CheckoutLayout } from "@/components/store/StoreLayout";
import { OrderLines } from "./StoreCheckout";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { STORE_BASE, findOrder, money } from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

/** Server item names look like "AirStride Running Shoes (Violet / White, US 9)". */
export function splitItemName(name: string) {
  const m = name.match(/^(.*) \(([^()]*)\)$/);
  return m ? { name: m[1], variant: m[2].replace(", ", " · ") } : { name, variant: "" };
}

const time = (d?: string | Date | null) => (d ? new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "");
const date = (d?: string | Date | null) => (d ? new Date(d).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "");

function deliveryWindow(from: Date, express: boolean) {
  const add = (n: number) => {
    const d = new Date(from);
    let left = n;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) left--;
    }
    return d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  };
  return express ? `${add(1)} – ${add(2)}` : `${add(3)} – ${add(5)}`;
}

type Step = { title: string; sub: string; state: "done" | "current" | "todo" | "failed" };

function Timeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-7">
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-3.5 pb-6 last:pb-0">
          {i < steps.length - 1 && <span className={`absolute left-[13px] top-7 h-[calc(100%-28px)] w-0.5 ${s.state === "done" ? "bg-primary" : "bg-border"}`} />}
          <span
            className={`z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-white ${
              s.state === "done" ? "border-primary bg-primary" : s.state === "current" ? "border-warning bg-warning-tint" : s.state === "failed" ? "border-destructive bg-destructive" : "border-border bg-background"
            }`}
          >
            {s.state === "done" && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            {s.state === "failed" && <XCircle className="h-4 w-4" />}
            {s.state === "current" && <span className="h-2 w-2 animate-pulse rounded-full bg-warning" />}
          </span>
          <div>
            <p className="text-[14.5px] font-semibold">{s.title}</p>
            <p className="text-[13px] text-muted-foreground">{s.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function SidePanel({ lines, subtotal, shipping, tax, total, shipTo, address, payment }: {
  lines: { key: string; name: string; variant: string; image: string; quantity: number; total: number }[];
  subtotal: number; shipping: number | null; tax: number; total: number; shipTo?: string; address?: string; payment: string;
}) {
  return (
    <aside className="h-fit rounded-2xl border bg-background p-6">
      <h2 className="mb-4 text-lg">Order summary</h2>
      <OrderLines items={lines} />
      <div className="mt-5 space-y-2 border-t pt-4 text-sm text-muted-foreground">
        <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        {shipping !== null && <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : money(shipping)}</span></div>}
        <div className="flex justify-between"><span>Tax</span><span>{money(tax)}</span></div>
        <div className="flex justify-between pt-1 text-base font-bold text-foreground"><span>Total</span><span data-testid="text-order-total">{money(total)}</span></div>
      </div>
      <div className="mt-4 space-y-2 border-t pt-4 text-[13.5px] text-muted-foreground">
        {shipTo && (
          <div className="flex justify-between gap-4"><span className="whitespace-nowrap">Ships to</span><span className="text-right"><b className="text-foreground">{shipTo}</b>{address && <><br />{address}</>}</span></div>
        )}
        <div className="flex justify-between gap-4"><span>Payment</span><b className="text-right text-foreground">{payment}</b></div>
      </div>
    </aside>
  );
}

function CardOrder({ id }: { id: string }) {
  const order = findOrder(id);
  const s = order?.snapshot;
  if (!order || !s) return <NotFound />;
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="rounded-2xl border bg-background p-6 sm:p-7">
        <p className="text-[13px] font-semibold text-subtle">Order #SF-{order.orderNumber} · {date(order.createdAt)}</p>
        <h1 className="mt-1.5 text-[28px] leading-tight sm:text-[32px]">Thank you, {s.buyerName.split(" ")[0]}! Your order is confirmed</h1>
        <p className="mt-2 text-muted-foreground">We sent a receipt to {s.buyerEmail}. Estimated delivery: <b className="text-foreground">{deliveryWindow(new Date(order.createdAt), s.shippingMethod.startsWith("Express"))}</b>.</p>
        <span className="mt-4 inline-flex rounded-full bg-success-tint px-3 py-1.5 text-[13px] font-bold text-success">✓ Paid by card · {money(s.total)}</span>
        <Timeline steps={[
          { title: "Order placed and paid", sub: time(order.createdAt), state: "done" },
          { title: "Packed", sub: "In progress", state: "current" },
          { title: "Shipped", sub: "Tracking link by email", state: "todo" },
        ]} />
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href={STORE_BASE} className="inline-flex h-12 items-center rounded-[10px] bg-primary px-6 font-semibold text-white">Continue shopping</Link>
          <Link href={`${STORE_BASE}/orders`} className="inline-flex h-12 items-center rounded-[10px] border px-6 font-semibold">View my orders</Link>
        </div>
      </div>
      <SidePanel
        lines={s.items.map((i, n) => ({ key: String(n), name: i.name, variant: i.variant, image: i.image, quantity: i.quantity, total: i.price * i.quantity }))}
        subtotal={s.subtotal} shipping={s.shipping} tax={s.tax} total={s.total}
        shipTo={s.buyerName} address={s.address} payment="Card"
      />
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-3xl">Order not found</h1>
      <p className="mt-2 text-muted-foreground">This order link may be wrong, or it was placed in another browser.</p>
      <Link href={`${STORE_BASE}/orders`} className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white">My orders</Link>
    </div>
  );
}

function RequestOrder({ id }: { id: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const { data: r, isLoading, error } = useQuery<PaymentRequestWithItems>({
    queryKey: ["/api/payment-requests", id],
    // Poll while we wait for the payer, so the page flips to "paid" on its own.
    refetchInterval: (q) => ((q.state.data as PaymentRequestWithItems | undefined)?.status === "pending" ? 4000 : false),
    refetchOnWindowFocus: true,
    staleTime: 0,
  });

  if (isLoading) return <div className="grid place-items-center py-24"><Spinner size="lg" /></div>;
  if (error || !r) return <NotFound />;

  const payer = r.payerName || r.payerContact;
  const link = `${window.location.origin}/pay/${r.id}`;
  const shipping = r.shipping !== null && r.shipping !== undefined ? parseFloat(r.shipping) : null;
  const a = r.shippingAddress;
  const declined = r.status === "cancelled" && (r.cancelReason || "").includes("payer");
  const cancelled = r.status === "cancelled" && !declined;
  const paid = r.status === "paid" || r.status === "refunded" || r.status === "partially_refunded";
  const express = (r.shippingMethod || "").startsWith("Express");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Couldn’t copy", description: link });
    }
  };

  const cancel = async () => {
    setCancelling(true);
    try {
      await apiRequest("POST", `/api/payment-requests/${r.id}/cancel-by-buyer`, {});
      await queryClient.invalidateQueries({ queryKey: ["/api/payment-requests", id] });
    } catch (e: any) {
      toast({ title: "Couldn’t cancel", description: e?.message || "Please try again.", variant: "destructive" });
    } finally {
      setCancelling(false);
    }
  };

  const title = paid ? `${payer} paid! Your order is confirmed` : declined ? `${payer} declined the request` : cancelled ? "Request cancelled" : `Request sent to ${payer}`;
  const body = paid
    ? <>We emailed your receipt to {r.buyerEmail}. Estimated delivery: <b className="text-foreground">{deliveryWindow(new Date(r.paidAt || Date.now()), express)}</b>.</>
    : declined ? <>Nothing was charged. You can go back to the store and pay another way, or ask someone else.</>
    : cancelled ? <>You cancelled this request, so it can no longer be paid. Nothing was charged.</>
    : <>We {r.payerContactType === "phone" ? "texted" : "emailed"} {payer} a secure link to your order. This page updates on its own when {r.payerName ? "they pay" : "it’s paid"}.</>;

  const steps: Step[] = [
    { title: "Request sent", sub: `to ${r.payerContact} · ${time(r.createdAt)}`, state: "done" },
    paid
      ? { title: `Paid by ${payer}`, sub: time(r.paidAt), state: "done" }
      : declined ? { title: `Declined by ${payer}`, sub: time(r.cancelledAt), state: "failed" }
      : cancelled ? { title: "Cancelled", sub: time(r.cancelledAt), state: "failed" }
      : { title: "Waiting for payment", sub: `${payer} pays with their own card`, state: "current" },
    { title: "Order confirmed and packed", sub: paid ? "In progress" : "Starts as soon as it’s paid", state: paid ? "current" : "todo" },
    { title: "Shipped", sub: "Tracking link by email", state: "todo" },
  ];

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="rounded-2xl border bg-background p-6 sm:p-7">
        <p className="text-[13px] font-semibold text-subtle">Order #SF-{r.orderNumber || r.id.slice(0, 6)} · {date(r.createdAt)}</p>
        <h1 className="mt-1.5 text-[28px] leading-tight sm:text-[32px]" data-testid="text-order-title">{title}</h1>
        <p className="mt-2 text-muted-foreground">{body}</p>
        <div className="mt-4">
          {paid ? (
            <span className="inline-flex rounded-full bg-success-tint px-3 py-1.5 text-[13px] font-bold text-success" data-testid="status-paid">✓ Paid by {payer} · {money(parseFloat(r.total))}</span>
          ) : r.status === "pending" ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-warning-tint px-3 py-1.5 text-[13px] font-bold text-warning" data-testid="status-waiting">
              <span className="h-2 w-2 animate-pulse rounded-full bg-warning" /> Waiting for {payer} to pay
            </span>
          ) : (
            <span className="inline-flex rounded-full bg-muted px-3 py-1.5 text-[13px] font-bold text-muted-foreground">{declined ? "Declined" : "Cancelled"}</span>
          )}
        </div>
        <Timeline steps={steps} />

        {r.status === "pending" && (
          <>
            <div className="mt-6 rounded-xl bg-primary-tint p-4">
              <p className="text-sm font-semibold">Want to nudge {r.payerName ? "them" : "your payer"}?</p>
              <p className="text-[13px] text-muted-foreground">Share the payment link in a chat.</p>
              <div className="mt-2.5 flex gap-2">
                <input readOnly value={link} className="h-11 min-w-0 flex-1 rounded-[10px] border bg-background px-3 text-[13px]" aria-label="Payment link" data-testid="input-payment-link" />
                <button onClick={copy} className="inline-flex h-11 items-center gap-1.5 rounded-[10px] border bg-background px-4 text-sm font-semibold" data-testid="button-copy-link">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <button onClick={cancel} disabled={cancelling} className="mt-4 h-11 rounded-[10px] border px-5 text-sm font-semibold disabled:opacity-60" data-testid="button-cancel-request">
              {cancelling ? "Cancelling…" : "Cancel request"}
            </button>
            <div className="mt-5 rounded-xl border border-dashed border-primary bg-background px-4 py-3.5 text-[13.5px] text-muted-foreground">
              <b className="text-primary">Demo tip:</b> you can play both people.{" "}
              <a href={`/pay/${r.id}`} target="_blank" rel="noopener" className="font-semibold text-primary underline" data-testid="link-open-payer-page">
                Open {payer}’s payment page →
              </a>{" "}
              and pay with test card 4242 4242 4242 4242, then come back here and watch it update.
            </div>
          </>
        )}
        {r.status !== "pending" && (
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href={STORE_BASE} className="inline-flex h-12 items-center rounded-[10px] bg-primary px-6 font-semibold text-white" data-testid="button-continue-shopping">Continue shopping</Link>
            <Link href={`${STORE_BASE}/orders`} className="inline-flex h-12 items-center rounded-[10px] border px-6 font-semibold">View my orders</Link>
          </div>
        )}
      </div>
      <SidePanel
        lines={r.items.map((i) => {
          const n = splitItemName(i.name);
          return { key: i.id, name: n.name, variant: n.variant, image: i.image || "", quantity: i.quantity, total: parseFloat(i.price) * i.quantity };
        })}
        subtotal={parseFloat(r.subtotal)} shipping={shipping} tax={parseFloat(r.tax)} total={parseFloat(r.total)}
        shipTo={a?.name || r.buyerName || undefined}
        address={a ? [a.line1, a.line2, `${a.city}, ${a.region} ${a.postalCode}`].filter(Boolean).join(", ") : undefined}
        payment={paid ? `Paid by ${payer}` : `Payforme · ${payer}`}
      />
    </div>
  );
}

export default function StoreOrder() {
  const { id = "" } = useParams<{ id: string }>();
  return (
    <CheckoutLayout right={<Link href={`${STORE_BASE}/orders`} className="text-[13px] font-medium text-muted-foreground hover:text-foreground">My orders</Link>}>
      <div className="min-h-[calc(100vh-100px)] bg-surface">{id.startsWith("card-") ? <CardOrder id={id} /> : <RequestOrder id={id} />}</div>
    </CheckoutLayout>
  );
}
