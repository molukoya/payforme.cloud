/** Shared title band for content pages (About, Learn more, legal). */
export default function PageHero({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <section className="border-b bg-[radial-gradient(900px_400px_at_80%_0%,hsl(var(--primary-tint))_0%,hsl(var(--primary-tint)/0)_70%)] pt-20">
      <div className="mx-auto max-w-4xl px-5 pb-14 pt-12 sm:px-8 md:pb-16 md:pt-16">
        {eyebrow && (
          <span className="inline-block rounded-full bg-primary-tint px-3 py-1.5 text-[13px] font-semibold text-primary-dark">{eyebrow}</span>
        )}
        <h1 className="mt-5 text-4xl leading-tight sm:text-5xl">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">{lead}</p>}
      </div>
    </section>
  );
}
