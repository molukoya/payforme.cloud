import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderHistory from "@/components/OrderHistory";

export default function OrderHistoryPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-12">
        <OrderHistory />
      </main>
      <Footer />
    </div>
  );
}
