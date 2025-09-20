import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { 
  ShoppingCart, 
  Package, 
  CreditCard, 
  Repeat, 
  Ticket, 
  Star, 
  MessageSquare,
  TrendingUp,
  DollarSign,
  Users,
  Download
} from 'lucide-react';
import { ProductManager } from './ProductManager';
import { CheckoutBuilder } from './CheckoutBuilder';
import { SubscriptionManager } from './SubscriptionManager';
import { CouponManager } from './CouponManager';
import { ReviewManager } from './ReviewManager';

interface EcommerceManagerProps {
  isOpen: boolean;
  onClose: () => void;
  siteId: string;
}

interface EcommerceStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  activeSubscriptions: number;
  pendingReviews: number;
  activeCoupons: number;
}

export function EcommerceManager({ isOpen, onClose, siteId }: EcommerceManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock ecommerce stats
  const [stats] = useState<EcommerceStats>({
    totalProducts: 24,
    totalOrders: 156,
    totalRevenue: 12450.00,
    activeSubscriptions: 42,
    pendingReviews: 8,
    activeCoupons: 5
  });

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'Create a new product with variants',
      icon: Package,
      action: () => setActiveTab('products'),
      color: 'bg-blue-500'
    },
    {
      title: 'Setup Checkout',
      description: 'Configure one-page checkout flow',
      icon: CreditCard,
      action: () => setActiveTab('checkout'),
      color: 'bg-green-500'
    },
    {
      title: 'Create Subscription',
      description: 'Add new subscription plan',
      icon: Repeat,
      action: () => setActiveTab('subscriptions'),
      color: 'bg-purple-500'
    },
    {
      title: 'Generate Coupon',
      description: 'Create discount codes and vouchers',
      icon: Ticket,
      action: () => setActiveTab('coupons'),
      color: 'bg-orange-500'
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Ecommerce Management
          </DialogTitle>
          <DialogDescription>
            Manage products, checkout, subscriptions, and customer experience
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="checkout">Checkout</TabsTrigger>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
              <TabsTrigger value="coupons">Coupons</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-auto">
              <TabsContent value="overview" className="p-6 space-y-6">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">
                        +20.1% from last month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">+{stats.activeSubscriptions}</div>
                      <p className="text-xs text-muted-foreground">
                        +180.1% from last month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Orders</CardTitle>
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">+{stats.totalOrders}</div>
                      <p className="text-xs text-muted-foreground">
                        +19% from last month
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Actions */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quickActions.map((action, index) => (
                      <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow" onClick={action.action}>
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${action.color} text-white`}>
                              <action.icon className="h-5 w-5" />
                            </div>
                            <div>
                              <CardTitle className="text-base">{action.title}</CardTitle>
                              <CardDescription>{action.description}</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <Card>
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 text-green-600 rounded-full">
                            <Package className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">New product added: "Premium Course Bundle"</p>
                            <p className="text-xs text-muted-foreground">2 minutes ago</p>
                          </div>
                          <Badge variant="outline">Product</Badge>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                            <CreditCard className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">Order #1234 completed - $89.99</p>
                            <p className="text-xs text-muted-foreground">15 minutes ago</p>
                          </div>
                          <Badge variant="outline">Order</Badge>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 text-purple-600 rounded-full">
                            <Repeat className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">New subscription: Monthly Pro Plan</p>
                            <p className="text-xs text-muted-foreground">1 hour ago</p>
                          </div>
                          <Badge variant="outline">Subscription</Badge>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 text-orange-600 rounded-full">
                            <Star className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">New 5-star review for "Web Design Course"</p>
                            <p className="text-xs text-muted-foreground">3 hours ago</p>
                          </div>
                          <Badge variant="outline">Review</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="products" className="flex-1">
                <ProductManager siteId={siteId} />
              </TabsContent>

              <TabsContent value="checkout" className="flex-1">
                <CheckoutBuilder siteId={siteId} />
              </TabsContent>

              <TabsContent value="subscriptions" className="flex-1">
                <SubscriptionManager siteId={siteId} />
              </TabsContent>

              <TabsContent value="coupons" className="flex-1">
                <CouponManager siteId={siteId} />
              </TabsContent>

              <TabsContent value="reviews" className="flex-1">
                <ReviewManager siteId={siteId} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}