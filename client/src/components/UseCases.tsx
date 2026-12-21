import { Users, Gift, Briefcase, HeartHandshake } from "lucide-react";
import bagsPhoto from "@assets/stock_images/shopper_with_bags.jpg";

const cases = [
  { icon: Users, title: "Parents", quote: "“Mum, can you get this?”", body: "Teens shop. Parents see the order and pay.", card: "bg-primary-tint", icon_: "bg-primary" },
  { icon: Gift, title: "Gifts", quote: "“Here’s what I’d love.”", body: "Givers pay for the exact item.", card: "bg-brand-pink-tint", icon_: "bg-brand-pink" },
  { icon: Briefcase, title: "Work", quote: "“Expense this, please.”", body: "Staff pick it. The company card pays.", card: "bg-brand-cyan-tint", icon_: "bg-brand-cyan" },
  { icon: HeartHandshake, title: "Friends", quote: "“Can you cover this one?”", body: "Partners and friends pay in one tap.", card: "bg-success-tint", icon_: "bg-success" },
];

export default function UseCases() {
  return (
    <section className="bg-background py-14 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="text-center text-4xl text-gradient-brand sm:text-5xl md:text-6xl">Made for real life</h2>
        <p className="mt-3 text-center text-lg font-semibold text-foreground">Sales a normal checkout loses.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:mt-12 lg:grid-cols-4 lg:gap-5">
          {cases.map(({ icon: Icon, title, quote, body, card, icon_ }) => (
            <div key={title} className={`rounded-2xl p-4 md:p-6 ${card}`} data-testid={`card-usecase-${title.toLowerCase()}`}>
              <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl text-white md:mb-4 ${icon_}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg md:text-xl">{title}</h3>
              <p className="mt-1 font-serif italic text-muted-foreground">{quote}</p>
              <p className="mt-2 hidden text-sm leading-relaxed text-muted-foreground sm:block">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 hidden overflow-hidden rounded-3xl border md:grid md:grid-cols-2">
          <img
            src={bagsPhoto}
            alt="Shopper carrying shopping bags"
            className="h-full min-h-[340px] w-full object-cover"
            loading="lazy"
            width={900}
            height={534}
          />
          <div className="flex flex-col justify-center bg-gradient-to-br from-primary-tint to-brand-pink-tint p-12">
            <h3 className="mb-3 text-3xl">No card? No problem.</h3>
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
