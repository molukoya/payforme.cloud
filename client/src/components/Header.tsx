import { Logo } from "@/components/Logo";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "/#how-it-works", label: "How it works", testId: "link-how-it-works" },
  { href: "/#merchants", label: "For merchants", testId: "link-merchants" },
  { href: "/docs", label: "Developers", testId: "link-documentation" },
  { href: "/about", label: "About", testId: "link-about" },
];

function NavLink({ href, label, testId, className, onClick }: { href: string; label: string; testId: string; className?: string; onClick?: () => void }) {
  // Hash links are plain anchors so the browser can jump to the section.
  if (href.includes("#")) {
    return (
      <a href={href} className={className} onClick={onClick} data-testid={testId}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick} data-testid={testId}>
      {label}
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-50 w-full border-b transition-colors duration-200 ${
        scrolled ? "border-border bg-background/95 backdrop-blur" : "border-transparent bg-background"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center" data-testid="link-home" aria-label="Payforme home">
          <Logo className="text-foreground lg:gap-3.5" markClassName="h-9 w-9 lg:h-12 lg:w-12" wordmarkClassName="text-2xl lg:text-[2.1rem]" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.href}
              {...link}
              className="text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/merchant/login" className="hidden sm:block">
            <Button variant="outline" className="h-10 rounded-[10px] px-4" data-testid="button-merchant-login">
              Merchant login
            </Button>
          </Link>
          <Link href="/demo-store" className="hidden sm:block">
            <Button className="h-10 rounded-[10px] px-4" data-testid="button-try-demo">
              Try the demo
            </Button>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" data-testid="button-menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <nav className="flex flex-col gap-1 pt-10">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.href}
                    {...link}
                    testId={`mobile-${link.testId}`}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-lg font-medium hover:bg-muted"
                  />
                ))}
                <Link href="/merchant/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="mt-4 h-11 w-full rounded-[10px]" data-testid="mobile-button-merchant-login">
                    Merchant login
                  </Button>
                </Link>
                <Link href="/demo-store" onClick={() => setOpen(false)}>
                  <Button className="mt-2 h-11 w-full rounded-[10px]" data-testid="mobile-button-try-demo">
                    Try the demo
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
