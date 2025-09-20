import { useState, useEffect } from 'react';
import { ComponentLibrary } from './components/page-builder/ComponentLibrary';
import { FileManager } from './components/page-builder/FileManager';
import { VisualCanvas } from './components/page-builder/VisualCanvas';
import { CodeEditor } from './components/page-builder/CodeEditor';
import { Toolbar } from './components/page-builder/Toolbar';
import { MediaGallery } from './components/page-builder/MediaGallery';
import { FontSelector } from './components/page-builder/FontSelector';
import { IconLibrary } from './components/page-builder/IconLibrary';
import { ThemeEditor } from './components/page-builder/ThemeEditor';
import { ElementBreadcrumb } from './components/page-builder/ElementBreadcrumb';
import { ZipDownloader } from './components/page-builder/ZipDownloader';
import { SiteManager } from './components/page-builder/SiteManager';
import { LocalizationManager } from './components/page-builder/LocalizationManager';
import { PublishingManager } from './components/page-builder/PublishingManager';
import { UserManager } from './components/page-builder/UserManager';
import { EnhancedMediaManager } from './components/page-builder/EnhancedMediaManager';
import { EcommerceManager } from './components/page-builder/EcommerceManager';
import { Dashboard } from './components/page-builder/Dashboard';
import { OrganizationManager } from './components/page-builder/OrganizationManager';
import { BillingManager } from './components/page-builder/BillingManager';
import { APIManager } from './components/page-builder/APIManager';
import { TemplateMarketplace } from './components/page-builder/TemplateMarketplace';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/ui/resizable';
import { Button } from './components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { 
  Globe, 
  Users, 
  Languages, 
  Rocket, 
  Settings, 
  ChevronDown, 
  ShoppingCart,
  BarChart3,
  Building2,
  CreditCard,
  Key,
  Palette,
  Home
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './components/ui/dropdown-menu';

interface CanvasElement {
  id: string;
  html: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type?: 'text' | 'image' | 'video' | 'iframe' | 'container';
  animation?: {
    type: 'fadeIn' | 'slideInLeft' | 'slideInRight' | 'slideInUp' | 'slideInDown' | 'zoomIn' | 'rotateIn';
    duration: number;
    delay: number;
  };
}

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  template?: string;
}

interface HistoryState {
  elements: CanvasElement[];
  timestamp: number;
}

interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    muted: string;
    destructive: string;
  };
  typography: {
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
    h1Size: number;
    h2Size: number;
    h3Size: number;
    h4Size: number;
    pSize: number;
  };
  spacing: {
    baseUnit: number;
    containerMaxWidth: number;
    borderRadius: number;
  };
}

interface ElementHierarchy {
  id: string;
  tag: string;
  className?: string;
  children: ElementHierarchy[];
  parentId?: string;
}

interface Site {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'inactive' | 'maintenance';
  template: string;
  languages: string[];
  defaultLanguage: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

const defaultTheme: ThemeConfig = {
  colors: {
    primary: '#030213',
    secondary: '#f1f1f4',
    accent: '#e9ebef',
    background: '#ffffff',
    foreground: '#030213',
    muted: '#ececf0',
    destructive: '#d4183d',
  },
  typography: {
    fontFamily: 'Inter',
    fontSize: 16,
    lineHeight: 1.5,
    h1Size: 32,
    h2Size: 24,
    h3Size: 20,
    h4Size: 16,
    pSize: 16,
  },
  spacing: {
    baseUnit: 4,
    containerMaxWidth: 1200,
    borderRadius: 10,
  },
};

export default function App() {
  // Canvas state
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string>('2'); // Default to index.html
  
  // UI state
  const [isCodeEditorVisible, setIsCodeEditorVisible] = useState(false);
  const [currentView, setCurrentView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [currentMode, setCurrentMode] = useState<'dashboard' | 'builder'>('dashboard');
  
  // Modal states
  const [isMediaGalleryOpen, setIsMediaGalleryOpen] = useState(false);
  const [isFontSelectorOpen, setIsFontSelectorOpen] = useState(false);
  const [isIconLibraryOpen, setIsIconLibraryOpen] = useState(false);
  const [isThemeEditorOpen, setIsThemeEditorOpen] = useState(false);
  
  // Theme state
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(defaultTheme);
  
  // History state for undo/redo
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Element hierarchy for breadcrumb
  const [elementHierarchy, setElementHierarchy] = useState<ElementHierarchy[]>([]);

  // Enterprise features state
  const [currentSiteId, setCurrentSiteId] = useState<string>('site-1');
  const [currentLanguage, setCurrentLanguage] = useState<string>('en');
  const [currentUser] = useState<User>({
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'admin',
    avatar: '/avatars/john.jpg'
  });
  const [currentOrganization] = useState({
    id: 'org-1',
    name: 'Acme Corporation',
    plan: 'Professional',
    status: 'active'
  });
  
  // Enterprise modal states
  const [isSiteManagerOpen, setIsSiteManagerOpen] = useState(false);
  const [isLocalizationManagerOpen, setIsLocalizationManagerOpen] = useState(false);
  const [isPublishingManagerOpen, setIsPublishingManagerOpen] = useState(false);
  const [isUserManagerOpen, setIsUserManagerOpen] = useState(false);
  const [isEnhancedMediaManagerOpen, setIsEnhancedMediaManagerOpen] = useState(false);
  const [isEcommerceManagerOpen, setIsEcommerceManagerOpen] = useState(false);
  const [isOrganizationManagerOpen, setIsOrganizationManagerOpen] = useState(false);
  const [isBillingManagerOpen, setIsBillingManagerOpen] = useState(false);
  const [isAPIManagerOpen, setIsAPIManagerOpen] = useState(false);
  const [isTemplateMarketplaceOpen, setIsTemplateMarketplaceOpen] = useState(false);

  // Mock sites data
  const [sites] = useState<Site[]>([
    {
      id: 'site-1',
      name: 'Main Website',
      domain: 'example.com',
      status: 'active',
      template: 'business',
      languages: ['en', 'es', 'fr'],
      defaultLanguage: 'en'
    },
    {
      id: 'site-2',
      name: 'Product Landing',
      domain: 'product.example.com',
      status: 'active',
      template: 'landing',
      languages: ['en', 'de'],
      defaultLanguage: 'en'
    }
  ]);

  const currentSite = sites.find(site => site.id === currentSiteId);

  // Add to history when elements change
  useEffect(() => {
    if (elements.length > 0 || history.length === 0) {
      const newState: HistoryState = {
        elements: [...elements],
        timestamp: Date.now(),
      };
      
      // Remove any history after current index (when undoing then making changes)
      const newHistory = [...history.slice(0, historyIndex + 1), newState];
      
      // Limit history to 50 states
      if (newHistory.length > 50) {
        newHistory.shift();
      } else {
        setHistoryIndex(historyIndex + 1);
      }
      
      setHistory(newHistory);
    }

    // Update element hierarchy
    updateElementHierarchy();
  }, [elements]);

  const updateElementHierarchy = () => {
    // Simple hierarchy based on DOM structure analysis
    const hierarchy: ElementHierarchy[] = elements.map(element => ({
      id: element.id,
      tag: element.html.match(/<(\w+)/)?.[1] || 'div',
      className: element.html.match(/class=["']([^"']*?)["']/)?.[1],
      children: [],
    }));
    
    setElementHierarchy(hierarchy);
  };

  // Generate HTML from canvas elements
  const generateHTMLFromElements = () => {
    if (elements.length === 0) {
      return '<div class="p-8 text-center text-gray-500">Start building by dragging components from the left panel</div>';
    }

    return elements
      .sort((a, b) => a.y - b.y) // Sort by Y position
      .map(element => element.html)
      .join('\n');
  };

  const handleDragStart = (component: any) => {
    console.log('Starting drag for component:', component.name);
  };

  const handleElementsChange = (newElements: CanvasElement[]) => {
    setElements(newElements);
  };

  const handleElementSelect = (elementId: string | null) => {
    setSelectedElementId(elementId);
  };

  const handleElementHover = (elementId: string | null) => {
    setHoveredElementId(elementId);
  };

  const handleFileSelect = (file: FileItem) => {
    setSelectedFileId(file.id);
    // In a real app, you would load the file's content here
    console.log('Selected file:', file.name);
  };

  const handleCodeChange = (code: string) => {
    // Parse the HTML and update elements (simplified)
    // In a real implementation, you'd need more sophisticated parsing
    console.log('Code changed:', code);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const previousState = history[historyIndex - 1];
      setElements(previousState.elements);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setElements(nextState.elements);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handlePreview = () => {
    const htmlContent = generateHTMLFromElements();
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Preview</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <link href="https://fonts.googleapis.com/css2?family=${currentTheme.typography.fontFamily.replace(' ', '+')}:wght@400;500;600;700&display=swap" rel="stylesheet">
            <style>
              body { font-family: '${currentTheme.typography.fontFamily}', sans-serif; }
              h1 { font-size: ${currentTheme.typography.h1Size}px; }
              h2 { font-size: ${currentTheme.typography.h2Size}px; }
              h3 { font-size: ${currentTheme.typography.h3Size}px; }
              h4 { font-size: ${currentTheme.typography.h4Size}px; }
              p { font-size: ${currentTheme.typography.pSize}px; }
            </style>
        </head>
        <body style="background-color: ${currentTheme.colors.background}; color: ${currentTheme.colors.foreground};">
            ${htmlContent}
        </body>
        </html>
      `);
      previewWindow.document.close();
    }
  };

  const handleSave = () => {
    const pageData = {
      fileId: selectedFileId,
      elements: elements,
      theme: currentTheme,
      html: generateHTMLFromElements(),
      timestamp: Date.now(),
    };
    
    // Save to localStorage for demo purposes
    localStorage.setItem(`page-${selectedFileId}`, JSON.stringify(pageData));
    console.log('Page saved:', pageData);
    alert('Page saved successfully!');
  };

  const handleExport = () => {
    const htmlContent = generateHTMLFromElements();
    const completeHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Page</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=${currentTheme.typography.fontFamily.replace(' ', '+')}:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
      :root {
        --primary: ${currentTheme.colors.primary};
        --secondary: ${currentTheme.colors.secondary};
        --accent: ${currentTheme.colors.accent};
        --background: ${currentTheme.colors.background};
        --foreground: ${currentTheme.colors.foreground};
      }
      body { 
        font-family: '${currentTheme.typography.fontFamily}', sans-serif; 
        background-color: var(--background);
        color: var(--foreground);
      }
      h1 { font-size: ${currentTheme.typography.h1Size}px; }
      h2 { font-size: ${currentTheme.typography.h2Size}px; }
      h3 { font-size: ${currentTheme.typography.h3Size}px; }
      h4 { font-size: ${currentTheme.typography.h4Size}px; }
      p { font-size: ${currentTheme.typography.pSize}px; }
    </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

    const blob = new Blob([completeHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exported-page.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleZipDownload = async () => {
    try {
      await ZipDownloader.downloadProject({
        elements,
        theme: currentTheme,
        projectName: 'My Web Project',
        includeDependencies: true,
        includeAssets: true
      });
    } catch (error) {
      console.error('Failed to download zip:', error);
      alert('Failed to download project. Please try again.');
    }
  };

  const handleMediaSelect = (media: any) => {
    let html = '';
    if (media.type === 'image') {
      html = `<img src="${media.url}" alt="${media.title}" class="w-full h-auto rounded" />`;
    } else if (media.type === 'video') {
      html = `<video controls class="w-full h-auto rounded"><source src="${media.url}" type="video/mp4"></video>`;
    } else if (media.type === 'iframe') {
      html = media.description || `<iframe src="${media.url}" class="w-full h-64 rounded"></iframe>`;
    }

    const newElement: CanvasElement = {
      id: Date.now().toString(),
      html,
      x: 100,
      y: 100,
      width: 300,
      height: 200,
      type: media.type,
    };

    setElements([...elements, newElement]);
  };

  const handleFontSelect = (font: any) => {
    setCurrentTheme({
      ...currentTheme,
      typography: {
        ...currentTheme.typography,
        fontFamily: font.family
      }
    });
    
    // Load Google Font
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${font.family.replace(' ', '+')}:wght@400;500;600;700&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  };

  const handleIconSelect = (iconName: string, iconSvg: string) => {
    const newElement: CanvasElement = {
      id: Date.now().toString(),
      html: iconSvg,
      x: 100,
      y: 100,
      width: 50,
      height: 50,
      type: 'container',
    };

    setElements([...elements, newElement]);
  };

  const getCanvasStyle = () => {
    switch (currentView) {
      case 'mobile':
        return { maxWidth: '375px', margin: '0 auto' };
      case 'tablet':
        return { maxWidth: '768px', margin: '0 auto' };
      default:
        return { width: '100%' };
    }
  };

  const handleSiteCreate = (siteData: Omit<Site, 'id'>) => {
    const newSite: Site = {
      ...siteData,
      id: Date.now().toString(),
    };
    // In a real app, you would save this to the backend
    console.log('Creating new site:', newSite);
  };

  const handleUserInvite = (email: string, role: string) => {
    console.log('Inviting user:', email, 'with role:', role);
  };

  const handleUserUpdate = (userId: string, updates: Partial<User>) => {
    console.log('Updating user:', userId, updates);
  };

  const handlePublish = (environment: string, options: any) => {
    console.log('Publishing to:', environment, 'with options:', options);
  };

  const handleSelectTemplate = (template: any) => {
    console.log('Selected template:', template);
    // Here you would load the template into the builder
    setCurrentMode('builder');
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Enterprise Header */}
      <div className="h-12 bg-card border-b flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          {/* Logo/Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg">BuilderPro</span>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={currentMode === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setCurrentMode('dashboard')}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
            <Button
              variant={currentMode === 'builder' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setCurrentMode('builder')}
            >
              <Home className="h-4 w-4 mr-2" />
              Builder
            </Button>
          </div>

          {/* Site Switcher */}
          {currentMode === 'builder' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span className="font-medium">{currentSite?.name}</span>
                  <Badge variant="outline" className={
                    currentSite?.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }>
                    {currentSite?.status}
                  </Badge>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {sites.map(site => (
                  <DropdownMenuItem 
                    key={site.id} 
                    onClick={() => setCurrentSiteId(site.id)}
                    className={currentSiteId === site.id ? 'bg-accent' : ''}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <Globe className="h-4 w-4" />
                      <div className="flex-1">
                        <div className="font-medium">{site.name}</div>
                        <div className="text-xs text-muted-foreground">{site.domain}</div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {site.status}
                      </Badge>
                    </div>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsSiteManagerOpen(true)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Sites
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Language Switcher */}
          {currentMode === 'builder' && (
            <Select value={currentLanguage} onValueChange={setCurrentLanguage}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currentSite?.languages.map(lang => (
                  <SelectItem key={lang} value={lang}>
                    <div className="flex items-center gap-2">
                      <Languages className="h-4 w-4" />
                      {lang.toUpperCase()}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Enterprise Feature Buttons */}
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsTemplateMarketplaceOpen(true)}
            title="Templates"
          >
            <Palette className="h-4 w-4" />
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsAPIManagerOpen(true)}
            title="API & Integrations"
          >
            <Key className="h-4 w-4" />
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsBillingManagerOpen(true)}
            title="Billing"
          >
            <CreditCard className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsLocalizationManagerOpen(true)}
            title="Localization"
          >
            <Languages className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsPublishingManagerOpen(true)}
            title="Publishing"
          >
            <Rocket className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsUserManagerOpen(true)}
            title="Users"
          >
            <Users className="h-4 w-4" />
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setIsEcommerceManagerOpen(true)}
            title="Ecommerce"
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>

          {/* Organization & User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left hidden lg:block">
                  <div className="text-sm font-medium">{currentUser.name}</div>
                  <div className="text-xs text-muted-foreground">{currentOrganization.name}</div>
                </div>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setIsOrganizationManagerOpen(true)}>
                <Building2 className="h-4 w-4 mr-2" />
                Organization Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsBillingManagerOpen(true)}>
                <CreditCard className="h-4 w-4 mr-2" />
                Billing & Plans
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsAPIManagerOpen(true)}>
                <Key className="h-4 w-4 mr-2" />
                API & Webhooks
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="h-4 w-4 mr-2" />
                Account Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsUserManagerOpen(true)}>
                <Users className="h-4 w-4 mr-2" />
                User Management
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content Area */}
      {currentMode === 'dashboard' ? (
        // Dashboard Mode
        <div className="flex-1">
          <Dashboard 
            currentUser={currentUser} 
            currentOrganization={currentOrganization}
          />
        </div>
      ) : (
        // Builder Mode
        <div className="flex-1 flex flex-col">
          {/* Toolbar */}
          <Toolbar
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            onUndo={handleUndo}
            onRedo={handleRedo}
            isCodeEditorVisible={isCodeEditorVisible}
            onToggleCodeEditor={() => setIsCodeEditorVisible(!isCodeEditorVisible)}
            currentView={currentView}
            onViewChange={setCurrentView}
            onPreview={handlePreview}
            onSave={handleSave}
            onExport={handleExport}
            onZipDownload={handleZipDownload}
            onOpenMediaGallery={() => setIsEnhancedMediaManagerOpen(true)}
            onOpenFontSelector={() => setIsFontSelectorOpen(true)}
            onOpenIconLibrary={() => setIsIconLibraryOpen(true)}
            onOpenThemeEditor={() => setIsThemeEditorOpen(true)}
          />

          {/* Element Breadcrumb */}
          <ElementBreadcrumb
            selectedElementId={selectedElementId}
            elementHierarchy={elementHierarchy}
            onElementSelect={handleElementSelect}
            onElementHover={handleElementHover}
          />

          {/* Main Content */}
          <div className="flex-1 flex">
            <ResizablePanelGroup direction="horizontal" className="h-full">
              {/* Component Library */}
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
                <ComponentLibrary onDragStart={handleDragStart} />
              </ResizablePanel>

              <ResizableHandle />

              {/* Canvas Area */}
              <ResizablePanel defaultSize={60} minSize={40}>
                <div className="h-full flex flex-col">
                  <div className="flex-1" style={getCanvasStyle()}>
                    <VisualCanvas
                      elements={elements}
                      onElementsChange={handleElementsChange}
                      onElementSelect={handleElementSelect}
                      selectedElementId={selectedElementId}
                      hoveredElementId={hoveredElementId}
                    />
                  </div>
                  
                  {/* Code Editor */}
                  {isCodeEditorVisible && (
                    <CodeEditor
                      htmlCode={generateHTMLFromElements()}
                      onCodeChange={handleCodeChange}
                      isVisible={isCodeEditorVisible}
                    />
                  )}
                </div>
              </ResizablePanel>

              <ResizableHandle />

              {/* File Manager */}
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
                <FileManager
                  onSelectFile={handleFileSelect}
                  selectedFileId={selectedFileId}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </div>
      )}

      {/* Modals */}
      <MediaGallery
        isOpen={isMediaGalleryOpen}
        onClose={() => setIsMediaGalleryOpen(false)}
        onSelectMedia={handleMediaSelect}
      />

      <FontSelector
        isOpen={isFontSelectorOpen}
        onClose={() => setIsFontSelectorOpen(false)}
        onSelectFont={handleFontSelect}
        selectedFont={currentTheme.typography.fontFamily}
      />

      <IconLibrary
        isOpen={isIconLibraryOpen}
        onClose={() => setIsIconLibraryOpen(false)}
        onSelectIcon={handleIconSelect}
      />

      <ThemeEditor
        isOpen={isThemeEditorOpen}
        onClose={() => setIsThemeEditorOpen(false)}
        onThemeChange={setCurrentTheme}
        currentTheme={currentTheme}
      />

      {/* Enterprise Modals */}
      <SiteManager
        isOpen={isSiteManagerOpen}
        onClose={() => setIsSiteManagerOpen(false)}
        currentSiteId={currentSiteId}
        onSiteSelect={setCurrentSiteId}
        onSiteCreate={handleSiteCreate}
      />

      <LocalizationManager
        isOpen={isLocalizationManagerOpen}
        onClose={() => setIsLocalizationManagerOpen(false)}
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        siteId={currentSiteId}
      />

      <PublishingManager
        isOpen={isPublishingManagerOpen}
        onClose={() => setIsPublishingManagerOpen(false)}
        siteId={currentSiteId}
        onPublish={handlePublish}
      />

      <UserManager
        isOpen={isUserManagerOpen}
        onClose={() => setIsUserManagerOpen(false)}
        currentUser={currentUser}
        onUserInvite={handleUserInvite}
        onUserUpdate={handleUserUpdate}
      />

      <EnhancedMediaManager
        isOpen={isEnhancedMediaManagerOpen}
        onClose={() => setIsEnhancedMediaManagerOpen(false)}
        onSelectMedia={handleMediaSelect}
        siteId={currentSiteId}
      />

      <EcommerceManager
        isOpen={isEcommerceManagerOpen}
        onClose={() => setIsEcommerceManagerOpen(false)}
        siteId={currentSiteId}
      />

      <OrganizationManager
        isOpen={isOrganizationManagerOpen}
        onClose={() => setIsOrganizationManagerOpen(false)}
        currentOrganization={currentOrganization}
      />

      <BillingManager
        isOpen={isBillingManagerOpen}
        onClose={() => setIsBillingManagerOpen(false)}
        organizationId={currentOrganization.id}
      />

      <APIManager
        isOpen={isAPIManagerOpen}
        onClose={() => setIsAPIManagerOpen(false)}
        organizationId={currentOrganization.id}
      />

      <TemplateMarketplace
        isOpen={isTemplateMarketplaceOpen}
        onClose={() => setIsTemplateMarketplaceOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />
    </div>
  );
}