import { useState, useEffect } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Spinner } from "@/components/ui/spinner";
import { apiRequest } from "@/lib/queryClient";
import { KeyRound, ArrowRight, CheckCircle, AlertCircle } from "lucide-react";

export default function MerchantResetPassword() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const { toast } = useToast();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tokenParam = params.get("token");
    if (tokenParam) {
      setToken(tokenParam);
    }
  }, [search]);

  const resetMutation = useMutation({
    mutationFn: async (data: { token: string; newPassword: string }) => {
      const res = await apiRequest('POST', '/api/merchant/reset-password', data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Password reset failed');
      }
      return res.json();
    },
    onSuccess: () => {
      setIsComplete(true);
      toast({ title: "Password Reset", description: "Your password has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Reset Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password.length < 8) {
      toast({ title: "Invalid Password", description: "Password must be at least 8 characters.", variant: "destructive" });
      return;
    }
    
    if (password !== confirmPassword) {
      toast({ title: "Password Mismatch", description: "Passwords do not match.", variant: "destructive" });
      return;
    }

    resetMutation.mutate({ token, newPassword: password });
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md border-2 p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold">Password Reset Complete</h1>
            <p className="mt-2 text-muted-foreground">
              Your password has been successfully updated. You can now log in with your new password.
            </p>
            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => navigate("/merchant/login")}
              data-testid="button-go-to-login"
            >
              Go to Login <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md border-2 p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold">Invalid Reset Link</h1>
            <p className="mt-2 text-muted-foreground">
              This password reset link is invalid or has expired. Please request a new one.
            </p>
            <Button
              size="lg"
              className="mt-6 w-full"
              onClick={() => navigate("/merchant/forgot-password")}
              data-testid="button-request-new-link"
            >
              Request New Reset Link
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="mt-2 w-full"
              onClick={() => navigate("/merchant/login")}
              data-testid="button-back-to-login"
            >
              Back to Login
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto flex min-h-[80vh] items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md border-2 p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary">
              <KeyRound className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold">Reset Your Password</h1>
            <p className="mt-2 text-muted-foreground">
              Enter your new password below
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                data-testid="input-new-password"
              />
              <p className="text-xs text-muted-foreground">
                Must be at least 8 characters
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                data-testid="input-confirm-password"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={resetMutation.isPending}
              data-testid="button-reset-password"
            >
              {resetMutation.isPending ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Resetting...
                </>
              ) : (
                <>
                  Reset Password <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground">
              Remember your password?{" "}
              <Link href="/merchant/login" className="text-primary hover:underline" data-testid="link-back-to-login">
                Log in
              </Link>
            </p>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
