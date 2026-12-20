import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/about", label: "About Us", testId: "link-about" },
    { href: "/docs", label: "Documentation", testId: "link-documentation" },
    { href: "/learn-more", label: "Learn More", testId: "link-learn-more" },
    { href: "/contact", label: "Contact", testId: "link-contact" },
  ];

  return (
    <header 
      className={`fixed top-0 z-50 w-full border-b-2 transition-all duration-300 ${
        scrolled 
          ? "border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" 
          : "border-transparent bg-background"
      }`}
    >
      <div className="container mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center" data-testid="link-home">
          <span className="text-3xl font-serif font-bold text-foreground">Payforme</span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button variant="ghost" data-testid={link.testId}>
                {link.label}
              </Button>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/merchant/login" className="hidden sm:block">
            <Button size="lg" variant="outline" className="rounded-full border-2 border-primary bg-transparent text-primary hover:bg-primary/10" data-testid="button-merchant-login">
              Merchant Login
            </Button>
          </Link>
          <Link href="/demo-store" className="hidden sm:block">
            <Button size="lg" className="rounded-full bg-primary" data-testid="button-try-demo">
              Try Demo
            </Button>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <nav className="flex flex-col gap-4 pt-8">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-lg"
                      onClick={() => setOpen(false)}
                      data-testid={`mobile-${link.testId}`}
                    >
                      {link.label}
                    </Button>
                  </Link>
                ))}
                <Link href="/merchant/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full rounded-full border-2 border-primary bg-transparent text-primary hover:bg-primary/10"
                    onClick={() => setOpen(false)}
                    data-testid="mobile-button-merchant-login"
                  >
                    Merchant Login
                  </Button>
                </Link>
                <Link href="/demo-store">
                  <Button
                    size="lg"
                    className="w-full rounded-full bg-primary"
                    onClick={() => setOpen(false)}
                    data-testid="mobile-button-try-demo"
                  >
                    Try Demo
                  </Button>
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
