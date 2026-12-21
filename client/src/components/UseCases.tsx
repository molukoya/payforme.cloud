import { Users, Gift, Briefcase, HeartHandshake } from "lucide-react";
import bagsPhoto from "@assets/stock_images/shopper_with_bags.jpg";

const cases = [
  { icon: Users, quote: "“Mum, can you get this?”", body: "Teens shop. Parents see the order and pay." },
  { icon: Gift, quote: "“Here’s what I’d love.”", body: "No more guessing gifts. Givers pay for the exact item." },
  { icon: Briefcase, quote: "“Expense this, please.”", body: "Staff pick it. The company card pays. No reimbursement." },
  { icon: HeartHandshake, quote: "“Can you cover this one?”", body: "Friends and partners pay for each other in one tap." },
];

export default function UseCases() {
  return (
    <section className="py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-center text-3xl sm:text-4xl">Made for real life</h2>
        <p className="mt-3 text-center text-lg text-muted-foreground">Sales a normal checkout loses.</p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cases.map(({ icon: Icon, quote, body }) => (
            <div key={quote} className="rounded-2xl border p-6">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-[10px] bg-primary-tint">
                <Icon className="h-5 w-5 text-primary-dark" />
              </div>
              <p className="mb-2 font-semibold leading-snug">{quote}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid overflow-hidden rounded-3xl border md:grid-cols-2">
          <img
            src={bagsPhoto}
            alt="Shopper carrying shopping bags"
            className="h-60 w-full object-cover md:h-full md:min-h-[340px]"
            loading="lazy"
            width={900}
            height={534}
          />
          <div className="flex flex-col justify-center bg-card p-8 md:p-12">
            <h3 className="mb-3 text-2xl font-extrabold sm:text-[1.75rem]">No card? No problem.</h3>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Teens, gift-givers and employees often can’t pay with their own card. Payforme turns those abandoned
              carts into paid orders.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
