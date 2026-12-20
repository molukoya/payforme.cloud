import { Link } from "wouter";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t bg-muted/30">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center space-x-3">
              <div className="gradient-primary flex h-10 w-10 items-center justify-center rounded-xl">
                <span className="text-xl font-bold text-white">T</span>
              </div>
              <span className="text-2xl font-serif font-bold">Payforme</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Third-party payment processing for the modern web.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Product</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/" className="text-muted-foreground hover:text-primary">Features</Link></li>
              <li><Link href="/demo-store" className="text-muted-foreground hover:text-primary" data-testid="link-demo-store">Demo Store</Link></li>
              <li><Link href="/docs" className="text-muted-foreground hover:text-primary" data-testid="link-documentation">Documentation</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Support</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/order-history" className="text-muted-foreground hover:text-primary" data-testid="link-order-history">Order History</Link></li>
              <li><Link href="/contact" className="text-muted-foreground hover:text-primary" data-testid="link-contact-footer">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold">Legal</h3>
            <ul className="space-y-3 text-sm">
              <li><a href="#" className="text-muted-foreground hover:text-primary" data-testid="link-privacy-policy">Privacy</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary" data-testid="link-terms-of-service">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>© {currentYear} Payforme. Built with Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
