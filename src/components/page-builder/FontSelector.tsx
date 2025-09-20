import { useState, useEffect } from 'react';
import { Search, Type, Download } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';

interface GoogleFont {
  family: string;
  variants: string[];
  category: string;
  popularity: number;
}

interface FontSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFont: (font: GoogleFont) => void;
  selectedFont?: string;
}

// Popular Google Fonts (in real app, this would come from Google Fonts API)
const popularGoogleFonts: GoogleFont[] = [
  { family: 'Inter', variants: ['400', '500', '600', '700'], category: 'sans-serif', popularity: 100 },
  { family: 'Roboto', variants: ['300', '400', '500', '700'], category: 'sans-serif', popularity: 95 },
  { family: 'Open Sans', variants: ['400', '600', '700'], category: 'sans-serif', popularity: 90 },
  { family: 'Lato', variants: ['400', '700'], category: 'sans-serif', popularity: 85 },
  { family: 'Montserrat', variants: ['400', '500', '600', '700'], category: 'sans-serif', popularity: 80 },
  { family: 'Poppins', variants: ['400', '500', '600', '700'], category: 'sans-serif', popularity: 75 },
  { family: 'Source Sans Pro', variants: ['400', '600', '700'], category: 'sans-serif', popularity: 70 },
  { family: 'Nunito', variants: ['400', '600', '700'], category: 'sans-serif', popularity: 65 },
  { family: 'PT Sans', variants: ['400', '700'], category: 'sans-serif', popularity: 60 },
  { family: 'Ubuntu', variants: ['400', '500', '700'], category: 'sans-serif', popularity: 55 },
  
  // Serif fonts
  { family: 'Playfair Display', variants: ['400', '700'], category: 'serif', popularity: 50 },
  { family: 'Merriweather', variants: ['400', '700'], category: 'serif', popularity: 45 },
  { family: 'Lora', variants: ['400', '600', '700'], category: 'serif', popularity: 40 },
  { family: 'PT Serif', variants: ['400', '700'], category: 'serif', popularity: 35 },
  { family: 'Crimson Text', variants: ['400', '600', '700'], category: 'serif', popularity: 30 },
  
  // Display fonts
  { family: 'Oswald', variants: ['400', '500', '600', '700'], category: 'display', popularity: 25 },
  { family: 'Raleway', variants: ['400', '500', '600', '700'], category: 'display', popularity: 20 },
  { family: 'Anton', variants: ['400'], category: 'display', popularity: 15 },
  { family: 'Bebas Neue', variants: ['400'], category: 'display', popularity: 10 },
  
  // Monospace fonts
  { family: 'Fira Code', variants: ['400', '500', '600'], category: 'monospace', popularity: 5 },
  { family: 'JetBrains Mono', variants: ['400', '500', '700'], category: 'monospace', popularity: 4 },
  { family: 'Source Code Pro', variants: ['400', '600'], category: 'monospace', popularity: 3 },
  { family: 'Space Mono', variants: ['400', '700'], category: 'monospace', popularity: 2 },
];

export function FontSelector({ isOpen, onClose, onSelectFont, selectedFont }: FontSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedVariants, setSelectedVariants] = useState<string[]>(['400']);
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());

  const filteredFonts = popularGoogleFonts.filter(font => {
    const matchesSearch = font.family.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || font.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => b.popularity - a.popularity);

  const loadGoogleFont = (fontFamily: string, variants: string[] = ['400']) => {
    if (loadedFonts.has(fontFamily)) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(' ', '+')}:wght@${variants.join(';')}&display=swap`;
    document.head.appendChild(link);
    
    setLoadedFonts(prev => new Set([...prev, fontFamily]));
  };

  const handleFontSelect = (font: GoogleFont) => {
    loadGoogleFont(font.family, selectedVariants);
    onSelectFont(font);
  };

  const previewText = "The quick brown fox jumps over the lazy dog";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Google Fonts</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filters */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search fonts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="sans-serif">Sans Serif</SelectItem>
                <SelectItem value="serif">Serif</SelectItem>
                <SelectItem value="display">Display</SelectItem>
                <SelectItem value="monospace">Monospace</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Font Weight Selection */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Font Weights:</span>
            {['400', '500', '600', '700'].map(weight => (
              <label key={weight} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={selectedVariants.includes(weight)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedVariants([...selectedVariants, weight]);
                    } else {
                      setSelectedVariants(selectedVariants.filter(v => v !== weight));
                    }
                  }}
                />
                {weight === '400' ? 'Regular' : weight === '700' ? 'Bold' : weight}
              </label>
            ))}
          </div>

          {/* Font List */}
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {filteredFonts.map(font => (
                <div
                  key={font.family}
                  className={`border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors ${
                    selectedFont === font.family ? 'bg-accent border-primary' : ''
                  }`}
                  onClick={() => handleFontSelect(font)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Type className="h-4 w-4" />
                      <div>
                        <h4 className="font-medium">{font.family}</h4>
                        <p className="text-xs text-muted-foreground capitalize">{font.category}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        loadGoogleFont(font.family, selectedVariants);
                      }}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Load
                    </Button>
                  </div>
                  
                  <div
                    className="text-lg"
                    style={{ fontFamily: loadedFonts.has(font.family) ? font.family : 'inherit' }}
                  >
                    {previewText}
                  </div>
                  
                  <div className="mt-2 text-xs text-muted-foreground">
                    Available weights: {font.variants.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Font Loading Instructions */}
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
            <p className="font-medium mb-1">Google Fonts Integration:</p>
            <p>Selected fonts will be automatically loaded from Google Fonts CDN. The following link will be added to your page:</p>
            <code className="text-xs bg-background p-1 rounded mt-1 block">
              {'<link href="https://fonts.googleapis.com/css2?family=FontName:wght@400;700&display=swap" rel="stylesheet">'}
            </code>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}