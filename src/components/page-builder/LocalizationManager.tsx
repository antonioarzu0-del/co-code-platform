import { useState, useEffect } from 'react';
import { Languages, Globe, Plus, Search, Download, Upload, Check, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Progress } from '../ui/progress';

interface Translation {
  id: string;
  key: string;
  context: string;
  sourceText: string;
  translations: Record<string, string>;
  status: Record<string, 'pending' | 'translated' | 'approved' | 'needsReview'>;
  lastModified: string;
}

interface Language {
  code: string;
  name: string;
  flag: string;
  isActive: boolean;
  completionPercentage: number;
  translatedCount: number;
  totalCount: number;
}

interface LocalizationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: string;
  onLanguageChange: (language: string) => void;
  siteId: string;
}

const availableLanguages = [
  { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
];

export function LocalizationManager({ 
  isOpen, 
  onClose, 
  currentLanguage, 
  onLanguageChange, 
  siteId 
}: LocalizationManagerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isAddKeyDialogOpen, setIsAddKeyDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState({ key: '', context: '', sourceText: '' });

  // Mock data
  const [languages, setLanguages] = useState<Language[]>([
    { code: 'en', name: 'English', flag: '🇺🇸', isActive: true, completionPercentage: 100, translatedCount: 150, totalCount: 150 },
    { code: 'es', name: 'Spanish', flag: '🇪🇸', isActive: true, completionPercentage: 85, translatedCount: 128, totalCount: 150 },
    { code: 'fr', name: 'French', flag: '🇫🇷', isActive: true, completionPercentage: 72, translatedCount: 108, totalCount: 150 },
    { code: 'de', name: 'German', flag: '🇩🇪', isActive: false, completionPercentage: 45, translatedCount: 68, totalCount: 150 },
  ]);

  const [translations, setTranslations] = useState<Translation[]>([
    {
      id: '1',
      key: 'nav.home',
      context: 'Navigation menu',
      sourceText: 'Home',
      translations: {
        en: 'Home',
        es: 'Inicio',
        fr: 'Accueil',
        de: 'Startseite'
      },
      status: {
        en: 'approved',
        es: 'approved',
        fr: 'translated',
        de: 'pending'
      },
      lastModified: '2024-03-20'
    },
    {
      id: '2',
      key: 'hero.title',
      context: 'Homepage hero section',
      sourceText: 'Welcome to our amazing platform',
      translations: {
        en: 'Welcome to our amazing platform',
        es: 'Bienvenido a nuestra increíble plataforma',
        fr: 'Bienvenue sur notre plateforme extraordinaire',
        de: ''
      },
      status: {
        en: 'approved',
        es: 'approved',
        fr: 'needsReview',
        de: 'pending'
      },
      lastModified: '2024-03-19'
    },
    {
      id: '3',
      key: 'button.learnMore',
      context: 'Call-to-action button',
      sourceText: 'Learn More',
      translations: {
        en: 'Learn More',
        es: 'Saber Más',
        fr: 'En Savoir Plus',
        de: 'Mehr Erfahren'
      },
      status: {
        en: 'approved',
        es: 'translated',
        fr: 'translated',
        de: 'translated'
      },
      lastModified: '2024-03-18'
    }
  ]);

  const filteredTranslations = translations.filter(translation =>
    translation.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    translation.sourceText.toLowerCase().includes(searchQuery.toLowerCase()) ||
    translation.context.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: Translation['status'][string]) => {
    switch (status) {
      case 'approved': return 'text-green-600';
      case 'translated': return 'text-blue-600';
      case 'needsReview': return 'text-orange-600';
      case 'pending': return 'text-gray-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: Translation['status'][string]) => {
    switch (status) {
      case 'approved': return <Check className="h-3 w-3" />;
      case 'needsReview': return <AlertCircle className="h-3 w-3" />;
      default: return null;
    }
  };

  const handleTranslationUpdate = (translationId: string, language: string, value: string) => {
    setTranslations(prev => prev.map(t => 
      t.id === translationId 
        ? {
            ...t,
            translations: { ...t.translations, [language]: value },
            status: { ...t.status, [language]: value ? 'translated' : 'pending' },
            lastModified: new Date().toISOString().split('T')[0]
          }
        : t
    ));
  };

  const handleAddTranslationKey = () => {
    const newTranslation: Translation = {
      id: Date.now().toString(),
      key: newKey.key,
      context: newKey.context,
      sourceText: newKey.sourceText,
      translations: { en: newKey.sourceText },
      status: { en: 'approved' },
      lastModified: new Date().toISOString().split('T')[0]
    };

    // Add empty translations for other active languages
    languages.filter(lang => lang.isActive && lang.code !== 'en').forEach(lang => {
      newTranslation.translations[lang.code] = '';
      newTranslation.status[lang.code] = 'pending';
    });

    setTranslations([...translations, newTranslation]);
    setIsAddKeyDialogOpen(false);
    setNewKey({ key: '', context: '', sourceText: '' });
  };

  const exportTranslations = (language: string) => {
    const langTranslations = translations.reduce((acc, t) => {
      acc[t.key] = t.translations[language] || t.sourceText;
      return acc;
    }, {} as Record<string, string>);

    const blob = new Blob([JSON.stringify(langTranslations, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translations-${language}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Languages className="h-5 w-5" />
              Localization Manager
            </DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="translations">Translations</TabsTrigger>
              <TabsTrigger value="languages">Languages</TabsTrigger>
              <TabsTrigger value="import-export">Import/Export</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Active Languages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{languages.filter(l => l.isActive).length}</div>
                    <p className="text-xs text-muted-foreground">of {languages.length} available</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Translation Keys</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{translations.length}</div>
                    <p className="text-xs text-muted-foreground">total strings</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Avg. Completion</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {Math.round(languages.filter(l => l.isActive).reduce((sum, l) => sum + l.completionPercentage, 0) / languages.filter(l => l.isActive).length)}%
                    </div>
                    <p className="text-xs text-muted-foreground">across all languages</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">
                      {translations.reduce((count, t) => 
                        count + Object.values(t.status).filter(s => s === 'needsReview').length, 0
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">need attention</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Language Progress</CardTitle>
                    <CardDescription>Translation completion by language</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {languages.filter(l => l.isActive).map(language => (
                        <div key={language.code} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span>{language.flag}</span>
                              <span className="font-medium">{language.name}</span>
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {language.translatedCount}/{language.totalCount}
                            </span>
                          </div>
                          <Progress value={language.completionPercentage} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest translation updates</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {translations.slice(0, 5).map(translation => (
                        <div key={translation.id} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-sm">{translation.key}</div>
                            <div className="text-xs text-muted-foreground">{translation.context}</div>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {translation.lastModified}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="translations" className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search translations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Select value={currentLanguage} onValueChange={onLanguageChange}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.filter(l => l.isActive).map(lang => (
                        <SelectItem key={lang.code} value={lang.code}>
                          {lang.flag} {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={() => setIsAddKeyDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Key
                </Button>
              </div>

              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key</TableHead>
                      <TableHead>Source Text</TableHead>
                      <TableHead>Translation</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Context</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTranslations.map(translation => (
                      <TableRow key={translation.id}>
                        <TableCell className="font-mono text-sm">{translation.key}</TableCell>
                        <TableCell className="max-w-48 truncate">{translation.sourceText}</TableCell>
                        <TableCell className="min-w-48">
                          <Input
                            value={translation.translations[currentLanguage] || ''}
                            onChange={(e) => handleTranslationUpdate(translation.id, currentLanguage, e.target.value)}
                            placeholder={`Translation for ${availableLanguages.find(l => l.code === currentLanguage)?.name}`}
                            className="w-full"
                          />
                        </TableCell>
                        <TableCell>
                          <div className={`flex items-center gap-1 ${getStatusColor(translation.status[currentLanguage])}`}>
                            {getStatusIcon(translation.status[currentLanguage])}
                            <span className="capitalize text-xs">
                              {translation.status[currentLanguage] || 'pending'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-32 truncate">
                          {translation.context}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="languages" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Language Settings</h3>
                <p className="text-sm text-muted-foreground">Manage active languages for your site</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableLanguages.map(lang => {
                  const languageData = languages.find(l => l.code === lang.code);
                  return (
                    <Card key={lang.code} className={languageData?.isActive ? 'ring-2 ring-primary' : ''}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{lang.flag}</span>
                            <div>
                              <CardTitle className="text-base">{lang.name}</CardTitle>
                              <CardDescription>{lang.nativeName}</CardDescription>
                            </div>
                          </div>
                          <Badge variant={languageData?.isActive ? 'default' : 'secondary'}>
                            {languageData?.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </CardHeader>

                      {languageData && (
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Progress</span>
                              <span>{languageData.completionPercentage}%</span>
                            </div>
                            <Progress value={languageData.completionPercentage} className="h-2" />
                            <div className="text-xs text-muted-foreground">
                              {languageData.translatedCount} of {languageData.totalCount} strings
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="import-export" className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Import & Export</h3>
                <p className="text-sm text-muted-foreground">Manage translation files</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Export Translations</CardTitle>
                    <CardDescription>Download translation files for each language</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {languages.filter(l => l.isActive).map(language => (
                      <div key={language.code} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span>{language.flag}</span>
                          <span>{language.name}</span>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => exportTranslations(language.code)}>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </Button>
                      </div>
                    ))}
                    
                    <div className="pt-2 border-t">
                      <Button className="w-full">
                        <Download className="h-4 w-4 mr-2" />
                        Export All Languages
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Import Translations</CardTitle>
                    <CardDescription>Upload translation files to update content</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-6 text-center">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Drag and drop translation files here
                      </p>
                      <Button variant="outline" size="sm">
                        Choose Files
                      </Button>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      <p>Supported formats: JSON, CSV, XLIFF</p>
                      <p>Files should follow the naming convention: translations-[language].json</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Add Translation Key Dialog */}
      <Dialog open={isAddKeyDialogOpen} onOpenChange={setIsAddKeyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Translation Key</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="key">Key</Label>
              <Input
                id="key"
                value={newKey.key}
                onChange={(e) => setNewKey({ ...newKey, key: e.target.value })}
                placeholder="e.g., button.save"
              />
            </div>

            <div>
              <Label htmlFor="context">Context</Label>
              <Input
                id="context"
                value={newKey.context}
                onChange={(e) => setNewKey({ ...newKey, context: e.target.value })}
                placeholder="e.g., Save button in settings form"
              />
            </div>

            <div>
              <Label htmlFor="sourceText">Source Text (English)</Label>
              <Textarea
                id="sourceText"
                value={newKey.sourceText}
                onChange={(e) => setNewKey({ ...newKey, sourceText: e.target.value })}
                placeholder="e.g., Save Changes"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsAddKeyDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddTranslationKey}
                disabled={!newKey.key || !newKey.sourceText}
              >
                Add Key
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}