import { useEffect } from "react";
import { Switch, Route, Redirect, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}
import Home from "@/pages/Home";
import StoreHome from "@/pages/store/StoreHome";
import StoreCategory from "@/pages/store/StoreCategory";
import StoreProduct from "@/pages/store/StoreProduct";
import StoreBag from "@/pages/store/StoreBag";
import StoreCheckout from "@/pages/store/StoreCheckout";
import StoreOrder from "@/pages/store/StoreOrder";
import StoreOrders from "@/pages/store/StoreOrders";
import PayerCheckout from "@/pages/PayerCheckout";
import PayerThanks from "@/pages/PayerThanks";
import OrderHistoryPage from "@/pages/OrderHistoryPage";
import DocsPage from "@/pages/DocsPage";
import FullDocumentation from "@/pages/FullDocumentation";
import LearnMore from "@/pages/LearnMore";
import About from "@/pages/About";
import Founder from "@/pages/Founder";
import Contact from "@/pages/Contact";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import ApiDocs from "@/pages/ApiDocs";
import MerchantLogin from "@/pages/MerchantLogin";
import MerchantSignup from "@/pages/MerchantSignup";
import MerchantForgotPassword from "@/pages/MerchantForgotPassword";
import MerchantDashboard from "@/pages/MerchantDashboard";
import MerchantSettings from "@/pages/MerchantSettings";
import MerchantResetPassword from "@/pages/MerchantResetPassword";
import MerchantSubscription from "@/pages/MerchantSubscription";
import MerchantSubscriptionSuccess from "@/pages/MerchantSubscriptionSuccess";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminSubscriptions from "@/pages/AdminSubscriptions";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/demo-store" component={StoreHome} />
      <Route path="/demo-store/c/:slug" component={StoreCategory} />
      <Route path="/demo-store/p/:slug" component={StoreProduct} />
      <Route path="/demo-store/bag" component={StoreBag} />
      <Route path="/demo-store/checkout" component={StoreCheckout} />
      <Route path="/demo-store/order/:id" component={StoreOrder} />
      <Route path="/demo-store/orders" component={StoreOrders} />
      {/* Old demo links */}
      <Route path="/cart"><Redirect to="/demo-store/bag" replace /></Route>
      <Route path="/payment-request"><Redirect to="/demo-store/checkout" replace /></Route>
      <Route path="/payment-sent"><Redirect to="/demo-store/orders" replace /></Route>
      <Route path="/payment-success"><Redirect to="/demo-store" replace /></Route>
      <Route path="/pay/:id/thanks" component={PayerThanks} />
      <Route path="/pay/:id" component={PayerCheckout} />
      <Route path="/order-history" component={OrderHistoryPage} />
      <Route path="/docs" component={DocsPage} />
      <Route path="/documentation" component={FullDocumentation} />
      <Route path="/learn-more" component={LearnMore} />
      <Route path="/about" component={About} />
      <Route path="/founder" component={Founder} />
      <Route path="/contact" component={Contact} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/api-docs" component={ApiDocs} />
      <Route path="/merchant/login" component={MerchantLogin} />
      <Route path="/merchant/signup" component={MerchantSignup} />
      <Route path="/merchant/forgot-password" component={MerchantForgotPassword} />
      <Route path="/merchant/dashboard" component={MerchantDashboard} />
      <Route path="/merchant/settings" component={MerchantSettings} />
      <Route path="/merchant/reset-password" component={MerchantResetPassword} />
      <Route path="/merchant/subscription" component={MerchantSubscription} />
      <Route path="/merchant/subscription/success" component={MerchantSubscriptionSuccess} />
      <Route path="/payforme-admin-portal" component={AdminLogin} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/subscriptions" component={AdminSubscriptions} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ScrollToTop />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
