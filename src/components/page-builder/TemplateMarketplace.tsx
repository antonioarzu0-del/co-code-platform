import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Search, 
  Star, 
  Download, 
  Eye, 
  Heart,
  Filter,
  Grid3X3,
  List,
  Palette,
  ShoppingBag,
  Briefcase,
  GraduationCap,
  Stethoscope,
  Camera,
  Music,
  Utensils,
  Home,
  Trophy,
  Zap,
  Crown,
  Clock,
  Users
} from 'lucide-react';

interface TemplateMarketplaceProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: Template) => void;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  industry: string;
  thumbnail: string;
  previewUrl: string;
  author: {
    name: string;
    avatar?: string;
    verified: boolean;
  };
  stats: {
    downloads: number;
    rating: number;
    reviews: number;
    likes: number;
  };
  price: number; // 0 for free
  tags: string[];
  features: string[];
  lastUpdated: string;
  premium: boolean;
  trending: boolean;
  new: boolean;
}

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  count: number;
}

export function TemplateMarketplace({ isOpen, onClose, onSelectTemplate }: TemplateMarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const categories: Category[] = [
    { id: 'all', name: 'All Templates', icon: Grid3X3, count: 156 },
    { id: 'business', name: 'Business', icon: Briefcase, count: 42 },
    { id: 'ecommerce', name: 'E-commerce', icon: ShoppingBag, count: 38 },
    { id: 'portfolio', name: 'Portfolio', icon: Camera, count: 24 },
    { id: 'education', name: 'Education', icon: GraduationCap, count: 18 },
    { id: 'healthcare', name: 'Healthcare', icon: Stethoscope, count: 15 },
    { id: 'restaurant', name: 'Restaurant', icon: Utensils, count: 12 },
    { id: 'real-estate', name: 'Real Estate', icon: Home, count: 10 },
    { id: 'music', name: 'Music & Entertainment', icon: Music, count: 8 },
    { id: 'sports', name: 'Sports & Fitness', icon: Trophy, count: 6 }
  ];

  const [templates] = useState<Template[]>([
    {
      id: '1',
      name: 'Modern Business',
      description: 'Clean and professional business template with modern design elements',
      category: 'business',
      industry: 'corporate',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
      previewUrl: 'https://preview.example.com/modern-business',
      author: {
        name: 'Design Studio Pro',
        verified: true
      },
      stats: {
        downloads: 2450,
        rating: 4.8,
        reviews: 124,
        likes: 389
      },
      price: 0,
      tags: ['responsive', 'modern', 'clean', 'business'],
      features: ['Responsive Design', 'Dark Mode', 'SEO Optimized', 'Fast Loading'],
      lastUpdated: '2024-01-15',
      premium: false,
      trending: true,
      new: false
    },
    {
      id: '2',
      name: 'E-commerce Pro',
      description: 'Complete online store template with shopping cart and payment integration',
      category: 'ecommerce',
      industry: 'retail',
      thumbnail: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d',
      previewUrl: 'https://preview.example.com/ecommerce-pro',
      author: {
        name: 'ShopThemes',
        verified: true
      },
      stats: {
        downloads: 1890,
        rating: 4.9,
        reviews: 89,
        likes: 567
      },
      price: 49,
      tags: ['ecommerce', 'shop', 'cart', 'payments'],
      features: ['Product Catalog', 'Shopping Cart', 'Payment Gateway', 'Inventory Management'],
      lastUpdated: '2024-01-18',
      premium: true,
      trending: false,
      new: true
    },
    {
      id: '3',
      name: 'Creative Portfolio',
      description: 'Stunning portfolio template for designers and creative professionals',
      category: 'portfolio',
      industry: 'creative',
      thumbnail: 'https://images.unsplash.com/photo-1551650975-87deedd944c3',
      previewUrl: 'https://preview.example.com/creative-portfolio',
      author: {
        name: 'Creative Co',
        verified: false
      },
      stats: {
        downloads: 1234,
        rating: 4.7,
        reviews: 67,
        likes: 234
      },
      price: 29,
      tags: ['portfolio', 'creative', 'gallery', 'showcase'],
      features: ['Image Gallery', 'Project Showcase', 'Contact Form', 'Blog'],
      lastUpdated: '2024-01-10',
      premium: true,
      trending: false,
      new: false
    },
    {
      id: '4',
      name: 'Medical Clinic',
      description: 'Professional healthcare template with appointment booking system',
      category: 'healthcare',
      industry: 'medical',
      thumbnail: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136',
      previewUrl: 'https://preview.example.com/medical-clinic',
      author: {
        name: 'HealthTemplates',
        verified: true
      },
      stats: {
        downloads: 890,
        rating: 4.6,
        reviews: 45,
        likes: 156
      },
      price: 39,
      tags: ['medical', 'healthcare', 'appointments', 'clinic'],
      features: ['Appointment Booking', 'Service Listings', 'Doctor Profiles', 'Patient Portal'],
      lastUpdated: '2024-01-12',
      premium: true,
      trending: false,
      new: false
    },
    {
      id: '5',
      name: 'Restaurant Deluxe',
      description: 'Elegant restaurant template with menu management and online ordering',
      category: 'restaurant',
      industry: 'food',
      thumbnail: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
      previewUrl: 'https://preview.example.com/restaurant-deluxe',
      author: {
        name: 'FoodieDesigns',
        verified: true
      },
      stats: {
        downloads: 756,
        rating: 4.5,
        reviews: 34,
        likes: 198
      },
      price: 35,
      tags: ['restaurant', 'menu', 'food', 'ordering'],
      features: ['Menu Management', 'Online Ordering', 'Reservation System', 'Gallery'],
      lastUpdated: '2024-01-08',
      premium: true,
      trending: false,
      new: false
    },
    {
      id: '6',
      name: 'Startup Landing',
      description: 'High-converting landing page template for startups and SaaS products',
      category: 'business',
      industry: 'startup',
      thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c',
      previewUrl: 'https://preview.example.com/startup-landing',
      author: {
        name: 'StartupThemes',
        verified: true
      },
      stats: {
        downloads: 1567,
        rating: 4.9,
        reviews: 78,
        likes: 445
      },
      price: 0,
      tags: ['landing', 'startup', 'saas', 'conversion'],
      features: ['Hero Section', 'Feature Showcase', 'Pricing Table', 'CTA Buttons'],
      lastUpdated: '2024-01-20',
      premium: false,
      trending: true,
      new: true
    }
  ]);

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesIndustry = selectedIndustry === 'all' || template.industry === selectedIndustry;
    const matchesPrice = priceFilter === 'all' || 
                        (priceFilter === 'free' && template.price === 0) ||
                        (priceFilter === 'premium' && template.price > 0);
    
    return matchesSearch && matchesCategory && matchesIndustry && matchesPrice;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return b.stats.downloads - a.stats.downloads;
      case 'rating':
        return b.stats.rating - a.stats.rating;
      case 'newest':
        return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      default:
        return 0;
    }
  });

  const handleUseTemplate = (template: Template) => {
    onSelectTemplate(template);
    onClose();
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const renderTemplateCard = (template: Template) => (
    <Card key={template.id} className="group hover:shadow-lg transition-shadow cursor-pointer">
      <div className="relative">
        <img
          src={template.thumbnail}
          alt={template.name}
          className="w-full h-48 object-cover rounded-t-lg"
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-t-lg flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
            <Button size="sm" variant="secondary">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button size="sm">
              <Download className="h-4 w-4 mr-2" />
              Use Template
            </Button>
          </div>
        </div>
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {template.new && <Badge className="bg-green-500">New</Badge>}
          {template.trending && <Badge className="bg-orange-500">Trending</Badge>}
          {template.premium && <Badge className="bg-purple-500"><Crown className="h-3 w-3 mr-1" />Pro</Badge>}
        </div>
        
        {/* Price */}
        <div className="absolute top-2 right-2">
          <Badge variant={template.price === 0 ? 'secondary' : 'default'}>
            {template.price === 0 ? 'Free' : `$${template.price}`}
          </Badge>
        </div>

        {/* Like Button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Heart className="h-4 w-4" />
        </Button>
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg">{template.name}</h3>
          <div className="flex items-center gap-1">
            {renderStars(template.stats.rating)}
            <span className="text-xs text-muted-foreground ml-1">
              ({template.stats.reviews})
            </span>
          </div>
        </div>
        
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {template.description}
        </p>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            <span>{template.stats.downloads.toLocaleString()} downloads</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Updated {new Date(template.lastUpdated).toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-xs font-semibold">
                {template.author.name.charAt(0)}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {template.author.name}
              {template.author.verified && <Badge variant="outline" className="ml-1 text-xs">✓</Badge>}
            </span>
          </div>
          
          <Button
            size="sm"
            onClick={() => handleUseTemplate(template)}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Use Template
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderTemplateList = (template: Template) => (
    <Card key={template.id} className="mb-4">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="relative w-32 h-24 flex-shrink-0">
            <img
              src={template.thumbnail}
              alt={template.name}
              className="w-full h-full object-cover rounded"
            />
            {template.premium && (
              <Crown className="h-4 w-4 absolute top-1 right-1 text-yellow-500" />
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{template.name}</h3>
                  {template.new && <Badge className="bg-green-500 text-xs">New</Badge>}
                  {template.trending && <Badge className="bg-orange-500 text-xs">Trending</Badge>}
                </div>
                <p className="text-sm text-muted-foreground mb-2">{template.description}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    {renderStars(template.stats.rating)}
                    <span>({template.stats.reviews})</span>
                  </div>
                  <span>{template.stats.downloads.toLocaleString()} downloads</span>
                  <span>by {template.author.name}</span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-lg font-bold mb-2">
                  {template.price === 0 ? 'Free' : `$${template.price}`}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    Preview
                  </Button>
                  <Button size="sm" onClick={() => handleUseTemplate(template)}>
                    Use Template
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Template Marketplace
          </DialogTitle>
          <DialogDescription>
            Browse and use professional templates to kickstart your project
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <div className="flex h-full">
            {/* Sidebar */}
            <div className="w-64 border-r bg-muted/20 p-4 space-y-6">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Categories */}
              <div>
                <h4 className="font-semibold mb-3">Categories</h4>
                <div className="space-y-1">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full flex items-center justify-between p-2 text-sm rounded-md transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <category.icon className="h-4 w-4" />
                        <span>{category.name}</span>
                      </div>
                      <span className="text-xs">{category.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filters */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </h4>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Price</Label>
                    <Select value={priceFilter} onValueChange={setPriceFilter}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Prices</SelectItem>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Industry</Label>
                    <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Industries</SelectItem>
                        <SelectItem value="corporate">Corporate</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="creative">Creative</SelectItem>
                        <SelectItem value="medical">Medical</SelectItem>
                        <SelectItem value="food">Food & Beverage</SelectItem>
                        <SelectItem value="startup">Startup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
              {/* Header */}
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {filteredTemplates.length} templates found
                  </span>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="popular">Most Popular</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Templates */}
              <ScrollArea className="flex-1 p-4">
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTemplates.map(renderTemplateCard)}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTemplates.map(renderTemplateList)}
                  </div>
                )}

                {filteredTemplates.length === 0 && (
                  <div className="text-center py-12">
                    <Palette className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No templates found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search or filters to find more templates.
                    </p>
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}