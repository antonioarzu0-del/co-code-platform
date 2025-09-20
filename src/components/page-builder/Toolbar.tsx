import { Undo, Redo, Eye, Code, Save, Download, Upload, Settings, Smartphone, Monitor, Tablet, Image, Type, Shapes, Palette, Package } from 'lucide-react';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { Badge } from '../ui/badge';

interface ToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isCodeEditorVisible: boolean;
  onToggleCodeEditor: () => void;
  currentView: 'desktop' | 'tablet' | 'mobile';
  onViewChange: (view: 'desktop' | 'tablet' | 'mobile') => void;
  onPreview: () => void;
  onSave: () => void;
  onExport: () => void;
  onZipDownload?: () => void;
  onOpenMediaGallery?: () => void;
  onOpenFontSelector?: () => void;
  onOpenIconLibrary?: () => void;
  onOpenThemeEditor?: () => void;
}

export function Toolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isCodeEditorVisible,
  onToggleCodeEditor,
  currentView,
  onViewChange,
  onPreview,
  onSave,
  onExport,
  onZipDownload,
  onOpenMediaGallery,
  onOpenFontSelector,
  onOpenIconLibrary,
  onOpenThemeEditor,
}: ToolbarProps) {
  return (
    <div className="h-12 bg-card border-b flex items-center justify-between px-4">
      <div className="flex items-center gap-2">
        {/* Undo/Redo */}
        <Button
          size="sm"
          variant="ghost"
          onClick={onUndo}
          disabled={!canUndo}
          className="h-8"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onRedo}
          disabled={!canRedo}
          className="h-8"
        >
          <Redo className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        {/* Design Tools */}
        <Button
          size="sm"
          variant="ghost"
          onClick={onOpenMediaGallery}
          className="h-8"
          title="Media Gallery"
        >
          <Image className="h-4 w-4" />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={onOpenFontSelector}
          className="h-8"
          title="Google Fonts"
        >
          <Type className="h-4 w-4" />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={onOpenIconLibrary}
          className="h-8"
          title="Icon Library"
        >
          <Shapes className="h-4 w-4" />
        </Button>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={onOpenThemeEditor}
          className="h-8"
          title="Theme Editor"
        >
          <Palette className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        {/* View Controls */}
        <div className="flex items-center gap-1 bg-muted p-1 rounded">
          <Button
            size="sm"
            variant={currentView === 'desktop' ? 'default' : 'ghost'}
            onClick={() => onViewChange('desktop')}
            className="h-6 px-2"
          >
            <Monitor className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant={currentView === 'tablet' ? 'default' : 'ghost'}
            onClick={() => onViewChange('tablet')}
            className="h-6 px-2"
          >
            <Tablet className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant={currentView === 'mobile' ? 'default' : 'ghost'}
            onClick={() => onViewChange('mobile')}
            className="h-6 px-2"
          >
            <Smartphone className="h-3 w-3" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Code Editor Toggle */}
        <Button
          size="sm"
          variant={isCodeEditorVisible ? 'default' : 'ghost'}
          onClick={onToggleCodeEditor}
          className="h-8"
        >
          <Code className="h-4 w-4 mr-2" />
          Code
        </Button>
      </div>

      <div className="flex items-center gap-2">
        {/* Action Buttons */}
        <Button size="sm" variant="ghost" onClick={onPreview} className="h-8">
          <Eye className="h-4 w-4 mr-2" />
          Preview
        </Button>
        
        <Button size="sm" variant="ghost" onClick={onSave} className="h-8">
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>

        <Button size="sm" variant="outline" onClick={onExport} className="h-8">
          <Download className="h-4 w-4 mr-2" />
          Export HTML
        </Button>

        {onZipDownload && (
          <Button size="sm" variant="outline" onClick={onZipDownload} className="h-8">
            <Package className="h-4 w-4 mr-2" />
            Download ZIP
          </Button>
        )}

        <Separator orientation="vertical" className="h-6" />

        <Button size="sm" variant="ghost" className="h-8">
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}