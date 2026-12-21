const steps = [
  { title: "Shop", body: "The shopper fills their cart on the store, the same as always." },
  { title: "Send", body: "At checkout they choose Payforme and enter the payer’s email or phone." },
  { title: "Paid", body: "The payer opens the link, checks the order and pays by card. The store ships." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b bg-surface py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-center text-3xl sm:text-4xl">How it works</h2>
        <p className="mt-3 text-center text-lg text-muted-foreground">Three steps. No account for the payer.</p>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border bg-card p-7" data-testid={`step-${i + 1}`}>
              <div className="mb-5 grid h-9 w-9 place-items-center rounded-[10px] bg-primary-tint font-bold text-primary-dark">
                {i + 1}
              </div>
              <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
