import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";

export interface LegalSection {
  title: string;
  body: string[];
}

export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <PageHero title={title} lead={`Last updated ${updated}`} />
        <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
          <p className="text-lg leading-relaxed text-muted-foreground">{intro}</p>
          {sections.map((s) => (
            <section key={s.title} className="mt-10">
              <h2 className="mb-3 text-xl sm:text-2xl">{s.title}</h2>
              {s.body.map((para, i) => (
                <p key={i} className="mt-3 leading-relaxed text-muted-foreground">{para}</p>
              ))}
            </section>
          ))}
        </article>
      </main>
      <Footer />
    </div>
  );
}
