import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { 
  Plus,
  Repeat,
  CreditCard,
  Users,
  TrendingUp,
  Calendar,
  DollarSign,
  Edit,
  Trash2,
  Pause,
  Play,
  RefreshCw
} from 'lucide-react';

interface SubscriptionManagerProps {
  siteId: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'daily' | 'weekly' | 'monthly' | 'yearly';
  intervalCount: number;
  trialDays?: number;
  features: string[];
  status: 'active' | 'inactive' | 'archived';
  setupFee?: number;
  cancellationPolicy: 'immediate' | 'end-of-period' | 'custom';
  maxSubscribers?: number;
  category: string;
  metadata: Record<string, any>;
}

interface Subscription {
  id: string;
  planId: string;
  customerEmail: string;
  customerName: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  nextBillingDate: string;
  totalRevenue: number;
  createdAt: string;
}

interface SubscriptionStats {
  totalSubscribers: number;
  monthlyRecurringRevenue: number;
  churnRate: number;
  lifetimeValue: number;
}

export function SubscriptionManager({ siteId }: SubscriptionManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  // Mock data
  const [plans, setPlans] = useState<SubscriptionPlan[]>([
    {
      id: '1',
      name: 'Basic Plan',
      description: 'Perfect for individuals getting started',
      price: 9.99,
      currency: 'USD',
      interval: 'monthly',
      intervalCount: 1,
      trialDays: 7,
      features: ['Up to 5 projects', 'Basic support', '10GB storage'],
      status: 'active',
      cancellationPolicy: 'end-of-period',
      category: 'Individual',
      metadata: {}
    },
    {
      id: '2',
      name: 'Pro Plan',
      description: 'For growing businesses and teams',
      price: 29.99,
      currency: 'USD',
      interval: 'monthly',
      intervalCount: 1,
      trialDays: 14,
      features: ['Unlimited projects', 'Priority support', '100GB storage', 'Team collaboration'],
      status: 'active',
      setupFee: 49.99,
      cancellationPolicy: 'end-of-period',
      category: 'Business',
      metadata: {}
    },
    {
      id: '3',
      name: 'Enterprise Plan',
      description: 'For large organizations with custom needs',
      price: 99.99,
      currency: 'USD',
      interval: 'monthly',
      intervalCount: 1,
      features: ['Everything in Pro', 'Custom integrations', 'Dedicated support', 'Unlimited storage'],
      status: 'active',
      cancellationPolicy: 'custom',
      maxSubscribers: 1000,
      category: 'Enterprise',
      metadata: {}
    }
  ]);

  const [subscriptions] = useState<Subscription[]>([
    {
      id: '1',
      planId: '1',
      customerEmail: 'john@example.com',
      customerName: 'John Doe',
      status: 'active',
      currentPeriodStart: '2024-01-01',
      currentPeriodEnd: '2024-02-01',
      nextBillingDate: '2024-02-01',
      totalRevenue: 59.94,
      createdAt: '2023-07-01'
    },
    {
      id: '2',
      planId: '2',
      customerEmail: 'jane@company.com',
      customerName: 'Jane Smith',
      status: 'active',
      currentPeriodStart: '2024-01-15',
      currentPeriodEnd: '2024-02-15',
      nextBillingDate: '2024-02-15',
      totalRevenue: 179.94,
      createdAt: '2023-08-15'
    },
    {
      id: '3',
      planId: '1',
      customerEmail: 'bob@example.com',
      customerName: 'Bob Johnson',
      status: 'trialing',
      currentPeriodStart: '2024-01-20',
      currentPeriodEnd: '2024-01-27',
      nextBillingDate: '2024-01-27',
      totalRevenue: 0,
      createdAt: '2024-01-20'
    }
  ]);

  const [stats] = useState<SubscriptionStats>({
    totalSubscribers: 42,
    monthlyRecurringRevenue: 1847.58,
    churnRate: 2.5,
    lifetimeValue: 342.50
  });

  const [planForm, setPlanForm] = useState<Partial<SubscriptionPlan>>({
    name: '',
    description: '',
    price: 0,
    currency: 'USD',
    interval: 'monthly',
    intervalCount: 1,
    features: [],
    status: 'active',
    cancellationPolicy: 'end-of-period',
    category: 'Individual',
    metadata: {}
  });

  const handleCreatePlan = () => {
    setPlanForm({
      name: '',
      description: '',
      price: 0,
      currency: 'USD',
      interval: 'monthly',
      intervalCount: 1,
      features: [],
      status: 'active',
      cancellationPolicy: 'end-of-period',
      category: 'Individual',
      metadata: {}
    });
    setSelectedPlan(null);
    setIsDialogOpen(true);
  };

  const handleEditPlan = (plan: SubscriptionPlan) => {
    setPlanForm(plan);
    setSelectedPlan(plan);
    setIsDialogOpen(true);
  };

  const handleSavePlan = () => {
    if (selectedPlan) {
      // Update existing plan
      setPlans(plans.map(p => p.id === selectedPlan.id ? { ...planForm as SubscriptionPlan } : p));
    } else {
      // Create new plan
      const newPlan: SubscriptionPlan = {
        ...planForm as SubscriptionPlan,
        id: Date.now().toString()
      };
      setPlans([...plans, newPlan]);
    }
    setIsDialogOpen(false);
  };

  const handleDeletePlan = (planId: string) => {
    setPlans(plans.filter(p => p.id !== planId));
  };

  const handleAddFeature = () => {
    setPlanForm({
      ...planForm,
      features: [...(planForm.features || []), '']
    });
  };

  const handleUpdateFeature = (index: number, value: string) => {
    const newFeatures = [...(planForm.features || [])];
    newFeatures[index] = value;
    setPlanForm({
      ...planForm,
      features: newFeatures
    });
  };

  const handleRemoveFeature = (index: number) => {
    const newFeatures = [...(planForm.features || [])];
    newFeatures.splice(index, 1);
    setPlanForm({
      ...planForm,
      features: newFeatures
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: 'default',
      inactive: 'secondary',
      archived: 'outline',
      cancelled: 'destructive',
      past_due: 'destructive',
      trialing: 'secondary'
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const renderPlanForm = () => (
    <div className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div>
            <Label htmlFor="plan-name">Plan Name</Label>
            <Input
              id="plan-name"
              value={planForm.name}
              onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
              placeholder="Enter plan name"
            />
          </div>

          <div>
            <Label htmlFor="plan-description">Description</Label>
            <Textarea
              id="plan-description"
              value={planForm.description}
              onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
              placeholder="Enter plan description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="plan-category">Category</Label>
              <Select
                value={planForm.category}
                onValueChange={(value) => setPlanForm({ ...planForm, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Individual">Individual</SelectItem>
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                  <SelectItem value="Custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="plan-status">Status</Label>
              <Select
                value={planForm.status}
                onValueChange={(value: 'active' | 'inactive' | 'archived') => 
                  setPlanForm({ ...planForm, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="plan-price">Price</Label>
              <Input
                id="plan-price"
                type="number"
                value={planForm.price}
                onChange={(e) => setPlanForm({ ...planForm, price: parseFloat(e.target.value) })}
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div>
              <Label htmlFor="plan-currency">Currency</Label>
              <Select
                value={planForm.currency}
                onValueChange={(value) => setPlanForm({ ...planForm, currency: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="CAD">CAD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="plan-setup-fee">Setup Fee (Optional)</Label>
              <Input
                id="plan-setup-fee"
                type="number"
                value={planForm.setupFee || ''}
                onChange={(e) => setPlanForm({ ...planForm, setupFee: parseFloat(e.target.value) || undefined })}
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="plan-interval">Billing Interval</Label>
              <Select
                value={planForm.interval}
                onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') => 
                  setPlanForm({ ...planForm, interval: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select interval" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="plan-trial">Trial Days (Optional)</Label>
              <Input
                id="plan-trial"
                type="number"
                value={planForm.trialDays || ''}
                onChange={(e) => setPlanForm({ ...planForm, trialDays: parseInt(e.target.value) || undefined })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="plan-cancellation">Cancellation Policy</Label>
              <Select
                value={planForm.cancellationPolicy}
                onValueChange={(value: 'immediate' | 'end-of-period' | 'custom') => 
                  setPlanForm({ ...planForm, cancellationPolicy: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select policy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="end-of-period">End of Period</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="plan-max-subscribers">Max Subscribers (Optional)</Label>
              <Input
                id="plan-max-subscribers"
                type="number"
                value={planForm.maxSubscribers || ''}
                onChange={(e) => setPlanForm({ ...planForm, maxSubscribers: parseInt(e.target.value) || undefined })}
                placeholder="Unlimited"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Plan Features</h3>
            <Button onClick={handleAddFeature} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Feature
            </Button>
          </div>
          
          {planForm.features?.length ? (
            <div className="space-y-2">
              {planForm.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={feature}
                    onChange={(e) => handleUpdateFeature(index, e.target.value)}
                    placeholder="Enter feature description"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveFeature(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No features yet. Add your first feature to get started.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Subscription Management</h2>
          <p className="text-muted-foreground">Manage subscription plans, billing, and customer subscriptions</p>
        </div>
        <Button onClick={handleCreatePlan}>
          <Plus className="h-4 w-4 mr-2" />
          Create Plan
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="plans">Plans</TabsTrigger>
          <TabsTrigger value="subscribers">Subscribers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalSubscribers}</div>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.monthlyRecurringRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+18% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.churnRate}%</div>
                <p className="text-xs text-muted-foreground">-2% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Lifetime Value</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.lifetimeValue}</div>
                <p className="text-xs text-muted-foreground">+5% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Subscription Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 text-green-600 rounded-full">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">New subscription: Pro Plan</p>
                    <p className="text-xs text-muted-foreground">jane@company.com • 2 hours ago</p>
                  </div>
                  <Badge variant="outline">+$29.99/mo</Badge>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                    <RefreshCw className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Subscription renewed: Basic Plan</p>
                    <p className="text-xs text-muted-foreground">john@example.com • 5 hours ago</p>
                  </div>
                  <Badge variant="outline">$9.99</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subscription Plans</CardTitle>
              <CardDescription>Manage your subscription offerings</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plan</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Interval</TableHead>
                    <TableHead>Subscribers</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plans.map((plan) => {
                    const subscriberCount = subscriptions.filter(s => s.planId === plan.id && s.status === 'active').length;
                    return (
                      <TableRow key={plan.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{plan.name}</p>
                            <p className="text-sm text-muted-foreground">{plan.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <span className="font-medium">${plan.price}</span>
                            <span className="text-sm text-muted-foreground">/{plan.interval}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {plan.intervalCount > 1 ? `${plan.intervalCount} ` : ''}{plan.interval}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>{subscriberCount}</span>
                            {plan.maxSubscribers && (
                              <span className="text-sm text-muted-foreground">/ {plan.maxSubscribers}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(plan.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditPlan(plan)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeletePlan(plan.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscribers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Subscribers</CardTitle>
              <CardDescription>Manage customer subscriptions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Next Billing</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscriptions.map((subscription) => {
                    const plan = plans.find(p => p.id === subscription.planId);
                    return (
                      <TableRow key={subscription.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{subscription.customerName}</p>
                            <p className="text-sm text-muted-foreground">{subscription.customerEmail}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{plan?.name}</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(subscription.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{new Date(subscription.nextBillingDate).toLocaleDateString()}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">${subscription.totalRevenue}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Pause className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {plans.map(plan => {
                    const revenue = subscriptions
                      .filter(s => s.planId === plan.id && s.status === 'active')
                      .reduce((sum, s) => sum + plan.price, 0);
                    const percentage = (revenue / stats.monthlyRecurringRevenue) * 100;
                    
                    return (
                      <div key={plan.id} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">{plan.name}</span>
                          <span className="text-sm text-muted-foreground">${revenue.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subscription Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['active', 'trialing', 'past_due', 'cancelled'].map(status => {
                    const count = subscriptions.filter(s => s.status === status).length;
                    const percentage = (count / subscriptions.length) * 100;
                    
                    return (
                      <div key={status} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium capitalize">{status}</span>
                          <span className="text-sm text-muted-foreground">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Plan Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedPlan ? 'Edit Subscription Plan' : 'Create New Subscription Plan'}
            </DialogTitle>
            <DialogDescription>
              {selectedPlan ? 'Update plan details and pricing' : 'Define your subscription offering'}
            </DialogDescription>
          </DialogHeader>
          
          {renderPlanForm()}
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePlan}>
              {selectedPlan ? 'Update Plan' : 'Create Plan'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}