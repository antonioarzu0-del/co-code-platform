import { useState, useEffect } from 'react';
import { Palette, Type, Monitor, Smartphone, Tablet, Download, Upload, RotateCcw } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Slider } from '../ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';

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

interface ThemeEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onThemeChange: (theme: ThemeConfig) => void;
  currentTheme: ThemeConfig;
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

const colorPresets = [
  { name: 'Default', colors: defaultTheme.colors },
  { name: 'Blue Ocean', colors: { primary: '#1e40af', secondary: '#dbeafe', accent: '#bfdbfe', background: '#ffffff', foreground: '#1e3a8a', muted: '#f1f5f9', destructive: '#dc2626' } },
  { name: 'Forest Green', colors: { primary: '#166534', secondary: '#dcfce7', accent: '#bbf7d0', background: '#ffffff', foreground: '#14532d', muted: '#f0fdf4', destructive: '#dc2626' } },
  { name: 'Purple Dream', colors: { primary: '#7c3aed', secondary: '#ede9fe', accent: '#ddd6fe', background: '#ffffff', foreground: '#581c87', muted: '#faf5ff', destructive: '#dc2626' } },
  { name: 'Sunset Orange', colors: { primary: '#ea580c', secondary: '#fed7aa', accent: '#fdba74', background: '#ffffff', foreground: '#c2410c', muted: '#fff7ed', destructive: '#dc2626' } },
  { name: 'Dark Mode', colors: { primary: '#f8fafc', secondary: '#374151', accent: '#4b5563', background: '#111827', foreground: '#f9fafb', muted: '#374151', destructive: '#ef4444' } },
];

const fontFamilies = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 
  'Source Sans Pro', 'Nunito', 'PT Sans', 'Ubuntu', 'Playfair Display', 
  'Merriweather', 'Lora', 'Georgia', 'Times New Roman', 'Arial', 'Helvetica'
];

export function ThemeEditor({ isOpen, onClose, onThemeChange, currentTheme }: ThemeEditorProps) {
  const [theme, setTheme] = useState<ThemeConfig>(currentTheme);
  const [activeTab, setActiveTab] = useState('colors');

  useEffect(() => {
    setTheme(currentTheme);
  }, [currentTheme]);

  const updateTheme = (updates: Partial<ThemeConfig>) => {
    const newTheme = { ...theme, ...updates };
    setTheme(newTheme);
    onThemeChange(newTheme);
  };

  const updateColors = (colors: Partial<ThemeConfig['colors']>) => {
    updateTheme({ colors: { ...theme.colors, ...colors } });
  };

  const updateTypography = (typography: Partial<ThemeConfig['typography']>) => {
    updateTheme({ typography: { ...theme.typography, ...typography } });
  };

  const updateSpacing = (spacing: Partial<ThemeConfig['spacing']>) => {
    updateTheme({ spacing: { ...theme.spacing, ...spacing } });
  };

  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    updateColors(preset.colors);
  };

  const resetToDefault = () => {
    setTheme(defaultTheme);
    onThemeChange(defaultTheme);
  };

  const exportTheme = () => {
    const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'theme-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importTheme = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedTheme = JSON.parse(e.target?.result as string);
        setTheme(importedTheme);
        onThemeChange(importedTheme);
      } catch (error) {
        console.error('Failed to import theme:', error);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const generateCSS = () => {
    return `:root {
  /* Colors */
  --primary: ${theme.colors.primary};
  --secondary: ${theme.colors.secondary};
  --accent: ${theme.colors.accent};
  --background: ${theme.colors.background};
  --foreground: ${theme.colors.foreground};
  --muted: ${theme.colors.muted};
  --destructive: ${theme.colors.destructive};
  
  /* Typography */
  --font-family: '${theme.typography.fontFamily}', sans-serif;
  --font-size: ${theme.typography.fontSize}px;
  --line-height: ${theme.typography.lineHeight};
  --text-h1: ${theme.typography.h1Size}px;
  --text-h2: ${theme.typography.h2Size}px;
  --text-h3: ${theme.typography.h3Size}px;
  --text-h4: ${theme.typography.h4Size}px;
  --text-base: ${theme.typography.pSize}px;
  
  /* Spacing */
  --spacing-unit: ${theme.spacing.baseUnit}px;
  --container-max-width: ${theme.spacing.containerMaxWidth}px;
  --border-radius: ${theme.spacing.borderRadius}px;
}

body {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: var(--line-height);
  color: var(--foreground);
  background-color: var(--background);
}

h1 { font-size: var(--text-h1); }
h2 { font-size: var(--text-h2); }
h3 { font-size: var(--text-h3); }
h4 { font-size: var(--text-h4); }
p { font-size: var(--text-base); }`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Theme Editor
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-4">
          <div className="flex-1">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="colors">Colors</TabsTrigger>
                <TabsTrigger value="typography">Typography</TabsTrigger>
                <TabsTrigger value="spacing">Spacing</TabsTrigger>
              </TabsList>

              <TabsContent value="colors" className="space-y-4">
                {/* Color Presets */}
                <div>
                  <Label className="text-sm font-medium mb-2 block">Color Presets</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {colorPresets.map(preset => (
                      <Button
                        key={preset.name}
                        variant="outline"
                        size="sm"
                        onClick={() => applyColorPreset(preset)}
                        className="h-auto p-2"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            <div className="w-3 h-3 rounded" style={{ backgroundColor: preset.colors.primary }} />
                            <div className="w-3 h-3 rounded" style={{ backgroundColor: preset.colors.secondary }} />
                            <div className="w-3 h-3 rounded" style={{ backgroundColor: preset.colors.accent }} />
                          </div>
                          <span className="text-xs">{preset.name}</span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Individual Colors */}
                <div className="space-y-3">
                  {Object.entries(theme.colors).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-3">
                      <Label className="w-20 text-sm capitalize">{key}</Label>
                      <Input
                        type="color"
                        value={value}
                        onChange={(e) => updateColors({ [key]: e.target.value })}
                        className="w-16 h-8 p-1"
                      />
                      <Input
                        value={value}
                        onChange={(e) => updateColors({ [key]: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="typography" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="font-family">Font Family</Label>
                    <Select
                      value={theme.typography.fontFamily}
                      onValueChange={(value) => updateTypography({ fontFamily: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fontFamilies.map(font => (
                          <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                            {font}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Base Font Size: {theme.typography.fontSize}px</Label>
                    <Slider
                      value={[theme.typography.fontSize]}
                      onValueChange={([value]) => updateTypography({ fontSize: value })}
                      min={12}
                      max={24}
                      step={1}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label>Line Height: {theme.typography.lineHeight}</Label>
                    <Slider
                      value={[theme.typography.lineHeight]}
                      onValueChange={([value]) => updateTypography({ lineHeight: value })}
                      min={1}
                      max={2}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>

                  <Separator />

                  {/* Heading Sizes */}
                  {['h1Size', 'h2Size', 'h3Size', 'h4Size', 'pSize'].map(sizeKey => (
                    <div key={sizeKey}>
                      <Label>{sizeKey.replace('Size', '').toUpperCase()} Size: {theme.typography[sizeKey as keyof ThemeConfig['typography']]}px</Label>
                      <Slider
                        value={[theme.typography[sizeKey as keyof ThemeConfig['typography']] as number]}
                        onValueChange={([value]) => updateTypography({ [sizeKey]: value })}
                        min={12}
                        max={48}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="spacing" className="space-y-4">
                <div>
                  <Label>Base Spacing Unit: {theme.spacing.baseUnit}px</Label>
                  <Slider
                    value={[theme.spacing.baseUnit]}
                    onValueChange={([value]) => updateSpacing({ baseUnit: value })}
                    min={2}
                    max={12}
                    step={1}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Container Max Width: {theme.spacing.containerMaxWidth}px</Label>
                  <Slider
                    value={[theme.spacing.containerMaxWidth]}
                    onValueChange={([value]) => updateSpacing({ containerMaxWidth: value })}
                    min={800}
                    max={1600}
                    step={50}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>Border Radius: {theme.spacing.borderRadius}px</Label>
                  <Slider
                    value={[theme.spacing.borderRadius]}
                    onValueChange={([value]) => updateSpacing({ borderRadius: value })}
                    min={0}
                    max={20}
                    step={1}
                    className="mt-2"
                  />
                </div>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-6">
              <Button variant="outline" onClick={resetToDefault}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button variant="outline" onClick={exportTheme}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={importTheme}
                className="hidden"
                id="import-theme"
              />
              <Button variant="outline" asChild>
                <label htmlFor="import-theme" className="cursor-pointer">
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </label>
              </Button>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="w-80 border-l pl-4">
            <h3 className="font-medium mb-4">Live Preview</h3>
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor: theme.colors.background,
                color: theme.colors.foreground,
                fontFamily: theme.typography.fontFamily,
                fontSize: theme.typography.fontSize,
                lineHeight: theme.typography.lineHeight,
                borderRadius: theme.spacing.borderRadius,
              }}
            >
              <h1 style={{ fontSize: theme.typography.h1Size, marginBottom: theme.spacing.baseUnit * 2 }}>
                Heading 1
              </h1>
              <h2 style={{ fontSize: theme.typography.h2Size, marginBottom: theme.spacing.baseUnit * 2 }}>
                Heading 2
              </h2>
              <p style={{ fontSize: theme.typography.pSize, marginBottom: theme.spacing.baseUnit * 2 }}>
                This is a paragraph with the current theme settings applied.
              </p>
              <Button
                style={{
                  backgroundColor: theme.colors.primary,
                  color: theme.colors.background,
                  borderRadius: theme.spacing.borderRadius,
                  padding: `${theme.spacing.baseUnit * 2}px ${theme.spacing.baseUnit * 4}px`,
                }}
              >
                Button
              </Button>
            </div>

            {/* Generated CSS */}
            <div className="mt-4">
              <h4 className="font-medium mb-2">Generated CSS</h4>
              <textarea
                value={generateCSS()}
                readOnly
                className="w-full h-32 text-xs font-mono bg-muted p-2 rounded resize-none"
              />
              <Button
                size="sm"
                variant="outline"
                className="mt-2 w-full"
                onClick={() => navigator.clipboard.writeText(generateCSS())}
              >
                Copy CSS
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}