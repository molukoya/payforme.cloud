import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Minus, Plus, Trash2, Mail, Phone, CreditCard, ArrowRight } from "lucide-react";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { useToast } from "@/hooks/use-toast";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest } from "@/lib/queryClient";
import type { PaymentRequestWithItems } from "@shared/schema";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface CheckoutContentProps {
  items: CartItem[];
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemoveItem: (id: number) => void;
  onPayformeCheckout: (paymentRequest: PaymentRequestWithItems) => void;
  onStripeCheckout: () => void;
}

export default function CheckoutContent({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onPayformeCheckout,
  onStripeCheckout,
}: CheckoutContentProps) {
  const [paymentMethod, setPaymentMethod] = useState<"payforme" | "stripe">("payforme");
  const [contactType, setContactType] = useState<"email" | "phone">("email");
  const [payerContact, setPayerContact] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [stripeEmail, setStripeEmail] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handlePayformeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    try {
      const response = await apiRequest('POST', '/api/payment-requests', {
        buyerEmail,
        payerContactType: contactType,
        payerContact,
        items: items.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
      });
      
      const paymentRequest = await response.json();
      onPayformeCheckout(paymentRequest);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create payment request.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStripeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      toast({
        title: "Error",
        description: "Stripe has not loaded. Please refresh the page.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const cardElement = elements.getElement(CardElement);
      
      if (!cardElement) {
        toast({
          title: "Error",
          description: "Card element not found. Please try again.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: cardholderName,
          email: stripeEmail,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred during payment.",
          variant: "destructive",
        });
      } else {
        onStripeCheckout();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <Card className="border p-12 text-center">
        <h2 className="mb-4 text-2xl font-bold">Your cart is empty</h2>
        <p className="text-muted-foreground">Add some items to get started!</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[480px,1fr]">
      <div className="order-1 lg:order-1">
        <Card className="sticky top-6 rounded-2xl border p-6">
          <h2 className="mb-6 text-xl">Order summary</h2>
          
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4" data-testid={`cart-item-${item.id}`}>
                <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold" data-testid={`text-item-name-${item.id}`}>
                        {item.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveItem(item.id)}
                      className="h-8 w-8 text-muted-foreground"
                      data-testid={`button-remove-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      data-testid={`button-decrease-${item.id}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm" data-testid={`text-quantity-${item.id}`}>
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      data-testid={`button-increase-${item.id}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span data-testid="text-subtotal">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              <span data-testid="text-tax">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Total</span>
              <span data-testid="text-total">${total.toFixed(2)}</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="order-2 lg:order-2">
        <Tabs value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "payforme" | "stripe")}>
          <TabsList className="grid w-full grid-cols-2 h-12" data-testid="tabs-payment-method">
            <TabsTrigger value="payforme" className="text-base" data-testid="tab-payforme">
              Send to payer
            </TabsTrigger>
            <TabsTrigger value="stripe" className="text-base" data-testid="tab-stripe">
              <CreditCard className="mr-2 h-4 w-4" />
              Pay by card
            </TabsTrigger>
          </TabsList>

          <TabsContent value="payforme" className="mt-6">
            <Card className="rounded-2xl border p-6 sm:p-8">
              <h2 className="text-2xl sm:text-[1.75rem]">Who’s paying?</h2>
              <p className="mb-6 mt-1.5 text-muted-foreground">
                We’ll send them a secure link to review and pay.
              </p>

              <form onSubmit={handlePayformeSubmit} className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Send the request by</Label>
                  <RadioGroup
                    value={contactType}
                    onValueChange={(v) => setContactType(v as "email" | "phone")}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="email" id="contact-email" data-testid="radio-email" />
                      <Label htmlFor="contact-email" className="flex items-center gap-2 cursor-pointer">
                        <Mail className="h-4 w-4" />
                        Email
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="phone" id="contact-phone" data-testid="radio-phone" />
                      <Label htmlFor="contact-phone" className="flex items-center gap-2 cursor-pointer">
                        <Phone className="h-4 w-4" />
                        Text message
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payer-contact" className="text-base font-semibold">
                    Payer’s {contactType === "email" ? "email" : "phone number"}
                  </Label>
                  <Input
                    id="payer-contact"
                    type={contactType === "email" ? "email" : "tel"}
                    placeholder={contactType === "email" ? "parent@example.com" : "+1 (555) 123-4567"}
                    value={payerContact}
                    onChange={(e) => setPayerContact(e.target.value)}
                    required
                    data-testid="input-payer-contact"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="buyer-email" className="text-base font-semibold">
                    Your email, for updates
                  </Label>
                  <Input
                    id="buyer-email"
                    type="email"
                    placeholder="you@example.com"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    required
                    data-testid="input-buyer-email"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-[10px] text-base"
                  disabled={isProcessing}
                  data-testid="button-send-request"
                >
                  {isProcessing ? (
                    <>
                      <Spinner size="sm" className="mr-2" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send payment request <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="stripe" className="mt-6">
            <Card className="rounded-2xl border p-6 sm:p-8">
              <h2 className="mb-6 text-2xl">Card payment</h2>
              <form onSubmit={handleStripeSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="stripe-email">Email</Label>
                  <Input
                    id="stripe-email"
                    type="email"
                    placeholder="you@example.com"
                    value={stripeEmail}
                    onChange={(e) => setStripeEmail(e.target.value)}
                    required
                    data-testid="input-stripe-email"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Card information</Label>
                  <div className="rounded-lg border bg-background p-4" data-testid="stripe-card-element">
                    <CardElement
                      options={{
                        style: {
                          base: {
                            fontSize: '16px',
                            color: 'hsl(var(--foreground))',
                            '::placeholder': {
                              color: 'hsl(var(--muted-foreground))',
                            },
                          },
                          invalid: {
                            color: 'hsl(var(--destructive))',
                          },
                        },
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Use test card: 4242 4242 4242 4242, any future expiry, any CVC
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardholder-name">Cardholder name</Label>
                  <Input
                    id="cardholder-name"
                    placeholder="Full name on card"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    required
                    data-testid="input-cardholder-name"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-[10px] text-base"
                  disabled={isProcessing || !stripe}
                  data-testid="button-pay-stripe"
                >
                  {isProcessing ? (
                    <>
                      <Spinner size="sm" className="mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Pay ${total.toFixed(2)}
                    </>
                  )}
                </Button>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
