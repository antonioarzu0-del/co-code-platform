import { useState, useRef } from 'react';
import { Trash2, Edit, Copy, Move, Play, Pause } from 'lucide-react';
import { Button } from '../ui/button';

interface CanvasElement {
  id: string;
  html: string;
  x: number;
  y: number;
  width: number;
  height: number;
  selected?: boolean;
  type?: 'text' | 'image' | 'video' | 'iframe' | 'container';
  animation?: {
    type: 'fadeIn' | 'slideInLeft' | 'slideInRight' | 'slideInUp' | 'slideInDown' | 'zoomIn' | 'rotateIn';
    duration: number;
    delay: number;
  };
}

interface VisualCanvasProps {
  elements: CanvasElement[];
  onElementsChange: (elements: CanvasElement[]) => void;
  onElementSelect: (elementId: string | null) => void;
  selectedElementId: string | null;
  hoveredElementId?: string | null;
}

export function VisualCanvas({ 
  elements, 
  onElementsChange, 
  onElementSelect, 
  selectedElementId,
  hoveredElementId 
}: VisualCanvasProps) {
  const [draggedElement, setDraggedElement] = useState<string | null>(null);
  const [resizingElement, setResizingElement] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [isDragOver, setIsDragOver] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const x = e.clientX - canvasRect.left;
    const y = e.clientY - canvasRect.top;

    try {
      // Try multiple ways to get the drag data
      let dataTransfer = e.dataTransfer.getData('application/json');
      
      if (!dataTransfer) {
        dataTransfer = e.dataTransfer.getData('text/plain');
      }
      
      if (!dataTransfer && (window as any).draggedComponentData) {
        dataTransfer = (window as any).draggedComponentData;
      }
      
      if (!dataTransfer) {
        console.warn('No drag data found');
        return;
      }
      
      const componentData = JSON.parse(dataTransfer);
      
      const newElement: CanvasElement = {
        id: Date.now().toString(),
        html: componentData.html,
        x: x - 50, // Center the element on drop
        y: y - 25,
        width: 200,
        height: 100,
        type: componentData.type || 'container',
      };

      onElementsChange([...elements, newElement]);
      
      // Clear the global fallback data
      delete (window as any).draggedComponentData;
      
    } catch (error) {
      console.error('Failed to parse dropped component:', error);
      console.log('Drag data:', e.dataTransfer.getData('application/json'));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  };

  const handleElementMouseDown = (e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    
    setDraggedElement(elementId);
    onElementSelect(elementId);
  };

  const handleResizeStart = (e: React.MouseEvent, elementId: string, direction: string) => {
    e.stopPropagation();
    
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    setResizingElement(elementId);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: element.width,
      height: element.height,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;

    if (draggedElement) {
      const canvasRect = canvasRef.current.getBoundingClientRect();
      const newX = e.clientX - canvasRect.left - dragOffset.x;
      const newY = e.clientY - canvasRect.top - dragOffset.y;

      onElementsChange(
        elements.map(element =>
          element.id === draggedElement
            ? { ...element, x: Math.max(0, newX), y: Math.max(0, newY) }
            : element
        )
      );
    }

    if (resizingElement) {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;

      onElementsChange(
        elements.map(element =>
          element.id === resizingElement
            ? { 
                ...element, 
                width: Math.max(50, resizeStart.width + deltaX),
                height: Math.max(50, resizeStart.height + deltaY)
              }
            : element
        )
      );
    }
  };

  const handleMouseUp = () => {
    setDraggedElement(null);
    setResizingElement(null);
    setIsDragOver(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onElementSelect(null);
    }
  };

  const deleteElement = (elementId: string) => {
    onElementsChange(elements.filter(el => el.id !== elementId));
    if (selectedElementId === elementId) {
      onElementSelect(null);
    }
  };

  const duplicateElement = (elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    const newElement: CanvasElement = {
      ...element,
      id: Date.now().toString(),
      x: element.x + 20,
      y: element.y + 20,
    };

    onElementsChange([...elements, newElement]);
  };

  const isMediaElement = (element: CanvasElement) => {
    return element.type === 'image' || element.type === 'video' || element.type === 'iframe';
  };

  const toggleAnimation = (elementId: string) => {
    onElementsChange(
      elements.map(element =>
        element.id === elementId
          ? { 
              ...element, 
              animation: element.animation 
                ? undefined 
                : { type: 'fadeIn', duration: 1000, delay: 0 }
            }
          : element
      )
    );
  };

  return (
    <div className="h-full bg-background relative overflow-hidden">
      {/* Canvas Area */}
      <div
        ref={canvasRef}
        className={`w-full h-full relative bg-white border-2 transition-colors ${
          isDragOver 
            ? 'border-blue-500 border-solid bg-blue-50' 
            : 'border-dashed border-muted-foreground/20'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragOver(false)}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onClick={handleCanvasClick}
        style={{ minHeight: '800px' }}
      >
        {/* Drop Zone Hint */}
        {elements.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className={`text-lg mb-2 transition-colors ${isDragOver ? 'text-blue-600' : ''}`}>
                {isDragOver ? 'Release to add component' : 'Drop components here to start building'}
              </div>
              <div className="text-sm">Drag components from the left sidebar onto this canvas</div>
            </div>
          </div>
        )}

        {/* Drag Over Indicator for non-empty canvas */}
        {elements.length > 0 && isDragOver && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg">
              Release to add component
            </div>
          </div>
        )}

        {/* Rendered Elements */}
        {elements.map(element => (
          <div
            key={element.id}
            className={`absolute cursor-move border-2 transition-all ${
              selectedElementId === element.id 
                ? 'border-blue-500 shadow-lg' 
                : hoveredElementId === element.id
                ? 'border-blue-300'
                : 'border-transparent hover:border-blue-300'
            } ${element.animation ? 'animate-on-scroll' : ''}`}
            style={{
              left: element.x,
              top: element.y,
              width: element.width,
              minHeight: element.height,
              animation: element.animation 
                ? `${element.animation.type} ${element.animation.duration}ms ease-out ${element.animation.delay}ms both`
                : undefined,
            }}
            onMouseDown={(e) => handleElementMouseDown(e, element.id)}
            data-aos={element.animation?.type}
            data-aos-duration={element.animation?.duration}
            data-aos-delay={element.animation?.delay}
          >
            {/* Element Content */}
            <div 
              dangerouslySetInnerHTML={{ __html: element.html }}
              className="w-full h-full pointer-events-none"
            />

            {/* Element Controls */}
            {selectedElementId === element.id && (
              <div className="absolute -top-10 left-0 flex gap-1 bg-white border rounded shadow-lg p-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => duplicateElement(element.id)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0"
                  onClick={() => toggleAnimation(element.id)}
                  title="Toggle Animation"
                >
                  {element.animation ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-destructive"
                  onClick={() => deleteElement(element.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* Resize Handles - Show for media elements or when selected */}
            {selectedElementId === element.id && (isMediaElement(element) || true) && (
              <>
                {/* Corner resize handle */}
                <div 
                  className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full cursor-se-resize hover:bg-blue-600"
                  onMouseDown={(e) => handleResizeStart(e, element.id, 'se')}
                />
                {/* Bottom resize handle */}
                <div 
                  className="absolute -bottom-1 left-1/2 w-3 h-3 bg-blue-500 rounded-full cursor-s-resize transform -translate-x-1/2 hover:bg-blue-600"
                  onMouseDown={(e) => handleResizeStart(e, element.id, 's')}
                />
                {/* Right resize handle */}
                <div 
                  className="absolute top-1/2 -right-1 w-3 h-3 bg-blue-500 rounded-full cursor-e-resize transform -translate-y-1/2 hover:bg-blue-600"
                  onMouseDown={(e) => handleResizeStart(e, element.id, 'e')}
                />
              </>
            )}
          </div>
        ))}
      </div>

      {/* Animation CSS */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideInDown {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes zoomIn {
          from { transform: scale(0.5); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes rotateIn {
          from { transform: rotate(-180deg) scale(0.5); opacity: 0; }
          to { transform: rotate(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}