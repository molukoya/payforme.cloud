import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  Settings,
  CreditCard,
  Layers,
  Plus,
  Edit,
  Trash2,
  Check,
  Key,
  DollarSign
} from "lucide-react";
import type { SubscriptionTier } from "@shared/schema";

type PlatformSetting = {
  id: string;
  key: string;
  value: string | null;
  isEncrypted: boolean;
  hasValue: boolean;
  description: string | null;
  updatedAt: string;
};

const tierFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  displayName: z.string().min(1, "Display name is required"),
  description: z.string().optional(),
  monthlyPrice: z.string().default("0"),
  yearlyPrice: z.string().default("0"),
  features: z.string().optional(),
  transactionLimit: z.string().optional(),
  maxTransactionAmount: z.string().optional(),
  sortOrder: z.string().default("0"),
});

type TierFormValues = z.infer<typeof tierFormSchema>;

function maskValue(value: string | null, lastChars: number = 4): string {
  if (!value) return "";
  if (value.length <= lastChars) return value;
  const masked = "••••" + value.slice(-lastChars);
  return masked;
}

export default function AdminSubscriptions() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("settings");
  const [stripePublicKey, setStripePublicKey] = useState("");
  const [stripeSecretKey, setStripeSecretKey] = useState("");
  const [editingTier, setEditingTier] = useState<SubscriptionTier | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: admin, isLoading: adminLoading, error: adminError } = useQuery({
    queryKey: ['/api/admin/me'],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<PlatformSetting[]>({
    queryKey: ['/api/admin/platform-settings'],
    enabled: !!admin,
  });

  const { data: tiers, isLoading: tiersLoading } = useQuery<SubscriptionTier[]>({
    queryKey: ['/api/admin/subscription-tiers'],
    enabled: !!admin,
  });

  const form = useForm<TierFormValues>({
    resolver: zodResolver(tierFormSchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      monthlyPrice: "0",
      yearlyPrice: "0",
      features: "",
      transactionLimit: "",
      maxTransactionAmount: "",
      sortOrder: "0",
    },
  });

  useEffect(() => {
    if (editingTier) {
      let featuresStr = "";
      try {
        const parsedFeatures = JSON.parse(editingTier.features || "[]");
        featuresStr = Array.isArray(parsedFeatures) ? parsedFeatures.join(", ") : "";
      } catch {
        featuresStr = "";
      }
      
      form.reset({
        name: editingTier.name,
        displayName: editingTier.displayName,
        description: editingTier.description || "",
        monthlyPrice: editingTier.monthlyPrice || "0",
        yearlyPrice: editingTier.yearlyPrice || "0",
        features: featuresStr,
        transactionLimit: editingTier.transactionLimit?.toString() || "",
        maxTransactionAmount: editingTier.maxTransactionAmount || "",
        sortOrder: editingTier.sortOrder?.toString() || "0",
      });
    } else {
      form.reset({
        name: "",
        displayName: "",
        description: "",
        monthlyPrice: "0",
        yearlyPrice: "0",
        features: "",
        transactionLimit: "",
        maxTransactionAmount: "",
        sortOrder: "0",
      });
    }
  }, [editingTier, form]);

  const saveSettingMutation = useMutation({
    mutationFn: async ({ key, value, isSecret }: { key: string; value: string; isSecret: boolean }) => {
      const res = await apiRequest('POST', '/api/admin/platform-settings', { key, value, isSecret });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/platform-settings'] });
      toast({ title: "Setting saved successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to save setting", description: error.message, variant: "destructive" });
    },
  });

  const createTierMutation = useMutation({
    mutationFn: async (data: TierFormValues) => {
      const features = data.features 
        ? data.features.split(",").map(f => f.trim()).filter(Boolean)
        : [];
      const res = await apiRequest('POST', '/api/admin/subscription-tiers', {
        name: data.name,
        displayName: data.displayName,
        description: data.description || null,
        monthlyPrice: data.monthlyPrice || "0",
        yearlyPrice: data.yearlyPrice || "0",
        features,
        transactionLimit: data.transactionLimit ? parseInt(data.transactionLimit) : null,
        maxTransactionAmount: data.maxTransactionAmount || null,
        sortOrder: parseInt(data.sortOrder) || 0,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-tiers'] });
      toast({ title: "Tier created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create tier", description: error.message, variant: "destructive" });
    },
  });

  const updateTierMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: TierFormValues }) => {
      const features = data.features 
        ? data.features.split(",").map(f => f.trim()).filter(Boolean)
        : [];
      const res = await apiRequest('PATCH', `/api/admin/subscription-tiers/${id}`, {
        name: data.name,
        displayName: data.displayName,
        description: data.description || null,
        monthlyPrice: data.monthlyPrice || "0",
        yearlyPrice: data.yearlyPrice || "0",
        features,
        transactionLimit: data.transactionLimit ? parseInt(data.transactionLimit) : null,
        maxTransactionAmount: data.maxTransactionAmount || null,
        sortOrder: parseInt(data.sortOrder) || 0,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-tiers'] });
      toast({ title: "Tier updated successfully" });
      setIsDialogOpen(false);
      setEditingTier(null);
      form.reset();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update tier", description: error.message, variant: "destructive" });
    },
  });

  const deleteTierMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest('DELETE', `/api/admin/subscription-tiers/${id}`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-tiers'] });
      toast({ title: "Tier deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete tier", description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (adminError) {
      navigate("/payforme-admin-portal");
    }
  }, [adminError, navigate]);

  if (adminLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Spinner size="lg" className="text-white" />
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  const publicKeySetting = settings?.find(s => s.key === 'platform_stripe_public_key');
  const secretKeySetting = settings?.find(s => s.key === 'platform_stripe_secret_key');

  const handleSavePublicKey = () => {
    if (stripePublicKey) {
      saveSettingMutation.mutate({ key: 'platform_stripe_public_key', value: stripePublicKey, isSecret: false });
      setStripePublicKey("");
    }
  };

  const handleSaveSecretKey = () => {
    if (stripeSecretKey) {
      saveSettingMutation.mutate({ key: 'platform_stripe_secret_key', value: stripeSecretKey, isSecret: true });
      setStripeSecretKey("");
    }
  };

  const onSubmitTier = (data: TierFormValues) => {
    if (editingTier) {
      updateTierMutation.mutate({ id: editingTier.id, data });
    } else {
      createTierMutation.mutate(data);
    }
  };

  const openCreateDialog = () => {
    setEditingTier(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const openEditDialog = (tier: SubscriptionTier) => {
    setEditingTier(tier);
    setIsDialogOpen(true);
  };

  const parseFeatures = (featuresJson: string | null): string[] => {
    try {
      const parsed = JSON.parse(featuresJson || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      <header className="border-b border-slate-700 bg-slate-800/50">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Subscription Management</h1>
              <p className="text-sm text-slate-400">Platform Settings & Tiers</p>
            </div>
          </div>
          <Link href="/admin/dashboard">
            <Button 
              variant="ghost" 
              className="text-slate-300 hover:text-white hover:bg-slate-700"
              data-testid="link-back-dashboard"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-800 border border-slate-700">
            <TabsTrigger 
              value="settings" 
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
              data-testid="tab-platform-settings"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Platform Settings
            </TabsTrigger>
            <TabsTrigger 
              value="tiers" 
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white"
              data-testid="tab-subscription-tiers"
            >
              <Layers className="mr-2 h-4 w-4" />
              Subscription Tiers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Key className="h-5 w-5" />
                  Stripe API Keys
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Configure the platform Stripe keys for merchant subscription billing.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {settingsLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner size="lg" className="text-white" />
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      <Label className="text-slate-200">Stripe Public Key</Label>
                      <div className="flex gap-3">
                        <Input
                          placeholder={publicKeySetting?.hasValue ? maskValue(publicKeySetting.value || "pk_...") : "pk_..."}
                          value={stripePublicKey}
                          onChange={(e) => setStripePublicKey(e.target.value)}
                          className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 flex-1"
                          data-testid="input-stripe-public-key"
                        />
                        <Button 
                          onClick={handleSavePublicKey}
                          disabled={!stripePublicKey || saveSettingMutation.isPending}
                          data-testid="button-save-public-key"
                        >
                          {saveSettingMutation.isPending ? <Spinner size="sm" /> : <Check className="h-4 w-4" />}
                        </Button>
                      </div>
                      {publicKeySetting?.hasValue && (
                        <p className="text-xs text-green-500 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Public key is configured
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label className="text-slate-200">Stripe Secret Key</Label>
                      <div className="flex gap-3">
                        <Input
                          type="password"
                          placeholder={secretKeySetting?.hasValue ? "••••••••" : "sk_..."}
                          value={stripeSecretKey}
                          onChange={(e) => setStripeSecretKey(e.target.value)}
                          className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 flex-1"
                          data-testid="input-stripe-secret-key"
                        />
                        <Button 
                          onClick={handleSaveSecretKey}
                          disabled={!stripeSecretKey || saveSettingMutation.isPending}
                          data-testid="button-save-secret-key"
                        >
                          {saveSettingMutation.isPending ? <Spinner size="sm" /> : <Check className="h-4 w-4" />}
                        </Button>
                      </div>
                      {secretKeySetting?.hasValue && (
                        <p className="text-xs text-green-500 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Secret key is configured (encrypted)
                        </p>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tiers" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-white">Subscription Tiers</h2>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog} data-testid="button-create-tier">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Tier
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-white">
                      {editingTier ? "Edit Subscription Tier" : "Create Subscription Tier"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                      {editingTier ? "Update the tier details below." : "Add a new subscription tier for merchants."}
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitTier)} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Name (slug)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="pro" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="displayName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Display Name</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Pro Plan" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-display-name"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-200">Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Best for growing businesses..." 
                                {...field} 
                                className="bg-slate-700/50 border-slate-600 text-white resize-none"
                                data-testid="input-tier-description"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="monthlyPrice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Monthly Price ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="29.99" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-monthly-price"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="yearlyPrice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Yearly Price ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="299.99" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-yearly-price"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="features"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-200">Features (comma-separated)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Unlimited transactions, Priority support, API access" 
                                {...field} 
                                className="bg-slate-700/50 border-slate-600 text-white"
                                data-testid="input-tier-features"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="transactionLimit"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Tx Limit</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="1000" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-transaction-limit"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="maxTransactionAmount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Max Amount ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="5000" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-max-amount"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="sortOrder"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-200">Sort Order</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="0" 
                                  {...field} 
                                  className="bg-slate-700/50 border-slate-600 text-white"
                                  data-testid="input-tier-sort-order"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <DialogFooter>
                        <Button 
                          type="submit" 
                          disabled={createTierMutation.isPending || updateTierMutation.isPending}
                          data-testid="button-submit-tier"
                        >
                          {(createTierMutation.isPending || updateTierMutation.isPending) && (
                            <Spinner size="sm" className="mr-2" />
                          )}
                          {editingTier ? "Update Tier" : "Create Tier"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {tiersLoading ? (
              <div className="flex justify-center py-12">
                <Spinner size="lg" className="text-white" />
              </div>
            ) : tiers && tiers.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tiers.map((tier) => (
                  <Card key={tier.id} className="bg-slate-800/50 border-slate-700" data-testid={`card-tier-${tier.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-lg text-white">{tier.displayName}</CardTitle>
                          <p className="text-xs text-slate-500 mt-1">{tier.name}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-slate-700"
                            onClick={() => openEditDialog(tier)}
                            data-testid={`button-edit-tier-${tier.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-slate-700"
                                data-testid={`button-delete-tier-${tier.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-slate-800 border-slate-700">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-white">Delete Tier</AlertDialogTitle>
                                <AlertDialogDescription className="text-slate-400">
                                  Are you sure you want to delete "{tier.displayName}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600">
                                  Cancel
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteTierMutation.mutate(tier.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                  data-testid={`button-confirm-delete-tier-${tier.id}`}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-baseline gap-2">
                        <DollarSign className="h-4 w-4 text-slate-400" />
                        <span className="text-2xl font-bold text-white">${tier.monthlyPrice}</span>
                        <span className="text-sm text-slate-400">/mo</span>
                        <span className="text-sm text-slate-500 ml-2">(${tier.yearlyPrice}/yr)</span>
                      </div>
                      
                      {tier.description && (
                        <p className="text-sm text-slate-400">{tier.description}</p>
                      )}

                      <div className="space-y-2">
                        {parseFeatures(tier.features).map((feature, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                            <span className="text-slate-300">{feature}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-2">
                        {tier.transactionLimit && (
                          <Badge variant="secondary" className="text-xs">
                            {tier.transactionLimit} tx/mo
                          </Badge>
                        )}
                        {tier.maxTransactionAmount && (
                          <Badge variant="secondary" className="text-xs">
                            Max ${tier.maxTransactionAmount}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="py-12 text-center">
                  <Layers className="h-12 w-12 mx-auto text-slate-600 mb-4" />
                  <p className="text-slate-400">No subscription tiers yet</p>
                  <p className="text-sm text-slate-500 mt-1">Create your first tier to get started</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
