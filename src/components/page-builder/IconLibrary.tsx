import { useState } from 'react';
import { Search, Copy, Download } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import * as LucideIcons from 'lucide-react';

interface IconItem {
  name: string;
  component: React.ComponentType<any>;
  category: string;
  tags: string[];
}

interface IconLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIcon: (iconName: string, iconSvg: string) => void;
}

// Get all Lucide icons
const getLucideIcons = (): IconItem[] => {
  const icons: IconItem[] = [];
  
  // Categories for better organization
  const categories = {
    'general': ['Home', 'Search', 'Settings', 'User', 'Bell', 'Heart', 'Star', 'Check'],
    'arrows': ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ChevronUp', 'ChevronDown'],
    'media': ['Play', 'Pause', 'Stop', 'Volume2', 'Image', 'Video', 'Camera', 'Music'],
    'communication': ['Mail', 'Phone', 'MessageCircle', 'Send', 'Users', 'UserPlus'],
    'file': ['File', 'Folder', 'Download', 'Upload', 'Save', 'Copy', 'Trash2'],
    'edit': ['Edit', 'Plus', 'Minus', 'X', 'MoreHorizontal', 'MoreVertical'],
    'business': ['Calendar', 'Clock', 'MapPin', 'Building', 'Briefcase', 'TrendingUp'],
    'social': ['Share', 'ThumbsUp', 'MessageSquare', 'Bookmark', 'Tag', 'Link'],
    'shopping': ['ShoppingCart', 'CreditCard', 'Package', 'Truck', 'Store', 'Gift'],
    'tech': ['Smartphone', 'Monitor', 'Wifi', 'Database', 'Code', 'Terminal']
  };

  Object.entries(categories).forEach(([category, iconNames]) => {
    iconNames.forEach(iconName => {
      const IconComponent = (LucideIcons as any)[iconName];
      if (IconComponent) {
        icons.push({
          name: iconName,
          component: IconComponent,
          category,
          tags: [iconName.toLowerCase(), category]
        });
      }
    });
  });

  return icons;
};

// Custom SVG icons for common use cases
const customSvgIcons = [
  {
    name: 'Logo',
    category: 'branding',
    svg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="currentColor"/><text x="50" y="60" text-anchor="middle" fill="white" font-size="30">L</text></svg>'
  },
  {
    name: 'Hamburger Menu',
    category: 'navigation',
    svg: '<svg viewBox="0 0 24 24"><path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  },
  {
    name: 'Close X',
    category: 'navigation',
    svg: '<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  },
  {
    name: 'Arrow Right',
    category: 'arrows',
    svg: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    name: 'Check Mark',
    category: 'general',
    svg: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  }
];

export function IconLibrary({ isOpen, onClose, onSelectIcon }: IconLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('lucide');

  const lucideIcons = getLucideIcons();
  
  const categories = [...new Set(lucideIcons.map(icon => icon.category))];

  const filteredLucideIcons = lucideIcons.filter(icon => {
    const matchesSearch = icon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         icon.tags.some(tag => tag.includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || icon.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredCustomIcons = customSvgIcons.filter(icon => {
    const matchesSearch = icon.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || icon.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleLucideIconSelect = (icon: IconItem) => {
    // Generate proper SVG string from Lucide icon component
    // We'll create a temporary element to get the actual SVG
    const tempDiv = document.createElement('div');
    const IconComponent = icon.component;
    
    // Since we can't easily render React components to strings in this context,
    // we'll use a simplified approach with known Lucide SVG paths
    const commonIconPaths: Record<string, string> = {
      'Home': 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
      'Search': 'm11 11 2.5 2.5m0 0a9 9 0 1 1-12.728 0 9 9 0 0 1 12.728 0z',
      'User': 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
      'Heart': 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
      'Star': 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
      'ArrowRight': 'M5 12h14m-7-7l7 7-7 7',
      'Plus': 'M12 5v14m-7-7h14',
      'Check': 'M20 6L9 17l-5-5'
    };
    
    const path = commonIconPaths[icon.name] || 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';
    
    const svgString = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6">
      <path d="${path}" />
    </svg>`;
    
    onSelectIcon(icon.name, svgString);
  };

  const handleCustomIconSelect = (icon: typeof customSvgIcons[0]) => {
    onSelectIcon(icon.name, icon.svg);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Icon Library</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search icons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={selectedCategory === 'all' ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory('all')}
            >
              All
            </Badge>
            {categories.map(category => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "secondary"}
                className="cursor-pointer capitalize"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="lucide">Lucide Icons ({filteredLucideIcons.length})</TabsTrigger>
              <TabsTrigger value="custom">Custom SVG ({filteredCustomIcons.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="lucide">
              <ScrollArea className="h-96">
                <div className="grid grid-cols-6 gap-4">
                  {filteredLucideIcons.map(icon => {
                    const IconComponent = icon.component;
                    return (
                      <div
                        key={icon.name}
                        className="flex flex-col items-center p-3 rounded-lg border hover:bg-accent cursor-pointer group"
                        onClick={() => handleLucideIconSelect(icon)}
                      >
                        <IconComponent className="h-8 w-8 mb-2" />
                        <span className="text-xs text-center">{icon.name}</span>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 mt-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(icon.name);
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="custom">
              <ScrollArea className="h-96">
                <div className="grid grid-cols-6 gap-4">
                  {filteredCustomIcons.map(icon => (
                    <div
                      key={icon.name}
                      className="flex flex-col items-center p-3 rounded-lg border hover:bg-accent cursor-pointer group"
                      onClick={() => handleCustomIconSelect(icon)}
                    >
                      <div
                        className="h-8 w-8 mb-2"
                        dangerouslySetInnerHTML={{ __html: icon.svg }}
                      />
                      <span className="text-xs text-center">{icon.name}</span>
                      <div className="opacity-0 group-hover:opacity-100 flex gap-1 mt-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(icon.svg);
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          {/* Usage Instructions */}
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
            <p className="font-medium mb-1">How to use icons:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Click an icon to add it to your page</li>
              <li>Lucide icons are imported from the lucide-react library</li>
              <li>Custom SVG icons can be styled with CSS</li>
              <li>Use currentColor in SVG to inherit text color</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}