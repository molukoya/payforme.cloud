import { Logo } from "@/components/Logo";
import { Link } from "wouter";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#how-it-works", label: "How it works", anchor: true },
      { href: "/demo-store", label: "Demo store", testId: "link-demo-store" },
      { href: "/#merchants", label: "For merchants", anchor: true },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/docs", label: "Documentation", testId: "link-documentation" },
      { href: "/api-docs", label: "API reference" },
      { href: "/merchant/signup", label: "Create an account" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact", testId: "link-contact-footer" },
      { href: "/order-history", label: "Order history", testId: "link-order-history" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy", testId: "link-privacy-policy" },
      { href: "/terms", label: "Terms", testId: "link-terms-of-service" },
    ],
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

  return (
    <footer className="w-full border-t bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-2 gap-8 sm:gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="mb-4 inline-flex" aria-label="Payforme home">
              <Logo markClassName="h-8 w-8" wordmarkClassName="text-xl" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Checkout that lets someone else pay.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-sm font-semibold">{col.title}</h3>
              <ul className="space-y-3 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    {"anchor" in link && link.anchor ? (
                      <a href={link.href} className={linkClass}>{link.label}</a>
                    ) : (
                      <Link href={link.href} className={linkClass} data-testid={"testId" in link ? link.testId : undefined}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t pt-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {currentYear} Payforme</p>
          <p>Card payments run through each store’s own payment provider.</p>
        </div>
      </div>
    </footer>
  );
}
