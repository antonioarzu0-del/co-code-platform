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
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Key, 
  Copy, 
  Eye, 
  EyeOff, 
  Plus, 
  Trash2, 
  RefreshCw,
  Calendar,
  Activity,
  TrendingUp,
  Globe,
  Code,
  Webhook,
  Shield,
  AlertTriangle,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface APIManagerProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
}

interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  lastUsed?: string;
  createdAt: string;
  expiresAt?: string;
  status: 'active' | 'inactive' | 'expired';
  usage: {
    totalCalls: number;
    monthlyLimit: number;
    rateLimitPerMinute: number;
  };
}

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  events: string[];
  secret: string;
  status: 'active' | 'inactive' | 'failed';
  lastDelivery?: string;
  createdAt: string;
}

interface APIUsage {
  totalCalls: number;
  monthlyLimit: number;
  successRate: number;
  avgResponseTime: number;
  topEndpoints: Array<{
    endpoint: string;
    calls: number;
    percentage: number;
  }>;
}

export function APIManager({ isOpen, onClose, organizationId }: APIManagerProps) {
  const [activeTab, setActiveTab] = useState('keys');
  const [showCreateKeyDialog, setShowCreateKeyDialog] = useState(false);
  const [showCreateWebhookDialog, setShowCreateWebhookDialog] = useState(false);
  const [showApiKey, setShowApiKey] = useState<string | null>(null);

  // Mock data
  const [apiKeys, setApiKeys] = useState<APIKey[]>([
    {
      id: '1',
      name: 'Production API',
      key: 'sk_live_1234567890abcdef',
      permissions: ['sites.read', 'sites.write', 'users.read'],
      lastUsed: '2024-01-20T14:30:00Z',
      createdAt: '2023-06-15T10:00:00Z',
      status: 'active',
      usage: {
        totalCalls: 12500,
        monthlyLimit: 100000,
        rateLimitPerMinute: 1000
      }
    },
    {
      id: '2',
      name: 'Development API',
      key: 'sk_test_abcdef1234567890',
      permissions: ['sites.read', 'analytics.read'],
      lastUsed: '2024-01-19T09:15:00Z',
      createdAt: '2024-01-01T12:00:00Z',
      status: 'active',
      usage: {
        totalCalls: 3240,
        monthlyLimit: 10000,
        rateLimitPerMinute: 100
      }
    }
  ]);

  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([
    {
      id: '1',
      name: 'Site Published',
      url: 'https://api.example.com/webhooks/site-published',
      events: ['site.published', 'site.updated'],
      secret: 'whsec_1234567890abcdef',
      status: 'active',
      lastDelivery: '2024-01-20T14:30:00Z',
      createdAt: '2023-06-15T10:00:00Z'
    },
    {
      id: '2',
      name: 'User Events',
      url: 'https://api.example.com/webhooks/user-events',
      events: ['user.created', 'user.updated', 'user.deleted'],
      secret: 'whsec_abcdef1234567890',
      status: 'active',
      lastDelivery: '2024-01-20T12:15:00Z',
      createdAt: '2024-01-10T15:30:00Z'
    }
  ]);

  const [apiUsage] = useState<APIUsage>({
    totalCalls: 45230,
    monthlyLimit: 100000,
    successRate: 99.2,
    avgResponseTime: 145,
    topEndpoints: [
      { endpoint: '/api/sites', calls: 12500, percentage: 27.6 },
      { endpoint: '/api/users', calls: 8900, percentage: 19.7 },
      { endpoint: '/api/analytics', calls: 7650, percentage: 16.9 },
      { endpoint: '/api/media', calls: 5680, percentage: 12.6 },
      { endpoint: '/api/webhooks', calls: 4200, percentage: 9.3 }
    ]
  });

  const [newApiKey, setNewApiKey] = useState({
    name: '',
    permissions: [] as string[],
    expiresAt: '',
    rateLimit: 1000
  });

  const [newWebhook, setNewWebhook] = useState({
    name: '',
    url: '',
    events: [] as string[],
    description: ''
  });

  const availablePermissions = [
    { id: 'sites.read', name: 'Read Sites', description: 'View site information and settings' },
    { id: 'sites.write', name: 'Write Sites', description: 'Create, update, and delete sites' },
    { id: 'users.read', name: 'Read Users', description: 'View user information' },
    { id: 'users.write', name: 'Write Users', description: 'Create, update, and delete users' },
    { id: 'analytics.read', name: 'Read Analytics', description: 'Access analytics data' },
    { id: 'media.read', name: 'Read Media', description: 'View media files' },
    { id: 'media.write', name: 'Write Media', description: 'Upload and manage media files' },
    { id: 'webhooks.read', name: 'Read Webhooks', description: 'View webhook configurations' },
    { id: 'webhooks.write', name: 'Write Webhooks', description: 'Create and manage webhooks' }
  ];

  const availableEvents = [
    'site.created',
    'site.updated',
    'site.published',
    'site.deleted',
    'user.created',
    'user.updated',
    'user.deleted',
    'page.created',
    'page.updated',
    'page.published',
    'page.deleted',
    'media.uploaded',
    'media.deleted'
  ];

  const handleCreateApiKey = () => {
    const newKey: APIKey = {
      id: Date.now().toString(),
      name: newApiKey.name,
      key: `sk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      permissions: newApiKey.permissions,
      createdAt: new Date().toISOString(),
      expiresAt: newApiKey.expiresAt || undefined,
      status: 'active',
      usage: {
        totalCalls: 0,
        monthlyLimit: 100000,
        rateLimitPerMinute: newApiKey.rateLimit
      }
    };
    
    setApiKeys([...apiKeys, newKey]);
    setNewApiKey({ name: '', permissions: [], expiresAt: '', rateLimit: 1000 });
    setShowCreateKeyDialog(false);
  };

  const handleCreateWebhook = () => {
    const newWebhookEndpoint: WebhookEndpoint = {
      id: Date.now().toString(),
      name: newWebhook.name,
      url: newWebhook.url,
      events: newWebhook.events,
      secret: `whsec_${Math.random().toString(36).substr(2, 20)}`,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    
    setWebhooks([...webhooks, newWebhookEndpoint]);
    setNewWebhook({ name: '', url: '', events: [], description: '' });
    setShowCreateWebhookDialog(false);
  };

  const handleRevokeApiKey = (keyId: string) => {
    setApiKeys(apiKeys.map(key => 
      key.id === keyId ? { ...key, status: 'inactive' as const } : key
    ));
  };

  const handleDeleteWebhook = (webhookId: string) => {
    setWebhooks(webhooks.filter(webhook => webhook.id !== webhookId));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Show toast notification here
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: 'default',
      inactive: 'secondary',
      expired: 'destructive',
      failed: 'destructive'
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return key;
    return key.substring(0, 8) + '•'.repeat(key.length - 12) + key.substring(key.length - 4);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full h-screen flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API Management
          </DialogTitle>
          <DialogDescription>
            Manage API keys, webhooks, and integrations for your organization
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="keys">API Keys</TabsTrigger>
              <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
              <TabsTrigger value="usage">Usage</TabsTrigger>
              <TabsTrigger value="docs">Documentation</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-auto">
              <TabsContent value="keys" className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">API Keys</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage API keys for programmatic access to your organization
                    </p>
                  </div>
                  <Button onClick={() => setShowCreateKeyDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create API Key
                  </Button>
                </div>

                <Card>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>API Key</TableHead>
                          <TableHead>Permissions</TableHead>
                          <TableHead>Usage</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {apiKeys.map((key) => (
                          <TableRow key={key.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{key.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Created {new Date(key.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
                                  {showApiKey === key.id ? key.key : maskApiKey(key.key)}
                                </code>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setShowApiKey(showApiKey === key.id ? null : key.id)}
                                >
                                  {showApiKey === key.id ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyToClipboard(key.key)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {key.permissions.slice(0, 2).map(permission => (
                                  <Badge key={permission} variant="outline" className="text-xs">
                                    {permission}
                                  </Badge>
                                ))}
                                {key.permissions.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{key.permissions.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p>{key.usage.totalCalls.toLocaleString()} calls</p>
                                <p className="text-muted-foreground">
                                  {((key.usage.totalCalls / key.usage.monthlyLimit) * 100).toFixed(1)}% of limit
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(key.status)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRevokeApiKey(key.id)}
                                  disabled={key.status !== 'active'}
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

                {/* Create API Key Dialog */}
                {showCreateKeyDialog && (
                  <Dialog open={showCreateKeyDialog} onOpenChange={setShowCreateKeyDialog}>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Create New API Key</DialogTitle>
                        <DialogDescription>
                          Generate a new API key with specific permissions
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="key-name">Key Name</Label>
                          <Input
                            id="key-name"
                            value={newApiKey.name}
                            onChange={(e) => setNewApiKey({ ...newApiKey, name: e.target.value })}
                            placeholder="Production API Key"
                          />
                        </div>

                        <div>
                          <Label>Permissions</Label>
                          <div className="grid grid-cols-2 gap-3 mt-2 max-h-40 overflow-y-auto">
                            {availablePermissions.map(permission => (
                              <label key={permission.id} className="flex items-start gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={newApiKey.permissions.includes(permission.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setNewApiKey({
                                        ...newApiKey,
                                        permissions: [...newApiKey.permissions, permission.id]
                                      });
                                    } else {
                                      setNewApiKey({
                                        ...newApiKey,
                                        permissions: newApiKey.permissions.filter(p => p !== permission.id)
                                      });
                                    }
                                  }}
                                  className="mt-1"
                                />
                                <div>
                                  <p className="text-sm font-medium">{permission.name}</p>
                                  <p className="text-xs text-muted-foreground">{permission.description}</p>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="rate-limit">Rate Limit (per minute)</Label>
                            <Input
                              id="rate-limit"
                              type="number"
                              value={newApiKey.rateLimit}
                              onChange={(e) => setNewApiKey({ ...newApiKey, rateLimit: parseInt(e.target.value) })}
                            />
                          </div>
                          <div>
                            <Label htmlFor="expires-at">Expires At (Optional)</Label>
                            <Input
                              id="expires-at"
                              type="date"
                              value={newApiKey.expiresAt}
                              onChange={(e) => setNewApiKey({ ...newApiKey, expiresAt: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowCreateKeyDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleCreateApiKey} disabled={!newApiKey.name || newApiKey.permissions.length === 0}>
                          Create API Key
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </TabsContent>

              <TabsContent value="webhooks" className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">Webhook Endpoints</h3>
                    <p className="text-sm text-muted-foreground">
                      Configure webhooks to receive real-time notifications
                    </p>
                  </div>
                  <Button onClick={() => setShowCreateWebhookDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Webhook
                  </Button>
                </div>

                <Card>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>URL</TableHead>
                          <TableHead>Events</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Delivery</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {webhooks.map((webhook) => (
                          <TableRow key={webhook.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{webhook.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Created {new Date(webhook.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <code className="bg-muted px-2 py-1 rounded text-sm">{webhook.url}</code>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {webhook.events.slice(0, 2).map(event => (
                                  <Badge key={event} variant="outline" className="text-xs">
                                    {event}
                                  </Badge>
                                ))}
                                {webhook.events.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{webhook.events.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(webhook.status)}</TableCell>
                            <TableCell>
                              {webhook.lastDelivery ? (
                                <span className="text-sm">
                                  {new Date(webhook.lastDelivery).toLocaleString()}
                                </span>
                              ) : (
                                <span className="text-sm text-muted-foreground">Never</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button variant="ghost" size="sm">
                                  Test
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteWebhook(webhook.id)}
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

                {/* Create Webhook Dialog */}
                {showCreateWebhookDialog && (
                  <Dialog open={showCreateWebhookDialog} onOpenChange={setShowCreateWebhookDialog}>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add Webhook Endpoint</DialogTitle>
                        <DialogDescription>
                          Configure a new webhook to receive event notifications
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="webhook-name">Name</Label>
                          <Input
                            id="webhook-name"
                            value={newWebhook.name}
                            onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                            placeholder="Site Events"
                          />
                        </div>

                        <div>
                          <Label htmlFor="webhook-url">Endpoint URL</Label>
                          <Input
                            id="webhook-url"
                            value={newWebhook.url}
                            onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                            placeholder="https://api.example.com/webhooks"
                          />
                        </div>

                        <div>
                          <Label>Events</Label>
                          <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto">
                            {availableEvents.map(event => (
                              <label key={event} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={newWebhook.events.includes(event)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setNewWebhook({
                                        ...newWebhook,
                                        events: [...newWebhook.events, event]
                                      });
                                    } else {
                                      setNewWebhook({
                                        ...newWebhook,
                                        events: newWebhook.events.filter(e => e !== event)
                                      });
                                    }
                                  }}
                                />
                                <span className="text-sm">{event}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="webhook-description">Description (Optional)</Label>
                          <Textarea
                            id="webhook-description"
                            value={newWebhook.description}
                            onChange={(e) => setNewWebhook({ ...newWebhook, description: e.target.value })}
                            placeholder="Webhook for handling site events..."
                            rows={3}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowCreateWebhookDialog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleCreateWebhook} 
                          disabled={!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0}
                        >
                          Create Webhook
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </TabsContent>

              <TabsContent value="usage" className="p-6 space-y-6">
                {/* Usage Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total API Calls</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{apiUsage.totalCalls.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">This month</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-600">{apiUsage.successRate}%</div>
                      <p className="text-xs text-muted-foreground">Last 30 days</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{apiUsage.avgResponseTime}ms</div>
                      <p className="text-xs text-muted-foreground">Last 24 hours</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Rate Limit Usage</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{((apiUsage.totalCalls / apiUsage.monthlyLimit) * 100).toFixed(1)}%</div>
                      <p className="text-xs text-muted-foreground">of monthly limit</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Top Endpoints */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top API Endpoints</CardTitle>
                    <CardDescription>Most frequently accessed endpoints this month</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {apiUsage.topEndpoints.map((endpoint, index) => (
                        <div key={endpoint.endpoint} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <code className="text-sm font-mono">{endpoint.endpoint}</code>
                              <p className="text-xs text-muted-foreground">{endpoint.calls.toLocaleString()} calls</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${endpoint.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground w-12 text-right">
                              {endpoint.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* API Health */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5" />
                        API Health
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">All systems operational</p>
                          <p className="text-sm text-muted-foreground">99.9% uptime this month</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Low latency</p>
                          <p className="text-sm text-muted-foreground">Average 145ms response time</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Usage Trends
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Last 7 days</span>
                        <span className="text-sm text-green-600 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          +15%
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Last 30 days</span>
                        <span className="text-sm text-green-600 flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          +28%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="docs" className="p-6 space-y-6">
                <div className="text-center space-y-4">
                  <Code className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div>
                    <h3 className="text-lg font-semibold">API Documentation</h3>
                    <p className="text-muted-foreground">
                      Learn how to integrate with our REST API and webhooks
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        REST API
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Complete reference for all REST API endpoints, authentication, and response formats.
                      </p>
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          API Reference
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Authentication Guide
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Rate Limiting
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Webhook className="h-5 w-5" />
                        Webhooks
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Set up webhooks to receive real-time notifications when events occur.
                      </p>
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Webhook Guide
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Event Types
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Security
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Code Examples */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Start Examples</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Create a new site</h4>
                      <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                        <pre className="text-sm"><code>{`curl -X POST https://api.example.com/v1/sites \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "My New Site",
    "domain": "mynewsite.com",
    "template": "business"
  }'`}</code></pre>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">List all sites</h4>
                      <div className="bg-muted p-4 rounded-lg overflow-x-auto">
                        <pre className="text-sm"><code>{`curl -X GET https://api.example.com/v1/sites \\
  -H "Authorization: Bearer YOUR_API_KEY"`}</code></pre>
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