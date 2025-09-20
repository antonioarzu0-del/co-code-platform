import { useState } from 'react';
import { Plus, Settings, Globe, Users, BarChart3, ExternalLink, Copy, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';

interface Site {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'inactive' | 'maintenance';
  template: string;
  languages: string[];
  defaultLanguage: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  analytics?: {
    visitors: number;
    pageViews: number;
    bounceRate: number;
  };
}

interface SiteManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSiteId: string | null;
  onSiteSelect: (siteId: string) => void;
  onSiteCreate: (site: Omit<Site, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const siteTemplates = [
  { id: 'business', name: 'Business', description: 'Professional business website' },
  { id: 'portfolio', name: 'Portfolio', description: 'Creative portfolio showcase' },
  { id: 'blog', name: 'Blog', description: 'Content-focused blog' },
  { id: 'ecommerce', name: 'E-commerce', description: 'Online store' },
  { id: 'landing', name: 'Landing Page', description: 'Single page marketing site' },
  { id: 'nonprofit', name: 'Non-profit', description: 'Organization website' },
];

const availableLanguages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
];

export function SiteManager({ isOpen, onClose, currentSiteId, onSiteSelect, onSiteCreate }: SiteManagerProps) {
  const [activeTab, setActiveTab] = useState('sites');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newSite, setNewSite] = useState({
    name: '',
    domain: '',
    template: 'business',
    defaultLanguage: 'en',
    languages: ['en'],
    status: 'active' as const,
  });

  // Mock sites data
  const [sites] = useState<Site[]>([
    {
      id: 'site-1',
      name: 'Main Website',
      domain: 'example.com',
      status: 'active',
      template: 'business',
      languages: ['en', 'es', 'fr'],
      defaultLanguage: 'en',
      createdAt: '2024-01-15',
      updatedAt: '2024-03-20',
      publishedAt: '2024-03-20',
      analytics: { visitors: 12543, pageViews: 45123, bounceRate: 32 }
    },
    {
      id: 'site-2',
      name: 'Product Landing',
      domain: 'product.example.com',
      status: 'active',
      template: 'landing',
      languages: ['en', 'de'],
      defaultLanguage: 'en',
      createdAt: '2024-02-01',
      updatedAt: '2024-03-18',
      publishedAt: '2024-03-15',
      analytics: { visitors: 8721, pageViews: 21456, bounceRate: 28 }
    },
    {
      id: 'site-3',
      name: 'Blog Platform',
      domain: 'blog.example.com',
      status: 'inactive',
      template: 'blog',
      languages: ['en'],
      defaultLanguage: 'en',
      createdAt: '2024-01-10',
      updatedAt: '2024-02-28',
      analytics: { visitors: 3421, pageViews: 9876, bounceRate: 45 }
    }
  ]);

  const handleCreateSite = () => {
    onSiteCreate({
      name: newSite.name,
      domain: newSite.domain,
      template: newSite.template,
      languages: newSite.languages,
      defaultLanguage: newSite.defaultLanguage,
      status: newSite.status,
    });
    
    setIsCreateDialogOpen(false);
    setNewSite({
      name: '',
      domain: '',
      template: 'business',
      defaultLanguage: 'en',
      languages: ['en'],
      status: 'active',
    });
  };

  const handleLanguageToggle = (langCode: string) => {
    setNewSite(prev => ({
      ...prev,
      languages: prev.languages.includes(langCode)
        ? prev.languages.filter(l => l !== langCode)
        : [...prev.languages, langCode]
    }));
  };

  const getStatusBadge = (status: Site['status']) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
      maintenance: 'destructive'
    } as const;
    
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Site Manager
            </DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="sites">Sites Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="settings">Global Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="sites" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold">Your Sites</h3>
                  <p className="text-sm text-muted-foreground">Manage all your websites from one place</p>
                </div>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Site
                </Button>
              </div>

              <ScrollArea className="h-96">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sites.map(site => (
                    <Card key={site.id} className={`cursor-pointer transition-all hover:shadow-md ${
                      currentSiteId === site.id ? 'ring-2 ring-primary' : ''
                    }`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">{site.name}</CardTitle>
                            <CardDescription className="flex items-center gap-1 mt-1">
                              <ExternalLink className="h-3 w-3" />
                              {site.domain}
                            </CardDescription>
                          </div>
                          {getStatusBadge(site.status)}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span>Languages:</span>
                          <div className="flex gap-1">
                            {site.languages.map(lang => {
                              const language = availableLanguages.find(l => l.code === lang);
                              return (
                                <span key={lang} title={language?.name}>
                                  {language?.flag}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        {site.analytics && (
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-semibold">{site.analytics.visitors.toLocaleString()}</div>
                              <div className="text-muted-foreground">Visitors</div>
                            </div>
                            <div className="text-center p-2 bg-muted rounded">
                              <div className="font-semibold">{site.analytics.pageViews.toLocaleString()}</div>
                              <div className="text-muted-foreground">Views</div>
                            </div>
                          </div>
                        )}

                        <div className="text-xs text-muted-foreground">
                          Updated: {new Date(site.updatedAt).toLocaleDateString()}
                        </div>
                      </CardContent>

                      <CardFooter className="pt-0 flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          onClick={() => {
                            onSiteSelect(site.id);
                            onClose();
                          }}
                        >
                          Open
                        </Button>
                        <Button size="sm" variant="outline">
                          <Settings className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Copy className="h-3 w-3" />
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Analytics Overview</h3>
                <p className="text-sm text-muted-foreground">Performance metrics across all sites</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Visitors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">24,685</div>
                    <p className="text-xs text-green-600">+12% from last month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Page Views</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">76,455</div>
                    <p className="text-xs text-green-600">+8% from last month</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Avg. Bounce Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">35%</div>
                    <p className="text-xs text-red-600">+2% from last month</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Site Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sites.map(site => (
                      <div key={site.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">{site.name}</div>
                          <div className="text-sm text-muted-foreground">{site.domain}</div>
                        </div>
                        {site.analytics && (
                          <div className="flex gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Visitors: </span>
                              {site.analytics.visitors.toLocaleString()}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Bounce: </span>
                              {site.analytics.bounceRate}%
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Global Settings</h3>
                <p className="text-sm text-muted-foreground">Settings that apply to all sites</p>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Default Languages</CardTitle>
                    <CardDescription>Set default language preferences for new sites</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {availableLanguages.slice(0, 6).map(lang => (
                        <div key={lang.code} className="flex items-center space-x-2">
                          <Switch id={`lang-${lang.code}`} />
                          <Label htmlFor={`lang-${lang.code}`} className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            {lang.name}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Publishing Settings</CardTitle>
                    <CardDescription>Configure automatic publishing and backups</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-publish">Automatic Publishing</Label>
                      <Switch id="auto-publish" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-backup">Automatic Backups</Label>
                      <Switch id="auto-backup" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="version-control">Version Control</Label>
                      <Switch id="version-control" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Create Site Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Site</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="site-name">Site Name</Label>
                <Input
                  id="site-name"
                  value={newSite.name}
                  onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                  placeholder="My Awesome Site"
                />
              </div>
              <div>
                <Label htmlFor="site-domain">Domain</Label>
                <Input
                  id="site-domain"
                  value={newSite.domain}
                  onChange={(e) => setNewSite({ ...newSite, domain: e.target.value })}
                  placeholder="example.com"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="template">Template</Label>
              <Select value={newSite.template} onValueChange={(value) => setNewSite({ ...newSite, template: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {siteTemplates.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      <div>
                        <div className="font-medium">{template.name}</div>
                        <div className="text-xs text-muted-foreground">{template.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Languages</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {availableLanguages.map(lang => (
                  <div key={lang.code} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`new-lang-${lang.code}`}
                      checked={newSite.languages.includes(lang.code)}
                      onChange={() => handleLanguageToggle(lang.code)}
                      className="rounded"
                    />
                    <Label htmlFor={`new-lang-${lang.code}`} className="flex items-center gap-1 text-sm">
                      <span>{lang.flag}</span>
                      {lang.name}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="default-language">Default Language</Label>
              <Select 
                value={newSite.defaultLanguage} 
                onValueChange={(value) => setNewSite({ ...newSite, defaultLanguage: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableLanguages
                    .filter(lang => newSite.languages.includes(lang.code))
                    .map(lang => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateSite} disabled={!newSite.name || !newSite.domain}>
                Create Site
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}