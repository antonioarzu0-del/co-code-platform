import { useState } from 'react';
import { Folder, File, Plus, MoreHorizontal, Edit, Trash2, FolderOpen } from 'lucide-react';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  isOpen?: boolean;
  template?: string;
}

interface FileManagerProps {
  onSelectFile: (file: FileItem) => void;
  selectedFileId: string | null;
}

const pageTemplates = [
  { id: 'blank', name: 'Blank Page', description: 'Start with an empty page' },
  { id: 'landing', name: 'Landing Page', description: 'Hero section with features' },
  { id: 'blog', name: 'Blog Post', description: 'Article layout with sidebar' },
  { id: 'portfolio', name: 'Portfolio', description: 'Image gallery layout' },
  { id: 'contact', name: 'Contact Page', description: 'Contact form and info' },
];

export function FileManager({ onSelectFile, selectedFileId }: FileManagerProps) {
  const [files, setFiles] = useState<FileItem[]>([
    { id: '1', name: 'My Website', type: 'folder', parentId: null, isOpen: true },
    { id: '2', name: 'index.html', type: 'file', parentId: '1', template: 'landing' },
    { id: '3', name: 'about.html', type: 'file', parentId: '1', template: 'blank' },
    { id: '4', name: 'Pages', type: 'folder', parentId: '1', isOpen: false },
    { id: '5', name: 'blog.html', type: 'file', parentId: '4', template: 'blog' },
    { id: '6', name: 'Assets', type: 'folder', parentId: '1', isOpen: false },
  ]);

  const [newItemDialog, setNewItemDialog] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState<'file' | 'folder'>('file');
  const [newItemTemplate, setNewItemTemplate] = useState('blank');
  const [newItemParent, setNewItemParent] = useState<string | null>(null);

  const toggleFolder = (id: string) => {
    setFiles(files.map(file => 
      file.id === id ? { ...file, isOpen: !file.isOpen } : file
    ));
  };

  const createNewItem = () => {
    if (!newItemName) return;

    const newItem: FileItem = {
      id: Date.now().toString(),
      name: newItemName + (newItemType === 'file' ? '.html' : ''),
      type: newItemType,
      parentId: newItemParent,
      isOpen: false,
      template: newItemType === 'file' ? newItemTemplate : undefined,
    };

    setFiles([...files, newItem]);
    setNewItemDialog(false);
    setNewItemName('');
    setNewItemType('file');
    setNewItemTemplate('blank');
    setNewItemParent(null);
  };

  const deleteItem = (id: string) => {
    setFiles(files.filter(file => file.id !== id && file.parentId !== id));
  };

  const renderFileTree = (parentId: string | null = null, level = 0) => {
    return files
      .filter(file => file.parentId === parentId)
      .map(file => (
        <div key={file.id}>
          <div
            className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-accent ${
              selectedFileId === file.id ? 'bg-accent' : ''
            }`}
            style={{ paddingLeft: `${(level * 16) + 8}px` }}
            onClick={() => file.type === 'file' ? onSelectFile(file) : toggleFolder(file.id)}
          >
            {file.type === 'folder' ? (
              file.isOpen ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />
            ) : (
              <File className="h-4 w-4" />
            )}
            <span className="flex-1 text-sm">{file.name}</span>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>
                  <Edit className="h-4 w-4 mr-2" />
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => deleteItem(file.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {file.type === 'folder' && file.isOpen && renderFileTree(file.id, level + 1)}
        </div>
      ));
  };

  return (
    <div className="h-full flex flex-col bg-card border-l">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2>Files</h2>
          <Dialog open={newItemDialog} onOpenChange={setNewItemDialog}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Item</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="item-type">Type</Label>
                  <Select value={newItemType} onValueChange={(value: 'file' | 'folder') => setNewItemType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="file">Page (HTML File)</SelectItem>
                      <SelectItem value="folder">Folder</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="item-name">Name</Label>
                  <Input
                    id="item-name"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder={newItemType === 'file' ? 'page-name' : 'folder-name'}
                  />
                </div>

                {newItemType === 'file' && (
                  <div>
                    <Label htmlFor="template">Template</Label>
                    <Select value={newItemTemplate} onValueChange={setNewItemTemplate}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {pageTemplates.map(template => (
                          <SelectItem key={template.id} value={template.id}>
                            <div>
                              <div className="font-medium">{template.name}</div>
                              <div className="text-xs text-muted-foreground">{template.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <Label htmlFor="parent-folder">Parent Folder</Label>
                  <Select value={newItemParent || ''} onValueChange={(value) => setNewItemParent(value || null)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Root" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Root</SelectItem>
                      {files.filter(f => f.type === 'folder').map(folder => (
                        <SelectItem key={folder.id} value={folder.id}>{folder.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={createNewItem} className="w-full">
                  Create {newItemType === 'file' ? 'Page' : 'Folder'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {renderFileTree()}
        </div>
      </ScrollArea>
    </div>
  );
}