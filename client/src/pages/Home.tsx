import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Audiences from "@/components/Audiences";
import ProcessVisualization from "@/components/ProcessVisualization";
import Benefits from "@/components/Benefits";
import UseCases from "@/components/UseCases";
import IntegrationPreview from "@/components/IntegrationPreview";
import DemoCTA from "@/components/DemoCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Audiences />
        <ProcessVisualization />
        <Benefits />
        <UseCases />
        <IntegrationPreview />
        <DemoCTA />
      </main>
      <Footer />
    </div>
  );
}
