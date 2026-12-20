import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Mail, MessageSquare, Building, CheckCircle, Loader2 } from "lucide-react";

export default function Contact() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const contactMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest('POST', '/api/contact', data);
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast({ title: "Message sent!", description: "We'll get back to you soon." });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to send message", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    contactMutation.mutate(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-20">
        <section className="relative w-full gradient-primary py-20 md:py-28">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center text-white">
              <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl">
                Get in Touch
              </h1>
              <p className="mx-auto max-w-2xl text-xl opacity-90 md:text-2xl">
                Questions about integration or pricing? Our team is here to help you get started.
              </p>
            </div>
          </div>
        </section>

        <section className="w-full py-24 md:py-32 bg-muted/30">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2">
              <div className="space-y-8">
                <div>
                  <h2 className="mb-6 text-4xl font-bold">Contact Information</h2>
                  <p className="text-xl text-muted-foreground">
                    Choose your preferred way to reach us
                  </p>
                </div>

                <Card className="border-2 p-8 hover-elevate">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary">
                    <Mail className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">Email Support</h3>
                  <p className="text-muted-foreground">support@payforme.cloud</p>
                  <p className="mt-2 text-sm text-muted-foreground">Response within 24 hours</p>
                </Card>

                <Card className="border-2 p-8 hover-elevate">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary">
                    <Building className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">Enterprise Sales</h3>
                  <p className="text-muted-foreground">sales@payforme.cloud</p>
                  <p className="mt-2 text-sm text-muted-foreground">Custom pricing and dedicated support</p>
                </Card>

                <Card className="border-2 p-8 hover-elevate">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary">
                    <MessageSquare className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold">Developer Support</h3>
                  <p className="text-muted-foreground">dev@payforme.cloud</p>
                  <p className="mt-2 text-sm text-muted-foreground">API and integration assistance</p>
                </Card>
              </div>

              <Card className="border-2 p-10">
                {submitted ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                      <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h2 className="mb-4 text-3xl font-bold">Message Sent!</h2>
                    <p className="text-lg text-muted-foreground mb-6">
                      Thank you for reaching out. We'll get back to you within 24 hours.
                    </p>
                    <Button 
                      onClick={() => setSubmitted(false)}
                      variant="outline"
                      data-testid="button-send-another"
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <>
                    <h2 className="mb-6 text-3xl font-bold">Send us a message</h2>
                    <form className="space-y-6" onSubmit={handleSubmit}>
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input 
                          id="name" 
                          placeholder="Your name" 
                          className="mt-2" 
                          value={formData.name}
                          onChange={handleChange}
                          required
                          data-testid="input-name" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input 
                          id="email" 
                          type="email" 
                          placeholder="you@company.com" 
                          className="mt-2" 
                          value={formData.email}
                          onChange={handleChange}
                          required
                          data-testid="input-email" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="subject">Subject</Label>
                        <Input 
                          id="subject" 
                          placeholder="How can we help?" 
                          className="mt-2" 
                          value={formData.subject}
                          onChange={handleChange}
                          required
                          data-testid="input-subject" 
                        />
                      </div>
                      <div>
                        <Label htmlFor="message">Message</Label>
                        <Textarea 
                          id="message" 
                          placeholder="Tell us more..." 
                          className="mt-2 min-h-32" 
                          value={formData.message}
                          onChange={handleChange}
                          required
                          minLength={10}
                          data-testid="input-message" 
                        />
                      </div>
                      <Button 
                        type="submit" 
                        size="lg" 
                        className="w-full rounded-full" 
                        disabled={contactMutation.isPending}
                        data-testid="button-submit"
                      >
                        {contactMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          'Send Message'
                        )}
                      </Button>
                    </form>
                  </>
                )}
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
