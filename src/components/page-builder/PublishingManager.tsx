import { useState } from 'react';
import { Rocket, Clock, GitBranch, Eye, CheckCircle, AlertCircle, X, RotateCcw, Download } from 'lucide-react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface Revision {
  id: string;
  version: string;
  title: string;
  description: string;
  author: string;
  createdAt: string;
  status: 'draft' | 'pending' | 'published' | 'archived';
  changes: {
    added: number;
    modified: number;
    deleted: number;
  };
  environment: 'staging' | 'production';
  url?: string;
}

interface PublishingEnvironment {
  id: string;
  name: string;
  type: 'staging' | 'production' | 'preview';
  url: string;
  status: 'healthy' | 'deploying' | 'error' | 'maintenance';
  lastDeployment?: string;
  branch?: string;
}

interface PublishingManagerProps {
  isOpen: boolean;
  onClose: () => void;
  siteId: string;
  onPublish: (environment: string, options: PublishOptions) => void;
}

interface PublishOptions {
  environment: string;
  message: string;
  autoPublish: boolean;
  createBackup: boolean;
  notifyTeam: boolean;
}

export function PublishingManager({ isOpen, onClose, siteId, onPublish }: PublishingManagerProps) {
  const [activeTab, setActiveTab] = useState('publish');
  const [publishOptions, setPublishOptions] = useState<PublishOptions>({
    environment: 'staging',
    message: '',
    autoPublish: false,
    createBackup: true,
    notifyTeam: false,
  });
  const [isPublishing, setIsPublishing] = useState(false);

  // Mock data
  const [environments] = useState<PublishingEnvironment[]>([
    {
      id: 'staging',
      name: 'Staging',
      type: 'staging',
      url: 'https://staging.example.com',
      status: 'healthy',
      lastDeployment: '2024-03-20T14:30:00Z',
      branch: 'develop'
    },
    {
      id: 'production',
      name: 'Production',
      type: 'production',
      url: 'https://example.com',
      status: 'healthy',
      lastDeployment: '2024-03-19T10:15:00Z',
      branch: 'main'
    },
    {
      id: 'preview',
      name: 'Preview',
      type: 'preview',
      url: 'https://preview-abc123.example.com',
      status: 'deploying',
      lastDeployment: '2024-03-20T15:45:00Z',
      branch: 'feature/new-layout'
    }
  ]);

  const [revisions] = useState<Revision[]>([
    {
      id: 'rev-001',
      version: '2.1.0',
      title: 'Homepage redesign',
      description: 'Complete redesign of the homepage with new hero section and improved navigation',
      author: 'John Doe',
      createdAt: '2024-03-20T14:30:00Z',
      status: 'published',
      changes: { added: 5, modified: 12, deleted: 3 },
      environment: 'production',
      url: 'https://example.com'
    },
    {
      id: 'rev-002',
      version: '2.1.1',
      title: 'Bug fixes and improvements',
      description: 'Fixed mobile navigation issues and improved page load times',
      author: 'Jane Smith',
      createdAt: '2024-03-20T16:45:00Z',
      status: 'pending',
      changes: { added: 2, modified: 8, deleted: 1 },
      environment: 'staging'
    },
    {
      id: 'rev-003',
      version: '2.2.0-beta',
      title: 'New contact form',
      description: 'Added new contact form with validation and email integration',
      author: 'Mike Johnson',
      createdAt: '2024-03-21T09:15:00Z',
      status: 'draft',
      changes: { added: 8, modified: 4, deleted: 0 },
      environment: 'staging'
    }
  ]);

  const handlePublish = async () => {
    setIsPublishing(true);
    
    // Simulate publishing process
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    onPublish(publishOptions.environment, publishOptions);
    setIsPublishing(false);
    
    // Reset form
    setPublishOptions({
      ...publishOptions,
      message: '',
    });
  };

  const getEnvironmentStatusColor = (status: PublishingEnvironment['status']) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'deploying': return 'text-blue-600';
      case 'error': return 'text-red-600';
      case 'maintenance': return 'text-orange-600';
      default: return 'text-gray-500';
    }
  };

  const getEnvironmentStatusIcon = (status: PublishingEnvironment['status']) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4" />;
      case 'deploying': return <Clock className="h-4 w-4 animate-spin" />;
      case 'error': return <AlertCircle className="h-4 w-4" />;
      case 'maintenance': return <X className="h-4 w-4" />;
      default: return null;
    }
  };

  const getRevisionStatusBadge = (status: Revision['status']) => {
    const variants = {
      draft: 'secondary',
      pending: 'default',
      published: 'default',
      archived: 'outline'
    } as const;
    
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      pending: 'bg-blue-100 text-blue-800',
      published: 'bg-green-100 text-green-800',
      archived: 'bg-orange-100 text-orange-800'
    };
    
    return (
      <Badge variant={variants[status]} className={colors[status]}>
        {status}
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Publishing Manager
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="publish">Publish</TabsTrigger>
            <TabsTrigger value="revisions">Revisions</TabsTrigger>
            <TabsTrigger value="environments">Environments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="publish" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Deploy Changes</CardTitle>
                  <CardDescription>Publish your latest changes to the selected environment</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="environment">Target Environment</Label>
                    <Select 
                      value={publishOptions.environment} 
                      onValueChange={(value) => setPublishOptions({ ...publishOptions, environment: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {environments.map(env => (
                          <SelectItem key={env.id} value={env.id}>
                            <div className="flex items-center gap-2">
                              <div className={getEnvironmentStatusColor(env.status)}>
                                {getEnvironmentStatusIcon(env.status)}
                              </div>
                              {env.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="commit-message">Deployment Message</Label>
                    <Textarea
                      id="commit-message"
                      value={publishOptions.message}
                      onChange={(e) => setPublishOptions({ ...publishOptions, message: e.target.value })}
                      placeholder="Describe what changes you're deploying..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-publish">Automatic Publishing</Label>
                      <Switch 
                        id="auto-publish"
                        checked={publishOptions.autoPublish}
                        onCheckedChange={(checked) => setPublishOptions({ ...publishOptions, autoPublish: checked })}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="create-backup">Create Backup</Label>
                      <Switch 
                        id="create-backup"
                        checked={publishOptions.createBackup}
                        onCheckedChange={(checked) => setPublishOptions({ ...publishOptions, createBackup: checked })}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="notify-team">Notify Team</Label>
                      <Switch 
                        id="notify-team"
                        checked={publishOptions.notifyTeam}
                        onCheckedChange={(checked) => setPublishOptions({ ...publishOptions, notifyTeam: checked })}
                      />
                    </div>
                  </div>

                  <Button 
                    onClick={handlePublish} 
                    disabled={isPublishing || !publishOptions.message}
                    className="w-full"
                  >
                    {isPublishing ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4 mr-2" />
                        Deploy to {environments.find(e => e.id === publishOptions.environment)?.name}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Deployment Preview</CardTitle>
                  <CardDescription>Changes that will be deployed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span>Pages Modified</span>
                      <Badge variant="outline">3 files</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Components Updated</span>
                      <Badge variant="outline">7 components</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Assets Changed</span>
                      <Badge variant="outline">2 images</Badge>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <h4 className="font-medium mb-2">Recent Changes</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span>Added new hero section</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span>Updated navigation menu</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          <span>Modified contact form</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Publishing Progress */}
            {isPublishing && (
              <Card>
                <CardHeader>
                  <CardTitle>Deployment Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Building assets...</span>
                        <span>60%</span>
                      </div>
                      <Progress value={60} />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Estimated time remaining: 2 minutes
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="revisions" className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Version History</h3>
                <p className="text-sm text-muted-foreground">Track all changes and deployments</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export History
              </Button>
            </div>

            <ScrollArea className="h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Version</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Changes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revisions.map(revision => (
                    <TableRow key={revision.id}>
                      <TableCell className="font-mono text-sm">{revision.version}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{revision.title}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-48">
                            {revision.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{revision.author}</TableCell>
                      <TableCell>
                        <div className="flex gap-2 text-xs">
                          <span className="text-green-600">+{revision.changes.added}</span>
                          <span className="text-blue-600">~{revision.changes.modified}</span>
                          <span className="text-red-600">-{revision.changes.deleted}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getRevisionStatusBadge(revision.status)}</TableCell>
                      <TableCell className="text-sm">
                        {new Date(revision.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="environments" className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">Deployment Environments</h3>
              <p className="text-sm text-muted-foreground">Manage your deployment targets</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {environments.map(env => (
                <Card key={env.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{env.name}</CardTitle>
                      <div className={`flex items-center gap-1 ${getEnvironmentStatusColor(env.status)}`}>
                        {getEnvironmentStatusIcon(env.status)}
                        <span className="text-xs capitalize">{env.status}</span>
                      </div>
                    </div>
                    <CardDescription className="flex items-center gap-1">
                      <span className="truncate">{env.url}</span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {env.branch && (
                      <div className="flex items-center gap-2 text-sm">
                        <GitBranch className="h-3 w-3" />
                        <span>{env.branch}</span>
                      </div>
                    )}
                    
                    {env.lastDeployment && (
                      <div className="text-xs text-muted-foreground">
                        Last deployed: {new Date(env.lastDeployment).toLocaleString()}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Rocket className="h-3 w-3 mr-1" />
                        Deploy
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold">Publishing Settings</h3>
              <p className="text-sm text-muted-foreground">Configure automatic publishing and deployment options</p>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Automatic Publishing</CardTitle>
                  <CardDescription>Configure when changes should be automatically published</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-staging">Auto-deploy to staging on save</Label>
                    <Switch id="auto-staging" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-production">Auto-deploy to production on approval</Label>
                    <Switch id="auto-production" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="auto-backup">Create backup before deployment</Label>
                    <Switch id="auto-backup" defaultChecked />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Configure team notifications for deployments</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notify-slack">Send Slack notifications</Label>
                    <Switch id="notify-slack" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notify-email">Send email notifications</Label>
                    <Switch id="notify-email" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="notify-errors">Notify on deployment errors</Label>
                    <Switch id="notify-errors" defaultChecked />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Backup & Recovery</CardTitle>
                  <CardDescription>Configure backup policies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="backup-retention">Backup Retention (days)</Label>
                    <Input id="backup-retention" type="number" defaultValue="30" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="backup-frequency">Backup Frequency</Label>
                    <Select defaultValue="daily">
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Every Hour</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}