import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, ExternalLink, Github, Linkedin, Mail } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { founder } from "@shared/founder";

/**
 * Founder page. Not linked from the nav or footer on purpose: it is reached
 * from search results or a direct link. The server sends its meta tags and a
 * plain-HTML copy of this content (server/seo.ts) so search engines index it.
 */
export default function Founder() {
  useEffect(() => {
    const previous = document.title;
    document.title = founder.pageTitle;
    return () => {
      document.title = previous;
    };
  }, []);

  const linkIcon = (label: string) =>
    label === "LinkedIn" ? (
      <Linkedin className="h-4 w-4" />
    ) : label === "GitHub" ? (
      <Github className="h-4 w-4" />
    ) : (
      <ExternalLink className="h-4 w-4" />
    );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="w-full bg-gradient-to-b from-primary/10 to-background px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="mx-auto grid max-w-5xl items-center gap-10 text-center md:grid-cols-[256px_1fr] md:gap-14 md:text-left">
            <div className="mx-auto w-[180px] rounded-full gradient-primary p-1.5 shadow-xl md:w-64">
              <img
                src={founder.photo}
                alt={founder.photoAlt}
                width={420}
                height={420}
                className="aspect-square w-full rounded-full object-cover"
                fetchPriority="high"
              />
            </div>
            <div>
              <span className="inline-block rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
                {founder.jobTitle}
              </span>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">{founder.name}</h1>
              <p className="mt-2 text-lg font-medium text-muted-foreground md:text-xl">
                {founder.credentials} · {founder.role}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{founder.tagline}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5 md:justify-start">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full gradient-primary px-4 py-2 text-sm font-semibold text-white"
                  data-testid="link-founder-contact"
                >
                  <Mail className="h-4 w-4" /> Get in touch
                </Link>
                {founder.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="me noopener"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-border px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary"
                  >
                    {linkIcon(link.label)} {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        <article className="mx-auto max-w-3xl px-4 pb-20 sm:px-6 lg:px-8">
          <h2 className="mb-5 mt-12 text-3xl">About Michael</h2>
          {founder.about.map((text) => (
            <p key={text} className="mb-5 text-lg leading-relaxed text-muted-foreground">
              {text}
            </p>
          ))}

          <p className="my-10 border-l-4 border-[#b22ea8] py-1 pl-6 font-serif text-2xl font-bold leading-snug">
            {founder.pullLine}
          </p>

          <h2 className="mb-5 mt-12 text-3xl">{founder.whyHeading}</h2>
          {founder.why.map((text) => (
            <p key={text} className="mb-5 text-lg leading-relaxed text-muted-foreground">
              {text}
            </p>
          ))}

          <h2 className="mb-5 mt-12 text-3xl">{founder.howHeading}</h2>
          <ul className="space-y-3">
            {founder.how.map((text) => (
              <li key={text} className="flex gap-3 text-lg leading-relaxed text-muted-foreground">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full gradient-primary" />
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {founder.facts.map((fact) => (
              <div key={fact.label} className="rounded-2xl border-2 border-primary/10 p-5">
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">{fact.label}</div>
                <div className="font-semibold">{fact.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl gradient-primary p-8 text-center text-white md:flex-row md:p-10 md:text-left">
            <div>
              <h2 className="text-2xl md:text-3xl">See Payforme in action</h2>
              <p className="mt-2 opacity-90">Try the demo store and send a cart to someone else to pay.</p>
            </div>
            <Link
              href="/demo-store"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-primary"
              data-testid="link-founder-demo"
            >
              Try the demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
