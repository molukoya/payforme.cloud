import Header from "@/components/Header";
import Footer from "@/components/Footer";
import APIDocs from "@/components/APIDocs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, FileText, ExternalLink } from "lucide-react";
import { Link } from "wouter";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-12">
        <APIDocs />
        <div className="container mx-auto px-4 mt-12">
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <BookOpen className="h-6 w-6 text-primary" />
                Complete Platform Documentation
              </CardTitle>
              <CardDescription className="text-base">
                Access our comprehensive documentation covering all aspects of Payforme - from getting started to advanced API integration.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">User Guides</p>
                    <p className="text-sm text-muted-foreground">Merchants, Buyers, Payers</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">API Reference</p>
                    <p className="text-sm text-muted-foreground">40+ endpoints documented</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Subscription Plans</p>
                    <p className="text-sm text-muted-foreground">Features & pricing</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Security & Support</p>
                    <p className="text-sm text-muted-foreground">Compliance & troubleshooting</p>
                  </div>
                </div>
              </div>
              <Link href="/documentation">
                <Button size="lg" className="gap-2" data-testid="button-view-full-docs">
                  <BookOpen className="h-5 w-5" />
                  View Full Documentation
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
