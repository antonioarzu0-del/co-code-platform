import { useState } from 'react';
import { Search, Upload, Download, Heart, Image as ImageIcon, Video, Globe } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';

interface MediaItem {
  id: string;
  url: string;
  thumbnail?: string;
  type: 'image' | 'video' | 'iframe';
  title?: string;
  description?: string;
  tags?: string[];
}

interface MediaGalleryProps {
  onSelectMedia: (media: MediaItem) => void;
  isOpen: boolean;
  onClose: () => void;
}

// CC0 Image sources
const cc0Sources = [
  { name: 'Unsplash', api: 'unsplash', description: 'High-quality photos' },
  { name: 'Pixabay', api: 'pixabay', description: 'Photos, vectors, and illustrations' },
  { name: 'Pexels', api: 'pexels', description: 'Professional photography' },
];

export function MediaGallery({ onSelectMedia, isOpen, onClose }: MediaGalleryProps) {
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<MediaItem[]>([]);

  const searchImages = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      // Create mock results for demo (simulating CC0 image search)
      const mockResults: MediaItem[] = [
        {
          id: '1',
          url: `https://source.unsplash.com/800x600/?${encodeURIComponent(searchQuery)}`,
          type: 'image',
          title: searchQuery,
          description: 'High-quality image from Unsplash',
          tags: searchQuery.split(' ')
        },
        // Add more mock results to simulate multiple sources
        ...Array.from({ length: 11 }, (_, i) => ({
          id: `${i + 2}`,
          url: `https://picsum.photos/400/300?random=${Date.now() + i}`,
          type: 'image' as const,
          title: `${searchQuery} ${i + 1}`,
          description: `CC0 image related to ${searchQuery}`,
          tags: searchQuery.split(' ')
        }))
      ];
      
      setSearchResults(mockResults);
    } catch (error) {
      console.error('Search failed:', error);
      // Fallback to placeholder images
      const fallbackResults: MediaItem[] = Array.from({ length: 12 }, (_, i) => ({
        id: `${i + 1}`,
        url: `https://picsum.photos/400/300?random=${Date.now() + i + 10}`,
        type: 'image' as const,
        title: `${searchQuery} ${i + 1}`,
        description: `Placeholder image for ${searchQuery}`,
        tags: searchQuery.split(' ')
      }));
      setSearchResults(fallbackResults);
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const newItem: MediaItem = {
          id: Date.now().toString() + Math.random(),
          url: result,
          type: file.type.startsWith('video/') ? 'video' : 'image',
          title: file.name,
          description: `Uploaded ${file.type}`
        };
        setUploadedFiles(prev => [...prev, newItem]);
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    event.target.value = '';
  };

  const handleMediaSelect = (media: MediaItem) => {
    onSelectMedia(media);
    onClose();
  };

  const embedWidgets = [
    {
      id: 'youtube',
      name: 'YouTube Video',
      icon: Video,
      description: 'Embed YouTube videos',
      template: '<iframe width="560" height="315" src="https://www.youtube.com/embed/VIDEO_ID" frameborder="0" allowfullscreen></iframe>'
    },
    {
      id: 'maps',
      name: 'Google Maps',
      icon: Globe,
      description: 'Embed Google Maps',
      template: '<iframe width="600" height="450" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.1!2d-74.0059!3d40.7128!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDigrA0Miw3J04gNzTCsDAw4oCyMzVXIzAw!5e0!3m2!1sen!2sus!4v1234567890"></iframe>'
    },
    {
      id: 'charts',
      name: 'Chart.js',
      icon: Globe,
      description: 'Interactive charts',
      template: '<canvas id="myChart" width="400" height="200"></canvas><script>const ctx = document.getElementById("myChart").getContext("2d"); new Chart(ctx, { type: "bar", data: { labels: ["A", "B", "C"], datasets: [{ data: [1, 2, 3] }] } });</script>'
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Media Gallery</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="search">CC0 Search</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="widgets">Widgets</TabsTrigger>
            <TabsTrigger value="library">My Library</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Search for images..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && searchImages()}
              />
              <Button onClick={searchImages} disabled={isSearching}>
                <Search className="h-4 w-4 mr-2" />
                {isSearching ? 'Searching...' : 'Search'}
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              Searching CC0 images from: {cc0Sources.map(s => s.name).join(', ')}
            </div>

            <ScrollArea className="h-96">
              <div className="grid grid-cols-3 gap-4">
                {searchResults.map(item => (
                  <div key={item.id} className="group cursor-pointer" onClick={() => handleMediaSelect(item)}>
                    <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                      <img
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="mt-2">
                      <p className="text-xs font-medium truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="upload" className="space-y-4">
            <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="mb-4">Drag and drop files here, or click to browse</p>
              <input
                type="file"
                id="file-upload"
                className="hidden"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
              />
              <Button asChild>
                <label htmlFor="file-upload" className="cursor-pointer">
                  Choose Files
                </label>
              </Button>
            </div>

            <div className="text-xs text-muted-foreground">
              <p>Supported formats: JPG, PNG, GIF, MP4, WebM</p>
              <p>Example PHP upload script:</p>
              <pre className="mt-2 bg-muted p-2 rounded text-xs overflow-x-auto">
{`<?php
if ($_FILES['media']) {
  $uploadDir = 'uploads/';
  $fileName = time() . '_' . $_FILES['media']['name'];
  move_uploaded_file($_FILES['media']['tmp_name'], $uploadDir . $fileName);
  echo json_encode(['url' => $uploadDir . $fileName]);
}
?>`}
              </pre>
            </div>

            {uploadedFiles.length > 0 && (
              <ScrollArea className="h-48">
                <div className="grid grid-cols-4 gap-2">
                  {uploadedFiles.map(item => (
                    <div key={item.id} className="cursor-pointer" onClick={() => handleMediaSelect(item)}>
                      {item.type === 'image' ? (
                        <img src={item.url} alt={item.title} className="w-full aspect-square object-cover rounded" />
                      ) : (
                        <video src={item.url} className="w-full aspect-square object-cover rounded" />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="widgets" className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {embedWidgets.map(widget => (
                <div
                  key={widget.id}
                  className="border rounded-lg p-4 cursor-pointer hover:bg-accent"
                  onClick={() => handleMediaSelect({
                    id: widget.id,
                    url: '',
                    type: 'iframe',
                    title: widget.name,
                    description: widget.template
                  })}
                >
                  <div className="flex items-center gap-3">
                    <widget.icon className="h-8 w-8" />
                    <div>
                      <h4 className="font-medium">{widget.name}</h4>
                      <p className="text-sm text-muted-foreground">{widget.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-muted-foreground">
              <p>Note: Replace placeholders in embed codes:</p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>YouTube: Replace VIDEO_ID with actual video ID</li>
                <li>Google Maps: Get embed code from Google Maps</li>
                <li>Charts: Requires Chart.js library</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="library">
            <div className="text-center py-8 text-muted-foreground">
              <ImageIcon className="h-12 w-12 mx-auto mb-4" />
              <p>Your uploaded media will appear here</p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}