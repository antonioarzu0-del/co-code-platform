import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { 
  Plus, 
  Package, 
  Edit, 
  Trash2, 
  Eye, 
  Download, 
  Upload,
  Tag,
  Palette,
  Star,
  MessageSquare
} from 'lucide-react';

interface ProductManagerProps {
  siteId: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  type: 'physical' | 'digital' | 'subscription';
  status: 'active' | 'draft' | 'archived';
  inventory: number;
  sku: string;
  images: string[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  categories: string[];
  tags: string[];
  reviews: Review[];
  questions: Question[];
}

interface ProductVariant {
  id: string;
  name: string;
  options: Record<string, string>; // e.g., { size: 'Large', color: 'Blue' }
  price: number;
  comparePrice?: number;
  sku: string;
  inventory: number;
  image?: string;
}

interface ProductAttribute {
  id: string;
  name: string;
  values: string[];
  type: 'color' | 'size' | 'material' | 'style' | 'custom';
}

interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  verified: boolean;
  date: string;
}

interface Question {
  id: string;
  customerName: string;
  question: string;
  answer?: string;
  date: string;
  status: 'pending' | 'answered';
}

export function ProductManager({ siteId }: ProductManagerProps) {
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: 'Premium Web Design Course',
      description: 'Complete web design course with certificates',
      price: 199.99,
      comparePrice: 299.99,
      type: 'digital',
      status: 'active',
      inventory: 999,
      sku: 'WDC-001',
      images: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3'],
      variants: [],
      attributes: [],
      categories: ['Education', 'Web Design'],
      tags: ['course', 'design', 'web'],
      reviews: [
        {
          id: '1',
          customerName: 'John Doe',
          rating: 5,
          comment: 'Excellent course! Very comprehensive.',
          verified: true,
          date: '2024-01-15'
        }
      ],
      questions: [
        {
          id: '1',
          customerName: 'Jane Smith',
          question: 'Is this suitable for beginners?',
          answer: 'Yes, this course starts from basics.',
          date: '2024-01-10',
          status: 'answered'
        }
      ]
    },
    {
      id: '2',
      name: 'Designer T-Shirt',
      description: 'Premium cotton t-shirt with unique design',
      price: 29.99,
      comparePrice: 39.99,
      type: 'physical',
      status: 'active',
      inventory: 50,
      sku: 'TSH-001',
      images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'],
      variants: [
        {
          id: '1',
          name: 'Small / Black',
          options: { size: 'Small', color: 'Black' },
          price: 29.99,
          sku: 'TSH-001-S-BLK',
          inventory: 10
        },
        {
          id: '2',
          name: 'Medium / Blue',
          options: { size: 'Medium', color: 'Blue' },
          price: 29.99,
          sku: 'TSH-001-M-BLU',
          inventory: 15
        }
      ],
      attributes: [
        {
          id: '1',
          name: 'Size',
          values: ['Small', 'Medium', 'Large', 'XL'],
          type: 'size'
        },
        {
          id: '2',
          name: 'Color',
          values: ['Black', 'Blue', 'White', 'Red'],
          type: 'color'
        }
      ],
      categories: ['Clothing', 'T-Shirts'],
      tags: ['clothing', 'cotton', 'casual'],
      reviews: [],
      questions: []
    }
  ]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [productForm, setProductForm] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: 0,
    type: 'physical',
    status: 'draft',
    inventory: 0,
    sku: '',
    images: [],
    variants: [],
    attributes: [],
    categories: [],
    tags: []
  });

  const handleCreateProduct = () => {
    setProductForm({
      name: '',
      description: '',
      price: 0,
      type: 'physical',
      status: 'draft',
      inventory: 0,
      sku: '',
      images: [],
      variants: [],
      attributes: [],
      categories: [],
      tags: []
    });
    setSelectedProduct(null);
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setProductForm(product);
    setSelectedProduct(product);
    setIsProductDialogOpen(true);
  };

  const handleSaveProduct = () => {
    if (selectedProduct) {
      // Update existing product
      setProducts(products.map(p => p.id === selectedProduct.id ? { ...productForm as Product } : p));
    } else {
      // Create new product
      const newProduct: Product = {
        ...productForm as Product,
        id: Date.now().toString(),
        reviews: [],
        questions: []
      };
      setProducts([...products, newProduct]);
    }
    setIsProductDialogOpen(false);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
  };

  const handleAddVariant = () => {
    const newVariant: ProductVariant = {
      id: Date.now().toString(),
      name: 'New Variant',
      options: {},
      price: productForm.price || 0,
      sku: `${productForm.sku}-VAR-${Date.now()}`,
      inventory: 0
    };
    setProductForm({
      ...productForm,
      variants: [...(productForm.variants || []), newVariant]
    });
  };

  const handleAddAttribute = () => {
    const newAttribute: ProductAttribute = {
      id: Date.now().toString(),
      name: 'New Attribute',
      values: [],
      type: 'custom'
    };
    setProductForm({
      ...productForm,
      attributes: [...(productForm.attributes || []), newAttribute]
    });
  };

  const renderProductForm = () => (
    <div className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="variants">Variants</TabsTrigger>
          <TabsTrigger value="attributes">Attributes</TabsTrigger>
          <TabsTrigger value="seo">SEO & Tags</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product-name">Product Name</Label>
              <Input
                id="product-name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="Enter product name"
              />
            </div>
            <div>
              <Label htmlFor="product-sku">SKU</Label>
              <Input
                id="product-sku"
                value={productForm.sku}
                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                placeholder="Enter SKU"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="product-description">Description</Label>
            <Textarea
              id="product-description"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder="Enter product description"
              rows={4}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="product-price">Price</Label>
              <Input
                id="product-price"
                type="number"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) })}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label htmlFor="product-compare-price">Compare Price</Label>
              <Input
                id="product-compare-price"
                type="number"
                value={productForm.comparePrice || ''}
                onChange={(e) => setProductForm({ ...productForm, comparePrice: parseFloat(e.target.value) })}
                placeholder="0.00"
              />
            </div>
            <div>
              <Label htmlFor="product-inventory">Inventory</Label>
              <Input
                id="product-inventory"
                type="number"
                value={productForm.inventory}
                onChange={(e) => setProductForm({ ...productForm, inventory: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product-type">Product Type</Label>
              <Select
                value={productForm.type}
                onValueChange={(value: 'physical' | 'digital' | 'subscription') => 
                  setProductForm({ ...productForm, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="physical">Physical Product</SelectItem>
                  <SelectItem value="digital">Digital Product</SelectItem>
                  <SelectItem value="subscription">Subscription</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="product-status">Status</Label>
              <Select
                value={productForm.status}
                onValueChange={(value: 'active' | 'draft' | 'archived') => 
                  setProductForm({ ...productForm, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="variants" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Product Variants</h3>
            <Button onClick={handleAddVariant} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Variant
            </Button>
          </div>
          
          {productForm.variants?.length ? (
            <div className="space-y-2">
              {productForm.variants.map((variant, index) => (
                <Card key={variant.id}>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-4 gap-4">
                      <Input
                        value={variant.name}
                        onChange={(e) => {
                          const newVariants = [...(productForm.variants || [])];
                          newVariants[index] = { ...variant, name: e.target.value };
                          setProductForm({ ...productForm, variants: newVariants });
                        }}
                        placeholder="Variant name"
                      />
                      <Input
                        value={variant.sku}
                        onChange={(e) => {
                          const newVariants = [...(productForm.variants || [])];
                          newVariants[index] = { ...variant, sku: e.target.value };
                          setProductForm({ ...productForm, variants: newVariants });
                        }}
                        placeholder="SKU"
                      />
                      <Input
                        type="number"
                        value={variant.price}
                        onChange={(e) => {
                          const newVariants = [...(productForm.variants || [])];
                          newVariants[index] = { ...variant, price: parseFloat(e.target.value) };
                          setProductForm({ ...productForm, variants: newVariants });
                        }}
                        placeholder="Price"
                      />
                      <Input
                        type="number"
                        value={variant.inventory}
                        onChange={(e) => {
                          const newVariants = [...(productForm.variants || [])];
                          newVariants[index] = { ...variant, inventory: parseInt(e.target.value) };
                          setProductForm({ ...productForm, variants: newVariants });
                        }}
                        placeholder="Inventory"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No variants yet. Add your first variant to get started.</p>
          )}
        </TabsContent>

        <TabsContent value="attributes" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Product Attributes</h3>
            <Button onClick={handleAddAttribute} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Attribute
            </Button>
          </div>
          
          {productForm.attributes?.length ? (
            <div className="space-y-2">
              {productForm.attributes.map((attribute, index) => (
                <Card key={attribute.id}>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-3 gap-4">
                      <Input
                        value={attribute.name}
                        onChange={(e) => {
                          const newAttributes = [...(productForm.attributes || [])];
                          newAttributes[index] = { ...attribute, name: e.target.value };
                          setProductForm({ ...productForm, attributes: newAttributes });
                        }}
                        placeholder="Attribute name"
                      />
                      <Select
                        value={attribute.type}
                        onValueChange={(value: 'color' | 'size' | 'material' | 'style' | 'custom') => {
                          const newAttributes = [...(productForm.attributes || [])];
                          newAttributes[index] = { ...attribute, type: value };
                          setProductForm({ ...productForm, attributes: newAttributes });
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="color">Color</SelectItem>
                          <SelectItem value="size">Size</SelectItem>
                          <SelectItem value="material">Material</SelectItem>
                          <SelectItem value="style">Style</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        value={attribute.values.join(', ')}
                        onChange={(e) => {
                          const newAttributes = [...(productForm.attributes || [])];
                          newAttributes[index] = { ...attribute, values: e.target.value.split(', ').filter(v => v.trim()) };
                          setProductForm({ ...productForm, attributes: newAttributes });
                        }}
                        placeholder="Values (comma separated)"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No attributes yet. Add your first attribute to get started.</p>
          )}
        </TabsContent>

        <TabsContent value="seo" className="space-y-4">
          <div>
            <Label htmlFor="product-categories">Categories</Label>
            <Input
              id="product-categories"
              value={productForm.categories?.join(', ')}
              onChange={(e) => setProductForm({ 
                ...productForm, 
                categories: e.target.value.split(', ').filter(c => c.trim()) 
              })}
              placeholder="Enter categories (comma separated)"
            />
          </div>
          
          <div>
            <Label htmlFor="product-tags">Tags</Label>
            <Input
              id="product-tags"
              value={productForm.tags?.join(', ')}
              onChange={(e) => setProductForm({ 
                ...productForm, 
                tags: e.target.value.split(', ').filter(t => t.trim()) 
              })}
              placeholder="Enter tags (comma separated)"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Product Management</h2>
          <p className="text-muted-foreground">Manage your products, variants, and attributes</p>
        </div>
        <Button onClick={handleCreateProduct}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>Manage your product catalog</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Inventory</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sku}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{product.type}</Badge>
                  </TableCell>
                  <TableCell>${product.price}</TableCell>
                  <TableCell>{product.inventory}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={product.status === 'active' ? 'default' : 'secondary'}
                    >
                      {product.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditProduct(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Product Dialog */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedProduct ? 'Edit Product' : 'Create New Product'}
            </DialogTitle>
            <DialogDescription>
              {selectedProduct ? 'Update product information' : 'Add a new product to your catalog'}
            </DialogDescription>
          </DialogHeader>
          
          {renderProductForm()}
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProduct}>
              {selectedProduct ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}