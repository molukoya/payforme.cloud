import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import type { PaymentRequestWithItems } from "@shared/schema";

export default function OrderHistory() {
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [shouldFetch, setShouldFetch] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);

  const { data: orders, isLoading, error } = useQuery<PaymentRequestWithItems[]>({
    queryKey: ['/api/order-history', email, pin],
    queryFn: async () => {
      const response = await fetch(`/api/order-history?email=${encodeURIComponent(email)}&pin=${encodeURIComponent(pin)}`);
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json();
    },
    enabled: shouldFetch && email.length > 0 && pin.length === 4,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && pin.length === 4) {
      setShouldFetch(true);
      setSearchAttempted(true);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "expired":
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-success text-success-foreground";
      case "pending":
        return "bg-accent text-accent-foreground";
      case "expired":
      case "cancelled":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Show login form if no successful fetch or not fetching
  if (!shouldFetch || (!orders && !isLoading && !searchAttempted)) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-6">
        <Card className="w-full max-w-md border-2 p-8 md:p-12">
          <div className="mb-8 flex flex-col items-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary">
              <Lock className="h-10 w-10 text-white" />
            </div>
            <h2 className="mb-3 text-3xl font-bold">Order History</h2>
            <p className="text-center text-muted-foreground">
              Enter your email and 4-digit PIN to view payment history
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-lg font-semibold">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-3 h-12"
                data-testid="input-email"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="pin" className="text-lg font-semibold">4-Digit PIN</Label>
              <Input
                id="pin"
                type="password"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                className="mt-3 h-16 text-center text-3xl tracking-widest"
                data-testid="input-pin"
              />
            </div>

            <Button 
              type="submit" 
              size="lg" 
              className="h-14 w-full rounded-full bg-primary text-lg" 
              data-testid="button-access-history"
              disabled={!email || pin.length !== 4}
            >
              Access Order History
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Your PIN was sent after your first payment request
            </p>
          </form>
        </Card>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="w-full max-w-md border-2 p-12 text-center">
          <Spinner size="lg" className="mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">Loading your orders...</p>
        </Card>
      </div>
    );
  }

  // Show error or no results
  if (error || !orders || orders.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="w-full max-w-md border-2 p-12 text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted">
              <AlertCircle className="h-10 w-10 text-muted-foreground" />
            </div>
          </div>
          <h2 className="mb-4 text-2xl font-bold">No Orders Found</h2>
          <p className="mb-6 text-muted-foreground">
            {error ? "Failed to load orders. Please check your credentials." : "No payment requests found for this email and PIN combination."}
          </p>
          <Button 
            variant="outline" 
            onClick={() => {
              setShouldFetch(false);
              setSearchAttempted(false);
            }}
            data-testid="button-try-again"
          >
            Try Again
          </Button>
        </Card>
      </div>
    );
  }

  // Show orders
  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-12 text-center">
        <h1 className="mb-4 text-5xl font-bold md:text-6xl">Payment History</h1>
        <p className="text-xl text-muted-foreground">All payments associated with {email}</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="border-2 p-6 md:p-8" data-testid={`card-order-${order.id}`}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm text-muted-foreground" data-testid={`text-order-id-${order.id}`}>
                    {order.id.slice(0, 8).toUpperCase()}
                  </span>
                  <Badge className={`gap-1 ${getStatusColor(order.status)}`} data-testid={`badge-status-${order.id}`}>
                    {getStatusIcon(order.status)}
                    {formatStatus(order.status)}
                  </Badge>
                </div>
                <div className="text-muted-foreground" data-testid={`text-date-${order.id}`}>
                  {new Date(order.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
                <div className="font-semibold" data-testid={`text-buyer-${order.id}`}>
                  {order.buyerEmail === email ? (
                    <>Requested from: {order.payerContact}</>
                  ) : (
                    <>Payment for: {order.buyerEmail}</>
                  )}
                </div>
                <div className="text-sm text-muted-foreground" data-testid={`text-items-${order.id}`}>
                  {order.items.map(item => `${item.name} x${item.quantity}`).join(", ")}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary" data-testid={`text-amount-${order.id}`}>
                  ${parseFloat(order.total).toFixed(2)}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 text-center">
        <Button 
          variant="outline" 
          onClick={() => {
            setShouldFetch(false);
            setSearchAttempted(false);
            setEmail("");
            setPin("");
          }}
          data-testid="button-logout"
        >
          Search Different Email
        </Button>
      </div>
    </div>
  );
}
