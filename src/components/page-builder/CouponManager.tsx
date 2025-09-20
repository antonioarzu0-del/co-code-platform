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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { 
  Plus,
  Ticket,
  Percent,
  DollarSign,
  Calendar as CalendarIcon,
  Copy,
  Edit,
  Trash2,
  TrendingUp,
  Users,
  ShoppingCart,
  Gift
} from 'lucide-react';

interface CouponManagerProps {
  siteId: string;
}

interface Coupon {
  id: string;
  code: string;
  name: string;
  description?: string;
  type: 'percentage' | 'fixed' | 'free_shipping' | 'buy_x_get_y';
  value: number;
  minimumAmount?: number;
  maximumDiscount?: number;
  usageLimit?: number;
  usageCount: number;
  userLimit?: number;
  startDate: string;
  endDate?: string;
  status: 'active' | 'inactive' | 'expired' | 'scheduled';
  appliesTo: 'all' | 'specific_products' | 'specific_categories' | 'first_order' | 'subscription';
  productIds?: string[];
  categoryIds?: string[];
  customerSegment?: string;
  stackable: boolean;
  autoApply: boolean;
  metadata: Record<string, any>;
}

interface CouponUsage {
  id: string;
  couponId: string;
  customerEmail: string;
  orderValue: number;
  discountAmount: number;
  usedAt: string;
}

interface CouponStats {
  totalCoupons: number;
  activeCoupons: number;
  totalRedemptions: number;
  totalDiscountGiven: number;
}

export function CouponManager({ siteId }: CouponManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  // Mock data
  const [coupons, setCoupons] = useState<Coupon[]>([
    {
      id: '1',
      code: 'WELCOME20',
      name: 'Welcome Discount',
      description: '20% off for new customers',
      type: 'percentage',
      value: 20,
      minimumAmount: 50,
      maximumDiscount: 100,
      usageLimit: 100,
      usageCount: 23,
      userLimit: 1,
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      status: 'active',
      appliesTo: 'first_order',
      stackable: false,
      autoApply: false,
      metadata: {}
    },
    {
      id: '2',
      code: 'FREESHIP',
      name: 'Free Shipping',
      description: 'Free shipping on orders over $75',
      type: 'free_shipping',
      value: 0,
      minimumAmount: 75,
      usageLimit: 500,
      usageCount: 156,
      startDate: '2024-01-01',
      status: 'active',
      appliesTo: 'all',
      stackable: true,
      autoApply: true,
      metadata: {}
    },
    {
      id: '3',
      code: 'SAVE50',
      name: 'Fixed Discount',
      description: '$50 off premium products',
      type: 'fixed',
      value: 50,
      minimumAmount: 200,
      usageLimit: 50,
      usageCount: 12,
      startDate: '2024-01-01',
      endDate: '2024-06-30',
      status: 'active',
      appliesTo: 'specific_categories',
      categoryIds: ['premium'],
      stackable: false,
      autoApply: false,
      metadata: {}
    }
  ]);

  const [couponUsages] = useState<CouponUsage[]>([
    {
      id: '1',
      couponId: '1',
      customerEmail: 'john@example.com',
      orderValue: 120,
      discountAmount: 24,
      usedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      couponId: '2',
      customerEmail: 'jane@example.com',
      orderValue: 89.99,
      discountAmount: 12.99,
      usedAt: '2024-01-14T15:45:00Z'
    }
  ]);

  const [stats] = useState<CouponStats>({
    totalCoupons: 12,
    activeCoupons: 8,
    totalRedemptions: 1247,
    totalDiscountGiven: 8945.67
  });

  const [couponForm, setCouponForm] = useState<Partial<Coupon>>({
    code: '',
    name: '',
    description: '',
    type: 'percentage',
    value: 0,
    status: 'active',
    appliesTo: 'all',
    stackable: false,
    autoApply: false,
    metadata: {}
  });

  const handleCreateCoupon = () => {
    setCouponForm({
      code: '',
      name: '',
      description: '',
      type: 'percentage',
      value: 0,
      status: 'active',
      appliesTo: 'all',
      stackable: false,
      autoApply: false,
      metadata: {}
    });
    setSelectedCoupon(null);
    setStartDate(undefined);
    setEndDate(undefined);
    setIsDialogOpen(true);
  };

  const handleEditCoupon = (coupon: Coupon) => {
    setCouponForm(coupon);
    setSelectedCoupon(coupon);
    setStartDate(new Date(coupon.startDate));
    setEndDate(coupon.endDate ? new Date(coupon.endDate) : undefined);
    setIsDialogOpen(true);
  };

  const handleSaveCoupon = () => {
    const couponData = {
      ...couponForm,
      startDate: startDate?.toISOString() || new Date().toISOString(),
      endDate: endDate?.toISOString(),
      usageCount: selectedCoupon?.usageCount || 0
    };

    if (selectedCoupon) {
      // Update existing coupon
      setCoupons(coupons.map(c => c.id === selectedCoupon.id ? { ...couponData as Coupon } : c));
    } else {
      // Create new coupon
      const newCoupon: Coupon = {
        ...couponData as Coupon,
        id: Date.now().toString()
      };
      setCoupons([...coupons, newCoupon]);
    }
    setIsDialogOpen(false);
  };

  const handleDeleteCoupon = (couponId: string) => {
    setCoupons(coupons.filter(c => c.id !== couponId));
  };

  const handleCopyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    // You would show a toast notification here
    console.log('Coupon code copied:', code);
  };

  const generateCouponCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCouponForm({ ...couponForm, code: result });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: 'default',
      inactive: 'secondary',
      expired: 'destructive',
      scheduled: 'outline'
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      percentage: Percent,
      fixed: DollarSign,
      free_shipping: Gift,
      buy_x_get_y: ShoppingCart
    };
    const Icon = icons[type] || Ticket;
    return <Icon className="h-4 w-4" />;
  };

  const renderCouponForm = () => (
    <div className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="conditions">Conditions</TabsTrigger>
          <TabsTrigger value="usage">Usage Limits</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="coupon-code">Coupon Code</Label>
              <div className="flex gap-2">
                <Input
                  id="coupon-code"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  placeholder="Enter coupon code"
                />
                <Button variant="outline" onClick={generateCouponCode}>
                  Generate
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="coupon-name">Coupon Name</Label>
              <Input
                id="coupon-name"
                value={couponForm.name}
                onChange={(e) => setCouponForm({ ...couponForm, name: e.target.value })}
                placeholder="Enter coupon name"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="coupon-description">Description</Label>
            <Textarea
              id="coupon-description"
              value={couponForm.description}
              onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              placeholder="Enter coupon description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="coupon-type">Discount Type</Label>
              <Select
                value={couponForm.type}
                onValueChange={(value: 'percentage' | 'fixed' | 'free_shipping' | 'buy_x_get_y') => 
                  setCouponForm({ ...couponForm, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage</SelectItem>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                  <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  <SelectItem value="buy_x_get_y">Buy X Get Y</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="coupon-value">
                {couponForm.type === 'percentage' ? 'Percentage (%)' : 
                 couponForm.type === 'fixed' ? 'Amount ($)' : 
                 couponForm.type === 'free_shipping' ? 'Shipping Value ($)' : 'Quantity'}
              </Label>
              <Input
                id="coupon-value"
                type="number"
                value={couponForm.value}
                onChange={(e) => setCouponForm({ ...couponForm, value: parseFloat(e.target.value) })}
                placeholder="0"
                step={couponForm.type === 'percentage' ? '1' : '0.01'}
                max={couponForm.type === 'percentage' ? '100' : undefined}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? startDate.toLocaleDateString() : "Select start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label>End Date (Optional)</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? endDate.toLocaleDateString() : "Select end date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="conditions" className="space-y-4">
          <div>
            <Label htmlFor="applies-to">Applies To</Label>
            <Select
              value={couponForm.appliesTo}
              onValueChange={(value: 'all' | 'specific_products' | 'specific_categories' | 'first_order' | 'subscription') => 
                setCouponForm({ ...couponForm, appliesTo: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select what this applies to" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="specific_products">Specific Products</SelectItem>
                <SelectItem value="specific_categories">Specific Categories</SelectItem>
                <SelectItem value="first_order">First Order Only</SelectItem>
                <SelectItem value="subscription">Subscription Products</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minimum-amount">Minimum Order Amount</Label>
              <Input
                id="minimum-amount"
                type="number"
                value={couponForm.minimumAmount || ''}
                onChange={(e) => setCouponForm({ ...couponForm, minimumAmount: parseFloat(e.target.value) || undefined })}
                placeholder="0.00"
                step="0.01"
              />
            </div>
            <div>
              <Label htmlFor="maximum-discount">Maximum Discount</Label>
              <Input
                id="maximum-discount"
                type="number"
                value={couponForm.maximumDiscount || ''}
                onChange={(e) => setCouponForm({ ...couponForm, maximumDiscount: parseFloat(e.target.value) || undefined })}
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="customer-segment">Customer Segment (Optional)</Label>
            <Select
              value={couponForm.customerSegment || ''}
              onValueChange={(value) => setCouponForm({ ...couponForm, customerSegment: value || undefined })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select customer segment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Customers</SelectItem>
                <SelectItem value="new">New Customers</SelectItem>
                <SelectItem value="returning">Returning Customers</SelectItem>
                <SelectItem value="vip">VIP Customers</SelectItem>
                <SelectItem value="bulk">Bulk Buyers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Stackable with Other Coupons</Label>
                <p className="text-sm text-muted-foreground">Allow this coupon to be combined with others</p>
              </div>
              <Switch
                checked={couponForm.stackable}
                onCheckedChange={(checked) => setCouponForm({ ...couponForm, stackable: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-Apply</Label>
                <p className="text-sm text-muted-foreground">Automatically apply when conditions are met</p>
              </div>
              <Switch
                checked={couponForm.autoApply}
                onCheckedChange={(checked) => setCouponForm({ ...couponForm, autoApply: checked })}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="usage-limit">Total Usage Limit</Label>
              <Input
                id="usage-limit"
                type="number"
                value={couponForm.usageLimit || ''}
                onChange={(e) => setCouponForm({ ...couponForm, usageLimit: parseInt(e.target.value) || undefined })}
                placeholder="Unlimited"
              />
            </div>
            <div>
              <Label htmlFor="user-limit">Usage Limit Per Customer</Label>
              <Input
                id="user-limit"
                type="number"
                value={couponForm.userLimit || ''}
                onChange={(e) => setCouponForm({ ...couponForm, userLimit: parseInt(e.target.value) || undefined })}
                placeholder="Unlimited"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="coupon-status">Status</Label>
            <Select
              value={couponForm.status}
              onValueChange={(value: 'active' | 'inactive' | 'expired' | 'scheduled') => 
                setCouponForm({ ...couponForm, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Coupon Management</h2>
          <p className="text-muted-foreground">Create and manage discount coupons, vouchers, and promotional codes</p>
        </div>
        <Button onClick={handleCreateCoupon}>
          <Plus className="h-4 w-4 mr-2" />
          Create Coupon
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="coupons">Coupons</TabsTrigger>
          <TabsTrigger value="usage">Usage History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Coupons</CardTitle>
                <Ticket className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCoupons}</div>
                <p className="text-xs text-muted-foreground">+2 from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Coupons</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeCoupons}</div>
                <p className="text-xs text-muted-foreground">{((stats.activeCoupons / stats.totalCoupons) * 100).toFixed(1)}% of total</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Redemptions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalRedemptions.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+15% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Discount Given</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalDiscountGiven.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">+8% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Top Performing Coupons */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Coupons</CardTitle>
              <CardDescription>Most used coupon codes this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {coupons
                  .sort((a, b) => b.usageCount - a.usageCount)
                  .slice(0, 3)
                  .map(coupon => (
                    <div key={coupon.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-full">
                          {getTypeIcon(coupon.type)}
                        </div>
                        <div>
                          <p className="font-medium">{coupon.code}</p>
                          <p className="text-sm text-muted-foreground">{coupon.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{coupon.usageCount} uses</p>
                        <p className="text-sm text-muted-foreground">
                          {coupon.type === 'percentage' ? `${coupon.value}% off` : 
                           coupon.type === 'fixed' ? `$${coupon.value} off` : 
                           'Free shipping'}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="coupons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Coupon Codes</CardTitle>
              <CardDescription>Manage your discount codes and vouchers</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Usage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {coupons.map((coupon) => (
                    <TableRow key={coupon.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="bg-muted px-2 py-1 rounded text-sm font-mono">{coupon.code}</code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyCouponCode(coupon.code)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{coupon.name}</p>
                          {coupon.description && (
                            <p className="text-sm text-muted-foreground">{coupon.description}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(coupon.type)}
                          <Badge variant="outline" className="capitalize">
                            {coupon.type.replace('_', ' ')}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        {coupon.type === 'percentage' ? `${coupon.value}%` : 
                         coupon.type === 'fixed' ? `$${coupon.value}` : 
                         coupon.type === 'free_shipping' ? 'Free' : 
                         coupon.value.toString()}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <span className="font-medium">{coupon.usageCount}</span>
                          {coupon.usageLimit && (
                            <span className="text-muted-foreground"> / {coupon.usageLimit}</span>
                          )}
                        </div>
                        {coupon.usageLimit && (
                          <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                            <div 
                              className="bg-primary h-1 rounded-full" 
                              style={{ width: `${Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)}%` }}
                            />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(coupon.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditCoupon(coupon)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCoupon(coupon.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Coupon Usage History</CardTitle>
              <CardDescription>Track how customers are using your coupons</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Coupon</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Order Value</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Used At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {couponUsages.map((usage) => {
                    const coupon = coupons.find(c => c.id === usage.couponId);
                    return (
                      <TableRow key={usage.id}>
                        <TableCell>
                          <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                            {coupon?.code}
                          </code>
                        </TableCell>
                        <TableCell>{usage.customerEmail}</TableCell>
                        <TableCell>${usage.orderValue.toFixed(2)}</TableCell>
                        <TableCell className="text-green-600 font-medium">
                          -${usage.discountAmount.toFixed(2)}
                        </TableCell>
                        <TableCell>{new Date(usage.usedAt).toLocaleDateString()}</TableCell>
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
                <CardTitle>Coupon Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {coupons.map(coupon => {
                    const totalUsages = couponUsages.filter(u => u.couponId === coupon.id).length;
                    const totalDiscount = couponUsages
                      .filter(u => u.couponId === coupon.id)
                      .reduce((sum, u) => sum + u.discountAmount, 0);
                    
                    return (
                      <div key={coupon.id} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">{coupon.code}</span>
                          <span className="text-sm text-muted-foreground">${totalDiscount.toFixed(2)}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min((totalUsages / Math.max(...coupons.map(c => c.usageCount))) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Coupon Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['percentage', 'fixed', 'free_shipping', 'buy_x_get_y'].map(type => {
                    const count = coupons.filter(c => c.type === type).length;
                    const percentage = (count / coupons.length) * 100;
                    
                    return (
                      <div key={type} className="space-y-2">
                        <div className="flex justify-between">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(type)}
                            <span className="text-sm font-medium capitalize">{type.replace('_', ' ')}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          />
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

      {/* Coupon Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedCoupon ? 'Edit Coupon' : 'Create New Coupon'}
            </DialogTitle>
            <DialogDescription>
              {selectedCoupon ? 'Update coupon details and settings' : 'Create a new discount coupon or voucher'}
            </DialogDescription>
          </DialogHeader>
          
          {renderCouponForm()}
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCoupon}>
              {selectedCoupon ? 'Update Coupon' : 'Create Coupon'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}