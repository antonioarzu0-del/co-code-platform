import { useState } from 'react';
import { ChevronRight, Eye, Layers } from 'lucide-react';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';

interface ElementHierarchy {
  id: string;
  tag: string;
  className?: string;
  children: ElementHierarchy[];
  parentId?: string;
}

interface ElementBreadcrumbProps {
  selectedElementId: string | null;
  elementHierarchy: ElementHierarchy[];
  onElementSelect: (elementId: string) => void;
  onElementHover: (elementId: string | null) => void;
}

export function ElementBreadcrumb({ 
  selectedElementId, 
  elementHierarchy, 
  onElementSelect, 
  onElementHover 
}: ElementBreadcrumbProps) {
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);

  // Find element by ID in hierarchy
  const findElement = (elements: ElementHierarchy[], id: string): ElementHierarchy | null => {
    for (const element of elements) {
      if (element.id === id) return element;
      const found = findElement(element.children, id);
      if (found) return found;
    }
    return null;
  };

  // Get breadcrumb path for selected element
  const getBreadcrumbPath = (elementId: string): ElementHierarchy[] => {
    const path: ElementHierarchy[] = [];
    
    const findPath = (elements: ElementHierarchy[], targetId: string, currentPath: ElementHierarchy[]): boolean => {
      for (const element of elements) {
        const newPath = [...currentPath, element];
        
        if (element.id === targetId) {
          path.push(...newPath);
          return true;
        }
        
        if (findPath(element.children, targetId, newPath)) {
          return true;
        }
      }
      return false;
    };
    
    findPath(elementHierarchy, elementId, []);
    return path;
  };

  // Render hierarchy tree
  const renderHierarchyTree = (elements: ElementHierarchy[], level = 0): React.ReactNode => {
    return elements.map(element => (
      <div key={element.id}>
        <div
          className={`flex items-center gap-2 py-1 px-2 rounded cursor-pointer text-sm transition-colors ${
            selectedElementId === element.id 
              ? 'bg-primary text-primary-foreground' 
              : hoveredElementId === element.id
              ? 'bg-accent'
              : 'hover:bg-muted'
          }`}
          style={{ paddingLeft: `${(level * 16) + 8}px` }}
          onClick={() => onElementSelect(element.id)}
          onMouseEnter={() => {
            setHoveredElementId(element.id);
            onElementHover(element.id);
          }}
          onMouseLeave={() => {
            setHoveredElementId(null);
            onElementHover(null);
          }}
        >
          <span className="font-mono text-xs bg-muted px-1 rounded">
            {element.tag}
          </span>
          {element.className && (
            <span className="text-xs text-muted-foreground">
              .{element.className.split(' ')[0]}
            </span>
          )}
          <span className="text-xs text-muted-foreground">
            #{element.id}
          </span>
        </div>
        {element.children.length > 0 && renderHierarchyTree(element.children, level + 1)}
      </div>
    ));
  };

  const breadcrumbPath = selectedElementId ? getBreadcrumbPath(selectedElementId) : [];

  return (
    <div className="bg-card border-b">
      {/* Breadcrumb Navigation */}
      {breadcrumbPath.length > 0 && (
        <div className="flex items-center gap-1 px-4 py-2 text-sm border-b">
          <Layers className="h-4 w-4 text-muted-foreground" />
          {breadcrumbPath.map((element, index) => (
            <div key={element.id} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 font-mono text-xs"
                onClick={() => onElementSelect(element.id)}
                onMouseEnter={() => onElementHover(element.id)}
                onMouseLeave={() => onElementHover(null)}
              >
                {element.tag}
                {element.className && (
                  <span className="ml-1 text-muted-foreground">
                    .{element.className.split(' ')[0]}
                  </span>
                )}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Element Hierarchy Tree */}
      <div className="max-h-48 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2 text-sm font-medium border-b bg-muted/50">
          <Layers className="h-4 w-4" />
          Element Hierarchy
          <Button variant="ghost" size="sm" className="ml-auto h-6 px-2">
            <Eye className="h-3 w-3" />
          </Button>
        </div>
        <ScrollArea className="max-h-32">
          <div className="p-2">
            {elementHierarchy.length > 0 ? (
              renderHierarchyTree(elementHierarchy)
            ) : (
              <div className="text-xs text-muted-foreground text-center py-4">
                No elements on canvas
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}