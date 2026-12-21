import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, CreditCard } from "lucide-react";
import { Elements, CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CheckoutLayout, PayformeBadge } from "@/components/store/StoreLayout";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  STORE_BASE,
  TAX_RATE,
  clearBag,
  money,
  saveOrder,
  shippingOptions,
  useBag,
  type BagItem,
  type ShippingOption,
} from "@/lib/demoStore";
import type { PaymentRequestWithItems } from "@shared/schema";

const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY as string | undefined;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

const inputCls =
  "h-12 w-full rounded-[10px] border bg-background px-3.5 text-base outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-[15px]";

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[13px] font-semibold">{label}</span>
      {children}
    </label>
  );
}

function Radio({ on }: { on: boolean }) {
  return <span className={`h-[19px] w-[19px] shrink-0 rounded-full border-[1.5px] ${on ? "border-[6px] border-primary" : "border-subtle"}`} />;
}

export function OrderLines({ items }: { items: { key: string; name: string; variant: string; image: string; quantity: number; total: number }[] }) {
  return (
    <div className="space-y-4">
      {items.map((i) => (
        <div key={i.key} className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <img src={i.image} alt="" className="h-16 w-16 rounded-xl border bg-background object-cover" />
            <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-muted-foreground text-[11px] font-bold text-white">{i.quantity}</span>
          </div>
          <div className="min-w-0 flex-1 text-sm font-semibold">
            {i.name}
            <span className="block text-[12.5px] font-normal text-subtle">{i.variant}</span>
          </div>
          <span className="text-sm font-semibold">{money(i.total)}</span>
        </div>
      ))}
    </div>
  );
}

function Summary({ items, subtotal, shipping, tax, total }: { items: BagItem[]; subtotal: number; shipping: number; tax: number; total: number }) {
  return (
    <div>
      <OrderLines
        items={items.map((i) => ({
          key: i.key,
          name: i.product.name,
          variant: `${i.color}${i.size ? ` · US ${i.size}` : ""}`,
          image: i.product.image,
          quantity: i.quantity,
          total: i.lineTotal,
        }))}
      />
      <div className="my-5 flex gap-2">
        <input className={`${inputCls} flex-1`} placeholder="Discount code" aria-label="Discount code" />
        <button type="button" className="h-12 rounded-[10px] border bg-background px-5 font-semibold">Apply</button>
      </div>
      <div className="space-y-2 text-sm text-muted-foreground">
        <div className="flex justify-between"><span>Subtotal · {items.reduce((n, i) => n + i.quantity, 0)} items</span><span>{money(subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? "Free" : money(shipping)}</span></div>
        <div className="flex justify-between"><span>Estimated tax</span><span>{money(tax)}</span></div>
      </div>
      <div className="mt-4 flex items-baseline justify-between border-t pt-4">
        <span className="text-lg font-bold">Total</span>
        <span className="text-[22px] font-bold" data-testid="text-total"><span className="mr-1.5 text-xs font-medium text-subtle">USD</span>{money(total)}</span>
      </div>
    </div>
  );
}

function CheckoutForm() {
  const { items, subtotal } = useBag();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const stripe = useStripe();
  const elements = useElements();

  // Sample shopper details so a demo takes seconds; every field stays editable.
  const [email, setEmail] = useState("ada.okafor@example.com");
  const [first, setFirst] = useState("Ada");
  const [last, setLast] = useState("Okafor");
  const [line1, setLine1] = useState("221 Market Street");
  const [line2, setLine2] = useState("Apt 4B");
  const [city, setCity] = useState("San Francisco");
  const [region, setRegion] = useState("California");
  const [zip, setZip] = useState("94105");
  const [shipId, setShipId] = useState<ShippingOption["id"]>("standard");
  const [method, setMethod] = useState<"payforme" | "card">("payforme");
  const [payerName, setPayerName] = useState("Mom");
  const [contactType, setContactType] = useState<"email" | "phone">("email");
  const [payerContact, setPayerContact] = useState("");
  const [note, setNote] = useState("Hi Mom! These are the running shoes for track season. Thank you!");
  const [cardName, setCardName] = useState("");
  const [busy, setBusy] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const ship = shippingOptions.find((s) => s.id === shipId)!;
  const shipping = ship.cost(subtotal);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + shipping;
  const payer = payerName.trim() || "your payer";
  const address = { name: `${first} ${last}`.trim(), line1, line2: line2 || undefined, city, region, postalCode: zip, country: "United States" };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-3xl">Your bag is empty</h1>
        <p className="mt-2 text-muted-foreground">Add something to your bag to check out.</p>
        <Link href={`${STORE_BASE}/c/all`} className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-foreground px-5 font-semibold text-white" data-testid="button-go-to-store">
          Continue shopping
        </Link>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (method === "payforme") {
        const res = await apiRequest("POST", "/api/payment-requests", {
          buyerEmail: email,
          buyerName: address.name,
          payerContactType: contactType,
          payerContact,
          payerName: payerName.trim() || undefined,
          payerNote: note.trim() || undefined,
          shippingAddress: address,
          shippingMethod: `${ship.label} · ${ship.eta}`,
          shippingCost: shipping,
          items: items.map((i) => ({
            name: `${i.product.name} (${i.color}${i.size ? `, US ${i.size}` : ""})`,
            price: i.product.price,
            quantity: i.quantity,
            image: i.product.image,
          })),
        });
        const request: PaymentRequestWithItems = await res.json();
        saveOrder({ id: request.id, orderNumber: request.orderNumber || request.id.slice(0, 6), createdAt: new Date().toISOString(), payerName: payerName.trim() || undefined });
        clearBag();
        navigate(`${STORE_BASE}/order/${request.id}`);
      } else {
        if (!stripe || !elements) throw new Error("Card payments are not available right now. Try “Ask someone to pay”.");
        const card = elements.getElement(CardElement);
        if (!card) throw new Error("Card form not found. Please refresh and try again.");
        const { error } = await stripe.createPaymentMethod({ type: "card", card, billing_details: { name: cardName, email } });
        if (error) throw new Error(error.message || "Your card could not be used.");
        const id = `card-${Date.now()}`;
        saveOrder({
          id,
          orderNumber: String(Math.floor(100000 + Math.random() * 900000)),
          createdAt: new Date().toISOString(),
          snapshot: {
            buyerName: address.name,
            buyerEmail: email,
            items: items.map((i) => ({ name: i.product.name, variant: `${i.color}${i.size ? ` · US ${i.size}` : ""}`, price: i.product.price, quantity: i.quantity, image: i.product.image })),
            subtotal,
            shipping,
            tax,
            total,
            shippingMethod: `${ship.label} · ${ship.eta}`,
            address: [line1, line2, `${city}, ${region} ${zip}`].filter(Boolean).join(", "),
          },
        });
        clearBag();
        navigate(`${STORE_BASE}/order/${id}`);
      }
    } catch (err: any) {
      toast({ title: "Something went wrong", description: err?.message || "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const summary = <Summary items={items} subtotal={subtotal} shipping={shipping} tax={tax} total={total} />;

  return (
    <form onSubmit={submit}>
      <button type="button" onClick={() => setSummaryOpen((v) => !v)} className="flex w-full items-center justify-between border-b bg-surface px-4 py-3.5 text-sm font-semibold text-primary lg:hidden" data-testid="button-toggle-summary">
        <span className="inline-flex items-center gap-1">{summaryOpen ? "Hide" : "Show"} order summary <ChevronDown className={`h-4 w-4 transition-transform ${summaryOpen ? "rotate-180" : ""}`} /></span>
        <span className="text-[17px] text-foreground">{money(total)}</span>
      </button>
      {summaryOpen && <div className="border-b bg-surface px-4 py-5 lg:hidden">{summary}</div>}

      <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="px-4 pb-14 sm:px-8 lg:pl-8 lg:pr-12">
          <p className="mt-6 hidden text-[13px] text-subtle lg:block">
            <Link href={`${STORE_BASE}/bag`} className="hover:text-foreground">Bag</Link> › <b className="text-foreground">Information & payment</b> › Confirmation
          </p>

          <section className="mt-6">
            <h2 className="mb-3 text-[22px]">Contact</h2>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} aria-label="Email" autoComplete="email" data-testid="input-buyer-email" />
            <p className="mt-2 text-[13px] text-muted-foreground">We’ll send order updates here.</p>
          </section>

          <section className="mt-7">
            <h2 className="mb-3 text-[22px]">Delivery</h2>
            <div className="grid gap-2.5">
              <input value="United States" readOnly className={`${inputCls} bg-surface`} aria-label="Country" />
              <div className="grid grid-cols-2 gap-2.5">
                <input required value={first} onChange={(e) => setFirst(e.target.value)} className={inputCls} placeholder="First name" aria-label="First name" autoComplete="given-name" />
                <input required value={last} onChange={(e) => setLast(e.target.value)} className={inputCls} placeholder="Last name" aria-label="Last name" autoComplete="family-name" />
              </div>
              <input required value={line1} onChange={(e) => setLine1(e.target.value)} className={inputCls} placeholder="Address" aria-label="Address" autoComplete="address-line1" />
              <input value={line2} onChange={(e) => setLine2(e.target.value)} className={inputCls} placeholder="Apartment, suite, etc. (optional)" aria-label="Apartment" autoComplete="address-line2" />
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <input required value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} placeholder="City" aria-label="City" autoComplete="address-level2" />
                <input required value={region} onChange={(e) => setRegion(e.target.value)} className={inputCls} placeholder="State" aria-label="State" autoComplete="address-level1" />
                <input required value={zip} onChange={(e) => setZip(e.target.value)} className={`${inputCls} col-span-2 sm:col-span-1`} placeholder="ZIP code" aria-label="ZIP code" autoComplete="postal-code" />
              </div>
            </div>
          </section>

          <section className="mt-7">
            <h2 className="mb-3 text-[22px]">Shipping method</h2>
            <div className="overflow-hidden rounded-xl border">
              {shippingOptions.map((s) => {
                const cost = s.cost(subtotal);
                return (
                  <button type="button" key={s.id} onClick={() => setShipId(s.id)} className={`flex w-full items-center gap-3 border-t px-4 py-4 text-left text-[14.5px] first:border-t-0 ${shipId === s.id ? "bg-primary-tint" : ""}`} data-testid={`radio-ship-${s.id}`}>
                    <Radio on={shipId === s.id} />
                    <span>{s.label} · <span className="text-muted-foreground">{s.eta}</span></span>
                    <span className="ml-auto font-semibold">{cost === 0 ? "Free" : money(cost)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mt-7">
            <h2 className="text-[22px]">Payment</h2>
            <p className="mb-3 mt-1 text-[13px] text-muted-foreground">All transactions are secure and encrypted.</p>
            <div className="overflow-hidden rounded-xl border">
              <button type="button" onClick={() => setMethod("card")} className={`flex w-full items-center gap-3 px-4 py-4 text-left text-[14.5px] ${method === "card" ? "bg-primary-tint" : ""}`} data-testid="radio-pay-card">
                <Radio on={method === "card"} />
                <span className="inline-flex items-center gap-2"><CreditCard className="h-4 w-4" /> Credit or debit card</span>
                <span className="ml-auto hidden gap-1 sm:flex">
                  {["VISA", "MC", "AMEX"].map((b) => (
                    <span key={b} className="rounded border bg-background px-1.5 py-0.5 text-[10px] font-extrabold">{b}</span>
                  ))}
                </span>
              </button>
              {method === "card" && (
                <div className="space-y-3 border-t bg-surface px-4 py-5">
                  <div className="rounded-[10px] border bg-background px-3.5 py-3.5" data-testid="stripe-card-element">
                    {stripePromise ? (
                      <CardElement options={{ style: { base: { fontSize: "16px", color: "#111118", "::placeholder": { color: "#a1a1aa" } } } }} />
                    ) : (
                      <p className="text-sm text-muted-foreground">Card payments aren’t set up here.</p>
                    )}
                  </div>
                  <input required={method === "card"} value={cardName} onChange={(e) => setCardName(e.target.value)} className={inputCls} placeholder="Name on card" aria-label="Name on card" autoComplete="cc-name" />
                  <p className="text-xs text-muted-foreground">Test card: 4242 4242 4242 4242, any future date, any CVC.</p>
                </div>
              )}
              <button type="button" onClick={() => setMethod("payforme")} className={`flex w-full items-center gap-3 border-t px-4 py-4 text-left text-[14.5px] ${method === "payforme" ? "bg-primary-tint" : ""}`} data-testid="radio-pay-payforme">
                <Radio on={method === "payforme"} />
                <span className="min-w-0">
                  <b>Ask someone to pay</b>
                  <span className="block text-[13px] text-muted-foreground">They get a secure link. Your order ships once they pay.</span>
                </span>
                <PayformeBadge className="ml-auto shrink-0" />
              </button>
              {method === "payforme" && (
                <div className="border-t bg-surface px-4 py-5">
                  <p className="mb-3.5 text-[13.5px] text-muted-foreground">Who should pay for this order?</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Their name">
                      <input required value={payerName} onChange={(e) => setPayerName(e.target.value)} className={inputCls} placeholder="e.g. Mom" data-testid="input-payer-name" />
                    </Field>
                    <div>
                      <span className="mb-1.5 block text-[13px] font-semibold">Send by</span>
                      <div className="inline-flex rounded-[10px] border bg-background p-[3px]">
                        {(["email", "phone"] as const).map((t) => (
                          <button key={t} type="button" onClick={() => setContactType(t)} className={`whitespace-nowrap rounded-[7px] px-4 py-2 text-[13.5px] font-semibold ${contactType === t ? "bg-foreground text-white" : "text-muted-foreground"}`} data-testid={`radio-${t}`}>
                            {t === "email" ? "Email" : "Text message"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Field label={contactType === "email" ? "Their email" : "Their phone number"} className="mt-3">
                    <input
                      required
                      type={contactType === "email" ? "email" : "tel"}
                      value={payerContact}
                      onChange={(e) => setPayerContact(e.target.value)}
                      className={inputCls}
                      placeholder={contactType === "email" ? "Enter an email you can check" : "+1 (555) 123-4567"}
                      data-testid="input-payer-contact"
                    />
                  </Field>
                  <Field label="Add a note (optional)" className="mt-3">
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} className={`${inputCls} h-auto resize-none py-3`} data-testid="input-payer-note" />
                  </Field>
                  <div className="mt-4 grid gap-2 text-[12.5px] text-muted-foreground sm:grid-cols-3">
                    {[`We send ${payer} a secure link to your order`, `${payer === "your payer" ? "They review" : `${payer} reviews`} it and pays by card`, "We confirm your order and ship it"].map((t, i) => (
                      <div key={t} className="rounded-[10px] border bg-background px-3 py-2.5">
                        <b className="text-primary">{i + 1}.</b> {t}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <button type="submit" disabled={busy} className="mt-7 flex h-14 w-full items-center justify-center rounded-[10px] bg-primary text-base font-semibold text-white hover:bg-primary-dark disabled:opacity-60" data-testid="button-place-order">
            {busy ? (
              <><Spinner size="sm" className="mr-2" /> {method === "payforme" ? "Sending…" : "Processing…"}</>
            ) : method === "payforme" ? (
              `Send request to ${payerName.trim() || "payer"} · ${money(total)}`
            ) : (
              `Pay now · ${money(total)}`
            )}
          </button>
          <p className="mt-2.5 text-center text-[12.5px] text-subtle">
            {method === "payforme" ? `${payerName.trim() || "They"} pays with their own card. You won’t be charged.` : "Demo store: a test card is never charged."}
          </p>
        </div>

        <aside className="hidden border-l bg-surface px-10 py-8 lg:block">
          <div className="sticky top-8">{summary}</div>
        </aside>
      </div>
    </form>
  );
}

export default function StoreCheckout() {
  return (
    <CheckoutLayout>
      <Elements stripe={stripePromise}>
        <CheckoutForm />
      </Elements>
    </CheckoutLayout>
  );
}
