import { Card } from "@/components/ui/card";

export default function UseCases() {
  const useCases = [
    {
      title: "Parent Purchases",
      example: "\"Mom, can you buy this for me?\"",
      description: "Teens shop. Parents pay. Everyone's happy. Full visibility into every purchase.",
      color: "bg-primary/10 border-primary/20",
    },
    {
      title: "Gift Giving",
      example: "\"Here's what I really want\"",
      description: "No more gift cards. Recipients choose exactly what they want. Givers complete payment.",
      color: "bg-secondary/10 border-secondary/20",
    },
    {
      title: "Business Expenses",
      example: "\"Expense this to the company\"",
      description: "Employees purchase. Finance approves and pays. Automatic record-keeping.",
      color: "bg-accent/10 border-accent/20",
    },
    {
      title: "Group Purchases",
      example: "\"Can you cover this for me?\"",
      description: "Friends split costs. Someone else handles payment. Simple reimbursement flow.",
      color: "bg-success/10 border-success/20",
    },
  ];

  return (
    <section className="w-full bg-background py-16 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 text-center">
          <h2 className="mb-6 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl" style={{ background: 'linear-gradient(135deg, hsl(262 83% 58%), hsl(340 82% 52%), hsl(186 94% 45%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Real-world scenarios
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-semibold text-foreground">
            Solving everyday payment challenges
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {useCases.map((useCase, index) => (
            <Card
              key={index}
              className={`border-2 p-8 ${useCase.color} hover-elevate`}
              data-testid={`card-usecase-${index}`}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-foreground/10">
                <span className="text-2xl font-bold text-foreground">"</span>
              </div>
              <h3 className="mb-2 text-xl font-bold">{useCase.title}</h3>
              <p className="mb-4 font-serif italic text-muted-foreground">{useCase.example}</p>
              <p className="text-sm text-muted-foreground">{useCase.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
