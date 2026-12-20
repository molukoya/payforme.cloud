import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/30">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-8 pb-8 text-center">
          <Link href="/" className="inline-flex" aria-label="Payforme home">
            <Logo />
          </Link>
          <h1 className="mt-8 text-2xl font-bold">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you're looking for doesn't exist or has moved.
          </p>
          <Link href="/">
            <Button className="mt-6" data-testid="button-not-found-home">
              Back to home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
