import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';
import { 
  CreditCard, 
  Calendar, 
  Download, 
  Receipt, 
  AlertTriangle,
  Check,
  Crown,
  Zap,
  Building2,
  TrendingUp,
  DollarSign,
  Users,
  Globe,
  HardDrive,
  Wifi,
  Cpu
} from 'lucide-react';

interface BillingManagerProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  limits: {
    sites: number;
    users: number;
    storage: number; // GB
    bandwidth: number; // GB/month
    apiCalls: number;
  };
  popular?: boolean;
  enterprise?: boolean;
}

interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue' | 'draft';
  description: string;
  downloadUrl?: string;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'paypal';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  email?: string; // for PayPal
}

interface UsageStats {
  sites: { used: number; limit: number };
  users: { used: number; limit: number };
  storage: { used: number; limit: number };
  bandwidth: { used: number; limit: number };
  apiCalls: { used: number; limit: number };
}

export function BillingManager({ isOpen, onClose, organizationId }: BillingManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');

  // Mock data
  const [currentPlan] = useState<SubscriptionPlan>({
    id: 'professional',
    name: 'Professional',
    description: 'Perfect for growing teams',
    price: 99,
    interval: 'monthly',
    features: ['Up to 50 sites', 'Up to 25 users', '500GB storage', '1TB bandwidth', 'Priority support'],
    limits: {
      sites: 50,
      users: 25,
      storage: 500,
      bandwidth: 1000,
      apiCalls: 100000
    }
  });

  const [plans] = useState<SubscriptionPlan[]>([
    {
      id: 'starter',
      name: 'Starter',
      description: 'Perfect for individuals and small projects',
      price: 29,
      interval: billingInterval,
      features: [
        'Up to 5 sites',
        'Up to 3 users',
        '50GB storage',
        '100GB bandwidth',
        'Basic support',
        'Email support'
      ],
      limits: {
        sites: 5,
        users: 3,
        storage: 50,
        bandwidth: 100,
        apiCalls: 10000
      }
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Perfect for growing teams',
      price: billingInterval === 'yearly' ? 79 : 99,
      interval: billingInterval,
      features: [
        'Up to 50 sites',
        'Up to 25 users',
        '500GB storage',
        '1TB bandwidth',
        'Priority support',
        'Phone support',
        'Advanced analytics',
        'Custom domains'
      ],
      limits: {
        sites: 50,
        users: 25,
        storage: 500,
        bandwidth: 1000,
        apiCalls: 100000
      },
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For large organizations with custom needs',
      price: billingInterval === 'yearly' ? 299 : 399,
      interval: billingInterval,
      features: [
        'Unlimited sites',
        'Unlimited users',
        'Unlimited storage',
        'Unlimited bandwidth',
        '24/7 dedicated support',
        'Custom integrations',
        'SSO & SAML',
        'Advanced security',
        'SLA guarantee',
        'Custom contracts'
      ],
      limits: {
        sites: -1, // unlimited
        users: -1,
        storage: -1,
        bandwidth: -1,
        apiCalls: -1
      },
      enterprise: true
    }
  ]);

  const [invoices] = useState<Invoice[]>([
    {
      id: '1',
      number: 'INV-2024-001',
      date: '2024-01-01',
      dueDate: '2024-01-31',
      amount: 99.00,
      status: 'paid',
      description: 'Professional Plan - January 2024'
    },
    {
      id: '2',
      number: 'INV-2023-012',
      date: '2023-12-01',
      dueDate: '2023-12-31',
      amount: 99.00,
      status: 'paid',
      description: 'Professional Plan - December 2023'
    },
    {
      id: '3',
      number: 'INV-2023-011',
      date: '2023-11-01',
      dueDate: '2023-11-30',
      amount: 99.00,
      status: 'paid',
      description: 'Professional Plan - November 2023'
    }
  ]);

  const [paymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      last4: '4242',
      brand: 'Visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: true
    },
    {
      id: '2',
      type: 'card',
      last4: '5555',
      brand: 'Mastercard',
      expiryMonth: 8,
      expiryYear: 2024,
      isDefault: false
    }
  ]);

  const [usageStats] = useState<UsageStats>({
    sites: { used: 12, limit: 50 },
    users: { used: 18, limit: 25 },
    storage: { used: 156.8, limit: 500 },
    bandwidth: { used: 234.5, limit: 1000 },
    apiCalls: { used: 45620, limit: 100000 }
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      paid: 'default',
      pending: 'secondary',
      overdue: 'destructive',
      draft: 'outline'
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const formatPrice = (price: number, interval: string) => {
    const yearlyDiscount = interval === 'yearly' ? 0.8 : 1; // 20% discount for yearly
    const finalPrice = price * yearlyDiscount;
    return `$${finalPrice.toFixed(0)}`;
  };

  const calculateUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0; // unlimited
    return Math.min((used / limit) * 100, 100);
  };

  const formatUsage = (used: number, limit: number, unit: string = '') => {
    if (limit === -1) return `${used.toLocaleString()}${unit} (Unlimited)`;
    return `${used.toLocaleString()}${unit} / ${limit.toLocaleString()}${unit}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Billing & Subscription
          </DialogTitle>
          <DialogDescription>
            Manage your subscription, billing, and usage
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="plans">Plans</TabsTrigger>
              <TabsTrigger value="usage">Usage</TabsTrigger>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
              <TabsTrigger value="payment">Payment</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-auto">
              <TabsContent value="overview" className="p-6 space-y-6">
                {/* Current Plan */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Current Plan</span>
                      <Badge variant="outline" className="bg-green-50 text-green-700">Active</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold">{currentPlan.name}</h3>
                        <p className="text-muted-foreground">{currentPlan.description}</p>
                        <p className="text-sm text-muted-foreground mt-2">Next billing: February 1, 2024</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold">${currentPlan.price}</p>
                        <p className="text-muted-foreground">per {currentPlan.interval}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button>Upgrade Plan</Button>
                      <Button variant="outline">Change Billing Cycle</Button>
                      <Button variant="outline">Cancel Subscription</Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Usage Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        Sites
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{formatUsage(usageStats.sites.used, usageStats.sites.limit)}</span>
                        </div>
                        <Progress value={calculateUsagePercentage(usageStats.sites.used, usageStats.sites.limit)} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Team Members
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{formatUsage(usageStats.users.used, usageStats.users.limit)}</span>
                        </div>
                        <Progress value={calculateUsagePercentage(usageStats.users.used, usageStats.users.limit)} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <HardDrive className="h-4 w-4" />
                        Storage
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{formatUsage(usageStats.storage.used, usageStats.storage.limit, 'GB')}</span>
                        </div>
                        <Progress value={calculateUsagePercentage(usageStats.storage.used, usageStats.storage.limit)} />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Invoices */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Recent Invoices</span>
                      <Button variant="outline" size="sm" onClick={() => setActiveTab('invoices')}>
                        View All
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {invoices.slice(0, 3).map((invoice) => (
                        <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Receipt className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{invoice.number}</p>
                              <p className="text-sm text-muted-foreground">{invoice.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="font-medium">${invoice.amount.toFixed(2)}</p>
                              <p className="text-sm text-muted-foreground">{new Date(invoice.date).toLocaleDateString()}</p>
                            </div>
                            {getStatusBadge(invoice.status)}
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="plans" className="p-6 space-y-6">
                {/* Billing Toggle */}
                <div className="flex items-center justify-center gap-4 mb-8">
                  <span className={billingInterval === 'monthly' ? 'font-medium' : 'text-muted-foreground'}>Monthly</span>
                  <Switch
                    checked={billingInterval === 'yearly'}
                    onCheckedChange={(checked) => setBillingInterval(checked ? 'yearly' : 'monthly')}
                  />
                  <span className={billingInterval === 'yearly' ? 'font-medium' : 'text-muted-foreground'}>
                    Yearly
                    <Badge variant="secondary" className="ml-2">Save 20%</Badge>
                  </span>
                </div>

                {/* Plans Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.map((plan) => (
                    <Card key={plan.id} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                        </div>
                      )}
                      {plan.enterprise && (
                        <div className="absolute -top-3 right-4">
                          <Crown className="h-6 w-6 text-yellow-500" />
                        </div>
                      )}
                      
                      <CardHeader className="text-center">
                        <CardTitle className="flex items-center justify-center gap-2">
                          {plan.enterprise ? <Building2 className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
                          {plan.name}
                        </CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                        <div className="py-4">
                          <span className="text-4xl font-bold">{formatPrice(plan.price, plan.interval)}</span>
                          <span className="text-muted-foreground">/{plan.interval}</span>
                          {billingInterval === 'yearly' && plan.price > 50 && (
                            <div className="text-sm text-green-600">Save ${(plan.price * 0.2 * 12).toFixed(0)}/year</div>
                          )}
                        </div>
                      </CardHeader>
                      
                      <CardContent>
                        <ul className="space-y-2 mb-6">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2 text-sm">
                              <Check className="h-4 w-4 text-green-500" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                        
                        <Button 
                          className="w-full" 
                          variant={plan.id === currentPlan.id ? 'outline' : 'default'}
                          disabled={plan.id === currentPlan.id}
                        >
                          {plan.id === currentPlan.id ? 'Current Plan' : 
                           plan.enterprise ? 'Contact Sales' : 'Upgrade'}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Enterprise Contact */}
                <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-100 rounded-lg">
                        <Building2 className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">Need a custom plan?</h3>
                        <p className="text-sm text-muted-foreground">
                          Contact our sales team for enterprise pricing and custom features.
                        </p>
                      </div>
                      <Button>Contact Sales</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="usage" className="p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Usage Stats */}
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Globe className="h-5 w-5" />
                          Sites Usage
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Sites Created</span>
                            <span>{formatUsage(usageStats.sites.used, usageStats.sites.limit)}</span>
                          </div>
                          <Progress value={calculateUsagePercentage(usageStats.sites.used, usageStats.sites.limit)} />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Team Members
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Active Members</span>
                            <span>{formatUsage(usageStats.users.used, usageStats.users.limit)}</span>
                          </div>
                          <Progress value={calculateUsagePercentage(usageStats.users.used, usageStats.users.limit)} />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <HardDrive className="h-5 w-5" />
                          Storage
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Storage Used</span>
                            <span>{formatUsage(usageStats.storage.used, usageStats.storage.limit, 'GB')}</span>
                          </div>
                          <Progress value={calculateUsagePercentage(usageStats.storage.used, usageStats.storage.limit)} />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Bandwidth & API */}
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Wifi className="h-5 w-5" />
                          Bandwidth (This Month)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Bandwidth Used</span>
                            <span>{formatUsage(usageStats.bandwidth.used, usageStats.bandwidth.limit, 'GB')}</span>
                          </div>
                          <Progress value={calculateUsagePercentage(usageStats.bandwidth.used, usageStats.bandwidth.limit)} />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Cpu className="h-5 w-5" />
                          API Calls (This Month)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>API Calls Made</span>
                            <span>{formatUsage(usageStats.apiCalls.used, usageStats.apiCalls.limit)}</span>
                          </div>
                          <Progress value={calculateUsagePercentage(usageStats.apiCalls.used, usageStats.apiCalls.limit)} />
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Usage Trends</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span>Last 7 days</span>
                            <span className="text-green-600 flex items-center gap-1">
                              <TrendingUp className="h-3 w-3" />
                              +12%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span>Last 30 days</span>
                            <span className="text-green-600 flex items-center gap-1">
                              <TrendingUp className="h-3 w-3" />
                              +8%
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Usage Alerts */}
                <Card className="border-yellow-200 bg-yellow-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-yellow-800">
                      <AlertTriangle className="h-5 w-5" />
                      Usage Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p className="text-yellow-700">
                        • You're at 72% of your team member limit. Consider upgrading to add more users.
                      </p>
                      <p className="text-yellow-700">
                        • Storage usage is at 31%. You have plenty of space remaining.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="invoices" className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">Billing History</h3>
                    <p className="text-sm text-muted-foreground">Download invoices and view payment history</p>
                  </div>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download All
                  </Button>
                </div>

                <Card>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Invoice</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {invoices.map((invoice) => (
                          <TableRow key={invoice.id}>
                            <TableCell className="font-medium">{invoice.number}</TableCell>
                            <TableCell>{invoice.description}</TableCell>
                            <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                            <TableCell>${invoice.amount.toFixed(2)}</TableCell>
                            <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm">
                                <Download className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="payment" className="p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Payment Methods */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Payment Methods</span>
                        <Button size="sm">Add Payment Method</Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {paymentMethods.map((method) => (
                        <div key={method.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <CreditCard className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">
                                {method.brand} •••• {method.last4}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Expires {method.expiryMonth}/{method.expiryYear}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {method.isDefault && <Badge variant="outline">Default</Badge>}
                            <Button variant="ghost" size="sm">Edit</Button>
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Billing Settings */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Billing Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <Label htmlFor="billing-email">Billing Email</Label>
                        <Input id="billing-email" value="billing@acme.com" className="mt-1" />
                      </div>

                      <div>
                        <Label>Billing Address</Label>
                        <div className="space-y-2 mt-1">
                          <Input placeholder="Street Address" />
                          <div className="grid grid-cols-2 gap-2">
                            <Input placeholder="City" />
                            <Input placeholder="ZIP Code" />
                          </div>
                          <Input placeholder="Country" />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Auto-renewal</Label>
                            <p className="text-sm text-muted-foreground">Automatically renew subscription</p>
                          </div>
                          <Switch defaultChecked />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Email Receipts</Label>
                            <p className="text-sm text-muted-foreground">Send receipts to billing email</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Billing Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Tax Information</CardTitle>
                    <CardDescription>Configure tax settings for your organization</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="tax-id">Tax ID / VAT Number</Label>
                        <Input id="tax-id" placeholder="Enter tax ID" />
                      </div>
                      <div>
                        <Label htmlFor="tax-country">Tax Country</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="us">United States</SelectItem>
                            <SelectItem value="ca">Canada</SelectItem>
                            <SelectItem value="uk">United Kingdom</SelectItem>
                            <SelectItem value="de">Germany</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}