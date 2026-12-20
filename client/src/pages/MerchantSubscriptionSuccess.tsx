import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, ArrowRight, AlertCircle } from "lucide-react";

export default function MerchantSubscriptionSuccess() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');

  const { data: merchant, isLoading: merchantLoading, error: merchantError } = useQuery({
    queryKey: ['/api/merchant/me'],
  });

  const confirmMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/merchant/subscription/confirm', { sessionId });
      return res.json();
    },
    onSuccess: (data) => {
      setConfirmed(true);
      queryClient.invalidateQueries({ queryKey: ['/api/merchant/subscription'] });
      toast({
        title: "Subscription Activated",
        description: "Your subscription is now active. Welcome aboard!",
      });
    },
    onError: (err: Error) => {
      setError(err.message || "Failed to confirm subscription");
    },
  });

  useEffect(() => {
    if (merchantError) {
      navigate("/merchant/login");
    }
  }, [merchantError, navigate]);

  useEffect(() => {
    if (sessionId && merchant && !confirmed && !error) {
      confirmMutation.mutate();
    }
  }, [sessionId, merchant, confirmed, error]);

  if (merchantLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-amber-600" />
            </div>
            <CardTitle>Invalid Session</CardTitle>
            <CardDescription>
              No checkout session found. Please try again.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild data-testid="button-goto-subscription">
              <Link href="/merchant/subscription">
                Back to Subscription Plans
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (confirmMutation.isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <Spinner size="lg" className="mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Confirming Your Subscription</h2>
            <p className="text-muted-foreground">Please wait while we activate your plan...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle>Something Went Wrong</CardTitle>
            <CardDescription>
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button variant="outline" asChild data-testid="button-goto-subscription-retry">
              <Link href="/merchant/subscription">
                Try Again
              </Link>
            </Button>
            <Button asChild data-testid="button-goto-dashboard">
              <Link href="/merchant/dashboard">
                Go to Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Subscription Activated!</CardTitle>
          <CardDescription className="text-base">
            Your payment was successful and your subscription is now active.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 text-center">
            <p className="text-sm text-muted-foreground mb-1">You now have access to</p>
            <p className="text-lg font-semibold">Premium Features</p>
          </div>
          
          <Button className="w-full" size="lg" asChild data-testid="button-goto-dashboard-success">
            <Link href="/merchant/dashboard">
              Go to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
