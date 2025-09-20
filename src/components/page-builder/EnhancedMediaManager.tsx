import { useState } from 'react';
import { Upload, Search, Filter, Folder, Image as ImageIcon, Video, FileText, Star, Tag, Download, Trash2, Edit, Eye, Grid, List, Plus } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Checkbox } from '../ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';

interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'other';
  url: string;
  thumbnail?: string;
  size: number;
  dimensions?: { width: number; height: number };
  uploadedAt: string;
  uploadedBy: string;
  tags: string[];
  description?: string;
  folder?: string;
  isFavorite: boolean;
  usageCount: number;
}

interface MediaFolder {
  id: string;
  name: string;
  parentId?: string;
  fileCount: number;
  createdAt: string;
}

interface EnhancedMediaManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMedia: (media: MediaFile) => void;
  siteId: string;
}

const mediaTypes = [
  { id: 'all', name: 'All Files', icon: FileText },
  { id: 'image', name: 'Images', icon: ImageIcon },
  { id: 'video', name: 'Videos', icon: Video },
  { id: 'document', name: 'Documents', icon: FileText },
];

export function EnhancedMediaManager({ isOpen, onClose, onSelectMedia, siteId }: EnhancedMediaManagerProps) {
  const [activeTab, setActiveTab] = useState('library');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<MediaFile | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Mock data
  const [folders] = useState<MediaFolder[]>([
    { id: 'images', name: 'Images', fileCount: 24, createdAt: '2024-01-15' },
    { id: 'videos', name: 'Videos', fileCount: 8, createdAt: '2024-01-20' },
    { id: 'documents', name: 'Documents', fileCount: 12, createdAt: '2024-02-01' },
    { id: 'hero-images', name: 'Hero Images', parentId: 'images', fileCount: 6, createdAt: '2024-02-15' },
    { id: 'product-photos', name: 'Product Photos', parentId: 'images', fileCount: 18, createdAt: '2024-02-20' },
  ]);

  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([
    {
      id: '1',
      name: 'hero-banner.jpg',
      type: 'image',
      url: 'https://picsum.photos/1200/600?random=1',
      thumbnail: 'https://picsum.photos/300/200?random=1',
      size: 245760,
      dimensions: { width: 1200, height: 600 },
      uploadedAt: '2024-03-20T10:30:00Z',
      uploadedBy: 'John Doe',
      tags: ['hero', 'banner', 'homepage'],
      description: 'Main hero banner for homepage',
      folder: 'hero-images',
      isFavorite: true,
      usageCount: 5
    },
    {
      id: '2',
      name: 'product-demo.mp4',
      type: 'video',
      url: 'https://example.com/videos/demo.mp4',
      thumbnail: 'https://picsum.photos/300/200?random=2',
      size: 15728640,
      uploadedAt: '2024-03-19T14:15:00Z',
      uploadedBy: 'Jane Smith',
      tags: ['product', 'demo', 'video'],
      description: 'Product demonstration video',
      folder: 'videos',
      isFavorite: false,
      usageCount: 2
    },
    {
      id: '3',
      name: 'company-logo.png',
      type: 'image',
      url: 'https://picsum.photos/200/200?random=3',
      thumbnail: 'https://picsum.photos/200/200?random=3',
      size: 45120,
      dimensions: { width: 200, height: 200 },
      uploadedAt: '2024-03-18T09:45:00Z',
      uploadedBy: 'Mike Johnson',
      tags: ['logo', 'branding', 'company'],
      description: 'Official company logo',
      folder: 'images',
      isFavorite: true,
      usageCount: 12
    },
    {
      id: '4',
      name: 'about-us.jpg',
      type: 'image',
      url: 'https://picsum.photos/800/400?random=4',
      thumbnail: 'https://picsum.photos/300/200?random=4',
      size: 128000,
      dimensions: { width: 800, height: 400 },
      uploadedAt: '2024-03-17T16:20:00Z',
      uploadedBy: 'Sarah Wilson',
      tags: ['about', 'team', 'office'],
      description: 'Team photo for about us page',
      folder: 'images',
      isFavorite: false,
      usageCount: 3
    }
  ]);

  const [availableTags] = useState([
    'hero', 'banner', 'product', 'demo', 'logo', 'branding', 'company', 
    'about', 'team', 'office', 'homepage', 'video', 'photo', 'icon'
  ]);

  const filteredFiles = mediaFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
                         (file.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = selectedType === 'all' || file.type === selectedType;
    const matchesFolder = !selectedFolder || file.folder === selectedFolder;
    
    return matchesSearch && matchesType && matchesFolder;
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: MediaFile['type']) => {
    switch (type) {
      case 'image': return <ImageIcon className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const handleFileSelect = (file: MediaFile) => {
    onSelectMedia(file);
    onClose();
  };

  const handleFileUpload = async (files: FileList) => {
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Add uploaded files to the library (mock)
    Array.from(files).forEach((file, index) => {
      const newMediaFile: MediaFile = {
        id: Date.now().toString() + index,
        name: file.name,
        type: file.type.startsWith('image/') ? 'image' : 
              file.type.startsWith('video/') ? 'video' : 'document',
        url: URL.createObjectURL(file),
        thumbnail: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        size: file.size,
        uploadedAt: new Date().toISOString(),
        uploadedBy: 'Current User',
        tags: [],
        folder: selectedFolder || undefined,
        isFavorite: false,
        usageCount: 0
      };
      
      setMediaFiles(prev => [...prev, newMediaFile]);
    });

    setIsUploading(false);
    setUploadProgress(0);
    setIsUploadDialogOpen(false);
  };

  const handleBulkAction = (action: string) => {
    switch (action) {
      case 'delete':
        setMediaFiles(prev => prev.filter(file => !selectedFiles.includes(file.id)));
        setSelectedFiles([]);
        break;
      case 'favorite':
        setMediaFiles(prev => prev.map(file => 
          selectedFiles.includes(file.id) ? { ...file, isFavorite: true } : file
        ));
        break;
      case 'download':
        // Implement download logic
        console.log('Downloading files:', selectedFiles);
        break;
    }
  };

  const handleEditFile = (file: MediaFile) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingFile) return;
    
    setMediaFiles(prev => prev.map(file => 
      file.id === editingFile.id ? editingFile : file
    ));
    
    setIsEditDialogOpen(false);
    setEditingFile(null);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-7xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Enhanced Media Manager
            </DialogTitle>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="library">Media Library</TabsTrigger>
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="organize">Organize</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="library" className="space-y-4">
              {/* Toolbar */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mediaTypes.map(type => (
                        <SelectItem key={type.id} value={type.id}>
                          <div className="flex items-center gap-2">
                            <type.icon className="h-4 w-4" />
                            {type.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedFolder || 'all'} onValueChange={(value) => setSelectedFolder(value === 'all' ? null : value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Folders" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Folders</SelectItem>
                      {folders.map(folder => (
                        <SelectItem key={folder.id} value={folder.id}>
                          <div className="flex items-center gap-2">
                            <Folder className="h-4 w-4" />
                            {folder.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  {selectedFiles.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {selectedFiles.length} selected
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            Actions
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => handleBulkAction('favorite')}>
                            <Star className="h-4 w-4 mr-2" />
                            Add to Favorites
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleBulkAction('download')}>
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleBulkAction('delete')} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1 border rounded">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>

                  <Button onClick={() => setIsUploadDialogOpen(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>

              {/* File Grid/List */}
              <ScrollArea className="h-96">
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {filteredFiles.map(file => (
                      <Card key={file.id} className="group cursor-pointer hover:shadow-md transition-shadow">
                        <div className="relative">
                          <Checkbox
                            className="absolute top-2 left-2 z-10"
                            checked={selectedFiles.includes(file.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedFiles([...selectedFiles, file.id]);
                              } else {
                                setSelectedFiles(selectedFiles.filter(id => id !== file.id));
                              }
                            }}
                          />
                          
                          {file.isFavorite && (
                            <Star className="absolute top-2 right-2 h-4 w-4 text-yellow-500 fill-current" />
                          )}

                          <div 
                            className="aspect-square bg-muted rounded-t-lg overflow-hidden"
                            onClick={() => handleFileSelect(file)}
                          >
                            {file.type === 'image' ? (
                              <img 
                                src={file.thumbnail || file.url} 
                                alt={file.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {getFileIcon(file.type)}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <CardContent className="p-3">
                          <div className="space-y-1">
                            <h4 className="font-medium text-sm truncate">{file.name}</h4>
                            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs">
                                {file.type}
                              </Badge>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                    <Edit className="h-3 w-3" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => handleEditFile(file)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Eye className="h-4 w-4 mr-2" />
                                    Preview
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedFiles.length === filteredFiles.length}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedFiles(filteredFiles.map(f => f.id));
                              } else {
                                setSelectedFiles([]);
                              }
                            }}
                          />
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead>Uploaded</TableHead>
                        <TableHead>Usage</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFiles.map(file => (
                        <TableRow key={file.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedFiles.includes(file.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedFiles([...selectedFiles, file.id]);
                                } else {
                                  setSelectedFiles(selectedFiles.filter(id => id !== file.id));
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-muted rounded overflow-hidden">
                                {file.type === 'image' ? (
                                  <img src={file.thumbnail || file.url} alt={file.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    {getFileIcon(file.type)}
                                  </div>
                                )}
                              </div>
                              <div>
                                <div className="font-medium cursor-pointer hover:text-primary" onClick={() => handleFileSelect(file)}>
                                  {file.name}
                                </div>
                                {file.description && (
                                  <div className="text-xs text-muted-foreground truncate max-w-48">
                                    {file.description}
                                  </div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{file.type}</Badge>
                          </TableCell>
                          <TableCell>{formatFileSize(file.size)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1 flex-wrap">
                              {file.tags.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {file.tags.length > 2 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{file.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(file.uploadedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {file.usageCount} uses
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => handleEditFile(file)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Download className="h-4 w-4 mr-2" />
                                  Download
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="upload" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Upload Files</CardTitle>
                    <CardDescription>Drag and drop files or click to browse</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed border-muted-foreground/20 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="mb-4">Drag files here or click to upload</p>
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*,.pdf,.doc,.docx"
                        onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                        className="hidden"
                        id="file-upload"
                      />
                      <Button asChild>
                        <label htmlFor="file-upload" className="cursor-pointer">
                          Choose Files
                        </label>
                      </Button>
                    </div>
                    
                    {isUploading && (
                      <div className="mt-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Upload Settings</CardTitle>
                    <CardDescription>Configure upload preferences</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="upload-folder">Destination Folder</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select folder" />
                        </SelectTrigger>
                        <SelectContent>
                          {folders.map(folder => (
                            <SelectItem key={folder.id} value={folder.id}>
                              {folder.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="auto-tags">Auto-generate tags</Label>
                      <div className="flex items-center space-x-2 mt-2">
                        <Checkbox id="auto-tags" defaultChecked />
                        <Label htmlFor="auto-tags" className="text-sm">
                          Automatically add tags based on filename and content
                        </Label>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="compress-images">Compress images</Label>
                      <div className="flex items-center space-x-2 mt-2">
                        <Checkbox id="compress-images" defaultChecked />
                        <Label htmlFor="compress-images" className="text-sm">
                          Automatically optimize images for web
                        </Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="organize" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Folders</CardTitle>
                    <CardDescription>Organize your media files</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {folders.map(folder => (
                        <div key={folder.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            <Folder className="h-4 w-4" />
                            <span>{folder.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {folder.fileCount} files
                            </Badge>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Folder
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Tags</CardTitle>
                    <CardDescription>Manage file tags</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {availableTags.map(tag => (
                        <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-accent">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input placeholder="New tag name" />
                      <Button>Add Tag</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Files</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{mediaFiles.length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatFileSize(mediaFiles.reduce((sum, file) => sum + file.size, 0))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Most Used</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">Logo</div>
                    <p className="text-xs text-muted-foreground">12 uses</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Recent Uploads</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">4</div>
                    <p className="text-xs text-muted-foreground">this week</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>File Usage Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mediaFiles.slice(0, 5).map(file => (
                      <div key={file.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-muted rounded overflow-hidden">
                            {file.type === 'image' ? (
                              <img src={file.thumbnail || file.url} alt={file.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {getFileIcon(file.type)}
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{file.name}</div>
                            <div className="text-xs text-muted-foreground">{formatFileSize(file.size)}</div>
                          </div>
                        </div>
                        <Badge variant="outline">{file.usageCount} uses</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Edit File Dialog */}
      {editingFile && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit File Details</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="file-name">File Name</Label>
                <Input
                  id="file-name"
                  value={editingFile.name}
                  onChange={(e) => setEditingFile({ ...editingFile, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="file-description">Description</Label>
                <Textarea
                  id="file-description"
                  value={editingFile.description || ''}
                  onChange={(e) => setEditingFile({ ...editingFile, description: e.target.value })}
                  placeholder="Add a description for this file..."
                />
              </div>

              <div>
                <Label>Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {availableTags.map(tag => (
                    <Badge
                      key={tag}
                      variant={editingFile.tags.includes(tag) ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => {
                        const newTags = editingFile.tags.includes(tag)
                          ? editingFile.tags.filter(t => t !== tag)
                          : [...editingFile.tags, tag];
                        setEditingFile({ ...editingFile, tags: newTags });
                      }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEdit}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}