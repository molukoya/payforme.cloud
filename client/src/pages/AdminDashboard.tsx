import { LogoMark } from "@/components/Logo";
import { useEffect, useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Users,
  Clock, 
  CheckCircle, 
  LogOut,
  BarChart3,
  Activity,
  Shield,
  Settings,
  Ban,
  UserCheck,
  AlertTriangle,
  Mail,
  Save,
  Loader2,
  RefreshCw,
  Send,
  XCircle
} from "lucide-react";
import type { PlatformStats, MerchantPublic, PaymentRequestWithItems, ActivityLog, MerchantSubscription, SubscriptionTier } from "@shared/schema";

type SubscriptionWithMerchant = MerchantSubscription & { 
  tier: SubscriptionTier; 
  merchant: MerchantPublic;
};

type SubscriptionStats = {
  totalSubscribers: number;
  paidSubscribers: number;
  freeSubscribers: number;
  mrr: string;
  arr: string;
  tierCounts: Record<string, number>;
};

type SubscriptionData = {
  subscriptions: SubscriptionWithMerchant[];
  stats: SubscriptionStats;
  tiers: SubscriptionTier[];
};

type PlatformSetting = {
  id: string;
  key: string;
  value: string | null;
  isEncrypted: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [contactEmail, setContactEmail] = useState('');
  const [contactEmailEditing, setContactEmailEditing] = useState(false);

  const { data: admin, isLoading: adminLoading, error: adminError } = useQuery({
    queryKey: ['/api/admin/me'],
  });

  const { data: platformSettings } = useQuery<PlatformSetting[]>({
    queryKey: ['/api/admin/platform-settings'],
    enabled: !!admin,
  });

  useEffect(() => {
    if (platformSettings) {
      const emailSetting = platformSettings.find(s => s.key === 'contact_email');
      setContactEmail(emailSetting?.value || 'o.michaelch4@gmail.com');
    }
  }, [platformSettings]);

  const { data: stats, isLoading: statsLoading } = useQuery<PlatformStats>({
    queryKey: ['/api/admin/stats'],
    enabled: !!admin,
  });

  const { data: merchants } = useQuery<MerchantPublic[]>({
    queryKey: ['/api/admin/merchants'],
    enabled: !!admin,
  });

  const { data: transactions } = useQuery<PaymentRequestWithItems[]>({
    queryKey: ['/api/admin/transactions'],
    enabled: !!admin,
  });

  const { data: activityLogs } = useQuery<ActivityLog[]>({
    queryKey: ['/api/admin/activity-logs?limit=20'],
    enabled: !!admin,
  });

  const { data: subscriptionData, isLoading: subscriptionsLoading, error: subscriptionsError } = useQuery<SubscriptionData>({
    queryKey: ['/api/admin/subscriptions'],
    enabled: !!admin,
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/admin/logout', {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.clear();
      navigate("/payforme-admin-portal");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ merchantId, status }: { merchantId: string; status: string }) => {
      const res = await apiRequest('PATCH', `/api/admin/merchants/${merchantId}/status`, { status });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/merchants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs?limit=20'] });
      toast({ 
        title: `Merchant ${variables.status === 'suspended' ? 'suspended' : 'activated'} successfully` 
      });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update merchant status", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  const updateContactEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await apiRequest('POST', '/api/admin/platform-settings', { 
        key: 'contact_email', 
        value: email 
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/platform-settings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs?limit=20'] });
      setContactEmailEditing(false);
      toast({ title: "Contact email updated successfully" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to update contact email", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  type TestEmailResult = { ok: boolean; to?: string; id?: string; error?: string; warnings?: string[] };
  const [testEmailResult, setTestEmailResult] = useState<TestEmailResult | null>(null);

  const testEmailMutation = useMutation({
    mutationFn: async (): Promise<TestEmailResult> => {
      const res = await fetch('/api/admin/test-email', { method: 'POST', credentials: 'include' });
      let body: TestEmailResult;
      try {
        body = await res.json();
      } catch {
        body = { ok: false, error: `${res.status}: ${res.statusText}` };
      }
      return { ...body, ok: res.ok && body.ok };
    },
    onMutate: () => setTestEmailResult(null),
    onSuccess: (result) => {
      setTestEmailResult(result);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs?limit=20'] });
    },
    onError: (error: Error) => {
      setTestEmailResult({ ok: false, error: error.message });
    },
  });

  const seedTiersMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/admin/seed-subscription-tiers', {});
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/subscription-tiers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/activity-logs?limit=20'] });
      toast({ title: "Subscription tiers seeded", description: data.message });
    },
    onError: (error: Error) => {
      toast({ 
        title: "Failed to seed tiers", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  const getStatusBadge = (merchant: MerchantPublic) => {
    const status = (merchant as any).status || (merchant.isActive ? 'active' : 'pending');
    switch (status) {
      case 'suspended':
        return <Badge variant="destructive" className="text-xs"><Ban className="mr-1 h-3 w-3" />Suspended</Badge>;
      case 'active':
        return <Badge variant="default" className="bg-success text-xs"><CheckCircle className="mr-1 h-3 w-3" />Active</Badge>;
      case 'pending':
      default:
        return <Badge variant="secondary" className="text-xs"><AlertTriangle className="mr-1 h-3 w-3" />Pending</Badge>;
    }
  };

  useEffect(() => {
    if (adminError) {
      navigate("/payforme-admin-portal");
    }
  }, [adminError, navigate]);

  if (adminLoading) {
    return (
      <div className="min-h-screen bg-foreground flex items-center justify-center">
        <Spinner size="lg" className="text-white" />
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-foreground">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <LogoMark className="h-10 w-10" title="Payforme" />
            <div>
              <h1 className="text-xl font-bold text-white">Payforme Admin</h1>
              <p className="text-sm text-subtle">Platform Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/subscriptions">
              <Button 
                variant="ghost" 
                className="text-subtle hover:text-white hover:bg-foreground"
                data-testid="link-admin-subscriptions"
              >
                <Settings className="mr-2 h-4 w-4" />
                Subscriptions
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              className="text-subtle hover:text-white hover:bg-foreground"
              onClick={() => logoutMutation.mutate()}
              data-testid="button-admin-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-foreground border-border" data-testid="card-total-volume">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-subtle">Total Volume</CardTitle>
              <DollarSign className="h-4 w-4 text-subtle" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                ${stats?.totalVolume?.toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-subtle">
                All time platform volume
              </p>
            </CardContent>
          </Card>

          <Card className="bg-foreground border-border" data-testid="card-total-merchants">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-subtle">Merchants</CardTitle>
              <Building2 className="h-4 w-4 text-subtle" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {stats?.totalMerchants || 0}
              </div>
              <p className="text-xs text-subtle">
                {stats?.activeMerchants || 0} active
              </p>
            </CardContent>
          </Card>

          <Card className="bg-foreground border-border" data-testid="card-platform-transactions">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-subtle">Transactions</CardTitle>
              <BarChart3 className="h-4 w-4 text-subtle" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {stats?.totalTransactions || 0}
              </div>
              <p className="text-xs text-subtle">
                {stats?.completedPayments || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-foreground border-border" data-testid="card-pending-payments">
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-subtle">Pending</CardTitle>
              <Clock className="h-4 w-4 text-subtle" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-warning">
                {stats?.pendingPayments || 0}
              </div>
              <p className="text-xs text-subtle">
                Awaiting payment
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card className="bg-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Building2 className="h-5 w-5" />
                Registered Merchants
              </CardTitle>
            </CardHeader>
            <CardContent>
              {merchants && merchants.length > 0 ? (
                <div className="space-y-3">
                  {merchants.slice(0, 10).map((merchant) => {
                    const merchantStatus = (merchant as any).status || (merchant.isActive ? 'active' : 'pending');
                    return (
                      <div 
                        key={merchant.id} 
                        className="flex items-center justify-between gap-2 flex-wrap rounded-lg border border-border bg-foreground p-3"
                        data-testid={`merchant-${merchant.id}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-white truncate">{merchant.businessName}</p>
                          <p className="text-sm text-subtle truncate">{merchant.email}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant={merchant.stripePublicKey ? 'default' : 'secondary'} className="text-xs">
                            {merchant.stripePublicKey ? 'Stripe' : 'No Stripe'}
                          </Badge>
                          {getStatusBadge(merchant)}
                          {merchantStatus === 'suspended' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-success text-success hover:bg-success"
                              onClick={() => updateStatusMutation.mutate({ merchantId: merchant.id, status: 'active' })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-activate-${merchant.id}`}
                            >
                              <UserCheck className="mr-1 h-3 w-3" />
                              Activate
                            </Button>
                          ) : merchantStatus === 'pending' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-success text-success hover:bg-success"
                              onClick={() => updateStatusMutation.mutate({ merchantId: merchant.id, status: 'active' })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-approve-${merchant.id}`}
                            >
                              <UserCheck className="mr-1 h-3 w-3" />
                              Approve
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-destructive text-destructive hover:bg-destructive"
                              onClick={() => updateStatusMutation.mutate({ merchantId: merchant.id, status: 'suspended' })}
                              disabled={updateStatusMutation.isPending}
                              data-testid={`button-suspend-${merchant.id}`}
                            >
                              <Ban className="mr-1 h-3 w-3" />
                              Suspend
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="py-4 text-center text-subtle">No merchants registered yet</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Activity className="h-5 w-5" />
                Recent Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-3">
                  {transactions.slice(0, 10).map((tx) => (
                    <div 
                      key={tx.id} 
                      className="flex items-center justify-between rounded-lg border border-border bg-foreground p-3"
                      data-testid={`admin-transaction-${tx.id}`}
                    >
                      <div>
                        <p className="font-medium text-white">{tx.buyerEmail}</p>
                        <p className="text-sm text-subtle">
                          {tx.items.length} item(s) - {new Date(tx.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-white">${tx.total}</span>
                        <Badge 
                          variant={tx.status === 'paid' ? 'default' : 'secondary'}
                          className={tx.status === 'paid' ? 'bg-success' : ''}
                        >
                          {tx.status === 'paid' ? (
                            <><CheckCircle className="mr-1 h-3 w-3" /> Paid</>
                          ) : (
                            <><Clock className="mr-1 h-3 w-3" /> Pending</>
                          )}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-4 text-center text-subtle">No transactions yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8 bg-foreground border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Shield className="h-5 w-5" />
              Activity Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activityLogs && activityLogs.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {activityLogs.map((log) => (
                  <div 
                    key={log.id} 
                    className="flex items-center justify-between gap-4 rounded-lg border border-border bg-foreground p-3"
                    data-testid={`activity-log-${log.id}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0 ${
                        log.userType === 'admin' ? 'bg-destructive' : 'bg-primary'
                      }`}>
                        {log.userType === 'admin' ? (
                          <Shield className="h-4 w-4 text-destructive" />
                        ) : (
                          <Building2 className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-white truncate">
                          {log.action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </p>
                        <p className="text-sm text-subtle truncate">
                          {log.username} {log.targetType ? `\u2192 ${log.targetType}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${log.userType === 'admin' ? 'bg-destructive text-destructive' : 'bg-primary text-primary'}`}
                      >
                        {log.userType}
                      </Badge>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-subtle">No activity logs yet</p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-8 bg-foreground border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <DollarSign className="h-5 w-5" />
              Subscribers & Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {subscriptionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
                <span className="ml-3 text-subtle">Loading subscription data...</span>
              </div>
            ) : subscriptionsError ? (
              <div className="py-4 text-center text-destructive">
                <p>Failed to load subscription data</p>
                <p className="text-sm text-muted-foreground mt-1">Please try refreshing the page</p>
              </div>
            ) : subscriptionData ? (
              <>
                <div className="grid gap-4 md:grid-cols-4 mb-6">
                  <div className="rounded-lg bg-foreground p-4">
                    <p className="text-sm text-subtle">Total Subscribers</p>
                    <p className="text-2xl font-bold text-white">{subscriptionData.stats.totalSubscribers}</p>
                  </div>
                  <div className="rounded-lg bg-foreground p-4">
                    <p className="text-sm text-subtle">Paid Subscribers</p>
                    <p className="text-2xl font-bold text-success">{subscriptionData.stats.paidSubscribers}</p>
                  </div>
                  <div className="rounded-lg bg-foreground p-4">
                    <p className="text-sm text-subtle">MRR</p>
                    <p className="text-2xl font-bold text-primary">${subscriptionData.stats.mrr}</p>
                  </div>
                  <div className="rounded-lg bg-foreground p-4">
                    <p className="text-sm text-subtle">ARR</p>
                    <p className="text-2xl font-bold text-primary">${subscriptionData.stats.arr}</p>
                  </div>
                </div>
                
                {subscriptionData.subscriptions.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {subscriptionData.subscriptions.slice(0, 15).map((sub) => (
                      <div 
                        key={sub.id} 
                        className="flex items-center justify-between gap-4 rounded-lg border border-border bg-foreground p-3"
                        data-testid={`subscriber-${sub.id}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-white truncate">{sub.merchant.businessName}</p>
                          <p className="text-sm text-subtle truncate">{sub.merchant.email}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge 
                            className={`text-xs ${
                              sub.tier.name === 'pro' ? 'bg-primary' : 
                              sub.tier.name === 'entry' ? 'bg-primary' : 
                              'bg-muted-foreground'
                            }`}
                          >
                            {sub.tier.displayName}
                          </Badge>
                          <Badge 
                            variant="secondary"
                            className={`text-xs ${sub.status === 'active' ? 'bg-success text-success' : 'bg-muted-foreground'}`}
                          >
                            {sub.status}
                          </Badge>
                          <span className="text-sm text-white font-medium">
                            ${sub.billingCycle === 'monthly' ? sub.tier.monthlyPrice : sub.tier.yearlyPrice}/{sub.billingCycle === 'monthly' ? 'mo' : 'yr'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-4 text-center text-subtle">No subscribers yet</p>
                )}
              </>
            ) : (
              <p className="py-4 text-center text-subtle">No subscription data available</p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-8 bg-foreground border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Settings className="h-5 w-5" />
              Platform Settings
            </CardTitle>
            <CardDescription className="text-subtle">
              Configure platform-wide settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-foreground border border-border">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary flex-shrink-0">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <Label htmlFor="contact-email" className="text-white font-medium">Contact Form Email</Label>
                  <p className="text-sm text-subtle mb-3">
                    Contact form submissions will be sent to this email address
                  </p>
                  <div className="flex gap-2">
                    <Input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => {
                        setContactEmail(e.target.value);
                        setContactEmailEditing(true);
                      }}
                      className="flex-1 bg-foreground border-border text-white"
                      placeholder="o.michaelch4@gmail.com"
                      data-testid="input-contact-email"
                    />
                    <Button
                      onClick={() => updateContactEmailMutation.mutate(contactEmail)}
                      disabled={!contactEmailEditing || updateContactEmailMutation.isPending}
                      data-testid="button-save-contact-email"
                    >
                      {updateContactEmailMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-lg bg-foreground border border-border">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary flex-shrink-0">
                  <Send className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <Label className="text-white font-medium">Test Email</Label>
                  <p className="text-sm text-subtle mb-3">
                    Send a test email to your admin address{(admin as { email?: string | null })?.email ? ` (${(admin as { email?: string | null }).email})` : ''} to check that email sending works
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => testEmailMutation.mutate()}
                    disabled={testEmailMutation.isPending}
                    className="border-primary text-primary hover:bg-primary hover:text-white"
                    data-testid="button-send-test-email"
                  >
                    {testEmailMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Test Email
                      </>
                    )}
                  </Button>
                  {testEmailResult && (
                    <div
                      role="status"
                      className={`mt-3 rounded-lg border p-3 text-sm ${
                        testEmailResult.ok
                          ? 'border-success/50 bg-success/15 text-white'
                          : 'border-destructive/60 bg-destructive/15 text-white'
                      }`}
                      data-testid={testEmailResult.ok ? 'text-test-email-success' : 'text-test-email-error'}
                    >
                      <div className="flex items-start gap-2">
                        {testEmailResult.ok ? (
                          <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-destructive" />
                        )}
                        <div className="min-w-0 break-words">
                          {testEmailResult.ok ? (
                            <>
                              <p className="font-semibold">Test email sent</p>
                              <p className="mt-1 text-subtle">
                                Resend accepted it{testEmailResult.to ? <> for <span className="break-words">{testEmailResult.to}</span></> : null}
                                {testEmailResult.id ? <> (id <code className="break-all text-xs">{testEmailResult.id}</code>)</> : null}.
                                Check your inbox, and your spam folder if it isn't there in a minute.
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="font-semibold">
                                Test email failed
                              </p>
                              <p className="mt-1 break-words">{testEmailResult.error || 'Unknown error'}</p>
                            </>
                          )}
                          {testEmailResult.warnings && testEmailResult.warnings.length > 0 && (
                            <ul className="mt-2 list-disc pl-4 text-subtle">
                              {testEmailResult.warnings.map((w) => (
                                <li key={w}>{w}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-lg bg-foreground border border-border">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary flex-shrink-0">
                  <RefreshCw className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <Label className="text-white font-medium">Subscription Tiers</Label>
                  <p className="text-sm text-subtle mb-3">
                    Initialize or reset subscription tiers (Free, Entry $29/mo, Pro $99/mo)
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => seedTiersMutation.mutate()}
                    disabled={seedTiersMutation.isPending}
                    className="border-primary text-primary hover:bg-primary"
                    data-testid="button-seed-tiers"
                  >
                    {seedTiersMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Seeding...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Seed Subscription Tiers
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {stats?.dailyStats && stats.dailyStats.length > 0 && (
          <Card className="mt-8 bg-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <TrendingUp className="h-5 w-5" />
                Daily Activity (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {stats.dailyStats.slice(-30).map((day, i) => (
                  <div 
                    key={i}
                    className="rounded bg-foreground p-2 text-center"
                    title={`${day.date}: ${day.transactions} transactions, $${day.volume.toFixed(2)}`}
                  >
                    <p className="text-xs text-subtle">{day.date.split('-')[2]}</p>
                    <p className="text-sm font-bold text-white">{day.transactions}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
