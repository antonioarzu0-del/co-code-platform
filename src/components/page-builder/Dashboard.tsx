import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  TrendingUp, 
  Users, 
  Globe, 
  ShoppingCart, 
  Eye, 
  Clock, 
  DollarSign,
  Activity,
  BarChart3,
  Calendar,
  Download,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface DashboardProps {
  currentUser: any;
  currentOrganization: any;
}

interface AnalyticsData {
  totalSites: number;
  activeSites: number;
  totalUsers: number;
  monthlyVisitors: number;
  totalRevenue: number;
  monthlyRevenue: number;
  conversionRate: number;
  avgLoadTime: number;
  uptime: number;
  storageUsed: number;
  storageLimit: number;
  apiCalls: number;
  apiLimit: number;
}

interface RecentActivity {
  id: string;
  type: 'site_created' | 'user_invited' | 'page_published' | 'order_received' | 'subscription_started';
  description: string;
  timestamp: string;
  user: string;
  metadata?: any;
}

interface TopPerformingSite {
  id: string;
  name: string;
  domain: string;
  visitors: number;
  revenue: number;
  conversionRate: number;
  growth: number;
}

export function Dashboard({ currentUser, currentOrganization }: DashboardProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  
  // Mock analytics data
  const [analyticsData] = useState<AnalyticsData>({
    totalSites: 12,
    activeSites: 8,
    totalUsers: 24,
    monthlyVisitors: 45678,
    totalRevenue: 89456.78,
    monthlyRevenue: 12345.67,
    conversionRate: 3.24,
    avgLoadTime: 1.2,
    uptime: 99.9,
    storageUsed: 15.6,
    storageLimit: 100,
    apiCalls: 125680,
    apiLimit: 1000000
  });

  const [recentActivity] = useState<RecentActivity[]>([
    {
      id: '1',
      type: 'site_created',
      description: 'New site "Product Landing" created',
      timestamp: '2024-01-20T10:30:00Z',
      user: 'Sarah Johnson'
    },
    {
      id: '2',
      type: 'user_invited',
      description: 'New user invited: mike@company.com',
      timestamp: '2024-01-20T09:15:00Z',
      user: 'John Doe'
    },
    {
      id: '3',
      type: 'page_published',
      description: 'Page "Homepage" published to production',
      timestamp: '2024-01-20T08:45:00Z',
      user: 'Emily Chen'
    },
    {
      id: '4',
      type: 'order_received',
      description: 'New order #12345 - $299.99',
      timestamp: '2024-01-20T08:30:00Z',
      user: 'Customer'
    },
    {
      id: '5',
      type: 'subscription_started',
      description: 'New Pro subscription started',
      timestamp: '2024-01-20T07:20:00Z',
      user: 'David Wilson'
    }
  ]);

  const [topSites] = useState<TopPerformingSite[]>([
    {
      id: '1',
      name: 'Main Website',
      domain: 'example.com',
      visitors: 15430,
      revenue: 8950.45,
      conversionRate: 4.2,
      growth: 15.3
    },
    {
      id: '2',
      name: 'Product Landing',
      domain: 'product.example.com',
      visitors: 8920,
      revenue: 5680.32,
      conversionRate: 6.1,
      growth: 23.7
    },
    {
      id: '3',
      name: 'Blog',
      domain: 'blog.example.com',
      visitors: 12340,
      revenue: 2340.89,
      conversionRate: 1.9,
      growth: -5.2
    }
  ]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'site_created': return <Globe className="h-4 w-4 text-blue-500" />;
      case 'user_invited': return <Users className="h-4 w-4 text-green-500" />;
      case 'page_published': return <Activity className="h-4 w-4 text-purple-500" />;
      case 'order_received': return <ShoppingCart className="h-4 w-4 text-orange-500" />;
      case 'subscription_started': return <DollarSign className="h-4 w-4 text-green-600" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <ArrowUpRight className="h-4 w-4 text-green-500" />
    ) : (
      <ArrowDownRight className="h-4 w-4 text-red-500" />
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {currentUser?.name}! Here's what's happening with your sites.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Time Range Selector */}
      <Tabs value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
        <TabsList>
          <TabsTrigger value="7d">Last 7 days</TabsTrigger>
          <TabsTrigger value="30d">Last 30 days</TabsTrigger>
          <TabsTrigger value="90d">Last 90 days</TabsTrigger>
          <TabsTrigger value="1y">Last year</TabsTrigger>
        </TabsList>

        <TabsContent value={timeRange} className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sites</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.totalSites}</div>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Badge variant="outline" className="mr-2">
                    {analyticsData.activeSites} active
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Visitors</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(analyticsData.monthlyVisitors)}</div>
                <div className="flex items-center text-xs text-green-600">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +12.5% from last month
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(analyticsData.monthlyRevenue)}</div>
                <div className="flex items-center text-xs text-green-600">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +8.2% from last month
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analyticsData.conversionRate}%</div>
                <div className="flex items-center text-xs text-green-600">
                  <ArrowUpRight className="h-3 w-3 mr-1" />
                  +0.3% from last month
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Average Load Time</span>
                    <span>{analyticsData.avgLoadTime}s</span>
                  </div>
                  <Progress value={80} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Uptime</span>
                    <span>{analyticsData.uptime}%</span>
                  </div>
                  <Progress value={analyticsData.uptime} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Usage
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Storage Used</span>
                    <span>{analyticsData.storageUsed}GB / {analyticsData.storageLimit}GB</span>
                  </div>
                  <Progress value={(analyticsData.storageUsed / analyticsData.storageLimit) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>API Calls</span>
                    <span>{formatNumber(analyticsData.apiCalls)} / {formatNumber(analyticsData.apiLimit)}</span>
                  </div>
                  <Progress value={(analyticsData.apiCalls / analyticsData.apiLimit) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">{analyticsData.totalUsers}</div>
                <p className="text-sm text-muted-foreground">Active team members</p>
                <div className="mt-4">
                  <Badge variant="outline">
                    {currentOrganization?.plan || 'Pro Plan'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Performing Sites */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Sites</CardTitle>
              <CardDescription>Sites with the highest traffic and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topSites.map((site, index) => (
                  <div key={site.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{site.name}</p>
                        <p className="text-sm text-muted-foreground">{site.domain}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <p className="font-medium">{formatNumber(site.visitors)}</p>
                        <p className="text-muted-foreground">Visitors</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{formatCurrency(site.revenue)}</p>
                        <p className="text-muted-foreground">Revenue</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{site.conversionRate}%</p>
                        <p className="text-muted-foreground">Conversion</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {getGrowthIcon(site.growth)}
                        <span className={`font-medium ${site.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {Math.abs(site.growth)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest actions across all your sites</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4 p-3 border rounded-lg">
                    {getActivityIcon(activity.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>by {activity.user}</span>
                        <span>•</span>
                        <span>{new Date(activity.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}