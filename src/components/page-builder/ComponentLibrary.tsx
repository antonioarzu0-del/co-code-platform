import { useState } from 'react';
import { Search, Package, Layout, Type, Image, Mouse, Grid, Navigation, Video, BarChart3, MapPin, Shapes, ShoppingCart, CreditCard, Star, MessageSquare } from 'lucide-react';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';

// Extend window object for drag data fallback
declare global {
  interface Window {
    draggedComponentData?: string;
  }
}

interface ComponentItem {
  id: string;
  name: string;
  category: string;
  icon: React.ComponentType<any>;
  description: string;
  html: string;
  preview: string;
  type?: 'text' | 'image' | 'video' | 'iframe' | 'container';
}

interface ComponentLibraryProps {
  onDragStart: (component: ComponentItem) => void;
}

const componentCategories = [
  { id: 'layout', name: 'Layout', icon: Layout },
  { id: 'text', name: 'Text', icon: Type },
  { id: 'media', name: 'Media', icon: Image },
  { id: 'interactive', name: 'Interactive', icon: Mouse },
  { id: 'grid', name: 'Grid', icon: Grid },
  { id: 'navigation', name: 'Navigation', icon: Navigation },
  { id: 'ecommerce', name: 'Ecommerce', icon: ShoppingCart },
  { id: 'widgets', name: 'Widgets', icon: BarChart3 },
  { id: 'icons', name: 'Icons', icon: Shapes },
];

const componentItems: ComponentItem[] = [
  {
    id: 'div-container',
    name: 'Container',
    category: 'layout',
    icon: Package,
    description: 'Basic container element',
    html: '<div class="p-4 border border-gray-200 rounded-lg"></div>',
    preview: 'Empty container with padding and border',
    type: 'container'
  },
  {
    id: 'heading-h1',
    name: 'Heading 1',
    category: 'text',
    icon: Type,
    description: 'Main page heading',
    html: '<h1>Your Heading Here</h1>',
    preview: 'Large heading text',
    type: 'text'
  },
  {
    id: 'heading-h2',
    name: 'Heading 2',
    category: 'text',
    icon: Type,
    description: 'Section heading',
    html: '<h2>Section Heading</h2>',
    preview: 'Medium heading text',
    type: 'text'
  },
  {
    id: 'paragraph',
    name: 'Paragraph',
    category: 'text',
    icon: Type,
    description: 'Text paragraph',
    html: '<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>',
    preview: 'Body text paragraph',
    type: 'text'
  },
  {
    id: 'button',
    name: 'Button',
    category: 'interactive',
    icon: Mouse,
    description: 'Clickable button',
    html: '<button class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Click Me</button>',
    preview: 'Interactive button',
    type: 'container'
  },
  {
    id: 'image',
    name: 'Image',
    category: 'media',
    icon: Image,
    description: 'Image element',
    html: '<img src="https://via.placeholder.com/300x200" alt="Placeholder" class="w-full h-auto rounded" />',
    preview: 'Responsive image',
    type: 'image'
  },
  {
    id: 'video',
    name: 'Video',
    category: 'media',
    icon: Video,
    description: 'HTML5 video player',
    html: '<video controls class="w-full h-auto rounded"><source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4">Your browser does not support the video tag.</video>',
    preview: 'Video player with controls',
    type: 'video'
  },
  {
    id: 'two-column',
    name: 'Two Columns',
    category: 'layout',
    icon: Grid,
    description: 'Two column layout',
    html: '<div class="grid grid-cols-2 gap-4"><div class="p-4 bg-gray-100 rounded">Column 1</div><div class="p-4 bg-gray-100 rounded">Column 2</div></div>',
    preview: 'Side-by-side columns',
    type: 'container'
  },
  {
    id: 'navbar',
    name: 'Navigation Bar',
    category: 'navigation',
    icon: Navigation,
    description: 'Horizontal navigation',
    html: '<nav class="flex items-center justify-between p-4 bg-white border-b"><div class="font-bold">Logo</div><div class="flex space-x-4"><a href="#" class="hover:text-blue-500">Home</a><a href="#" class="hover:text-blue-500">About</a><a href="#" class="hover:text-blue-500">Contact</a></div></nav>',
    preview: 'Navigation header',
    type: 'container'
  },

  // Ecommerce Components
  {
    id: 'product-card',
    name: 'Product Card',
    category: 'ecommerce',
    icon: ShoppingCart,
    description: 'Product display card with image, title, price',
    html: '<div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e" alt="Product" class="w-full h-48 object-cover"><div class="p-4"><h3 class="font-semibold text-lg mb-2">Premium Headphones</h3><p class="text-gray-600 text-sm mb-3">High-quality wireless headphones with noise cancellation</p><div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="text-xl font-bold text-gray-900">$199.99</span><span class="text-sm text-gray-500 line-through">$249.99</span></div><div class="flex items-center"><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><span class="text-sm text-gray-600 ml-1">4.8 (124)</span></div></div><button class="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">Add to Cart</button></div></div>',
    preview: 'Product card with rating and add to cart',
    type: 'container'
  },
  {
    id: 'product-grid',
    name: 'Product Grid',
    category: 'ecommerce',
    icon: Grid,
    description: 'Grid layout for multiple products',
    html: '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"><div class="bg-white rounded-lg shadow-md overflow-hidden"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e" alt="Product 1" class="w-full h-48 object-cover"><div class="p-4"><h3 class="font-semibold">Product 1</h3><p class="text-gray-600">$99.99</p></div></div><div class="bg-white rounded-lg shadow-md overflow-hidden"><img src="https://images.unsplash.com/photo-1572635196237-14b3f281503f" alt="Product 2" class="w-full h-48 object-cover"><div class="p-4"><h3 class="font-semibold">Product 2</h3><p class="text-gray-600">$149.99</p></div></div><div class="bg-white rounded-lg shadow-md overflow-hidden"><img src="https://images.unsplash.com/photo-1586953208448-b95a79798f07" alt="Product 3" class="w-full h-48 object-cover"><div class="p-4"><h3 class="font-semibold">Product 3</h3><p class="text-gray-600">$79.99</p></div></div></div>',
    preview: 'Responsive product grid',
    type: 'container'
  },
  {
    id: 'shopping-cart',
    name: 'Shopping Cart',
    category: 'ecommerce',
    icon: ShoppingCart,
    description: 'Shopping cart summary widget',
    html: '<div class="bg-white rounded-lg shadow-md p-6 max-w-md"><h3 class="text-lg font-semibold mb-4">Shopping Cart</h3><div class="space-y-4"><div class="flex items-center justify-between py-2 border-b"><div class="flex items-center gap-3"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e" alt="Product" class="w-12 h-12 rounded object-cover"><div><p class="font-medium">Headphones</p><p class="text-sm text-gray-600">Qty: 1</p></div></div><span class="font-semibold">$199.99</span></div><div class="flex items-center justify-between py-2 border-b"><div class="flex items-center gap-3"><img src="https://images.unsplash.com/photo-1572635196237-14b3f281503f" alt="Product" class="w-12 h-12 rounded object-cover"><div><p class="font-medium">Mouse</p><p class="text-sm text-gray-600">Qty: 2</p></div></div><span class="font-semibold">$79.98</span></div></div><div class="mt-6 pt-4 border-t"><div class="flex justify-between items-center mb-4"><span class="text-lg font-semibold">Total: $279.97</span></div><button class="w-full bg-green-600 text-white py-3 rounded-md hover:bg-green-700 transition-colors">Checkout</button></div></div>',
    preview: 'Cart with items and checkout',
    type: 'container'
  },
  {
    id: 'checkout-form',
    name: 'Checkout Form',
    category: 'ecommerce',
    icon: CreditCard,
    description: 'Complete checkout form',
    html: '<div class="bg-white rounded-lg shadow-md p-6 max-w-2xl"><h2 class="text-2xl font-bold mb-6">Checkout</h2><form class="space-y-6"><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label class="block text-sm font-medium mb-2">First Name</label><input type="text" class="w-full p-3 border rounded-md" required></div><div><label class="block text-sm font-medium mb-2">Last Name</label><input type="text" class="w-full p-3 border rounded-md" required></div></div><div><label class="block text-sm font-medium mb-2">Email</label><input type="email" class="w-full p-3 border rounded-md" required></div><div><label class="block text-sm font-medium mb-2">Address</label><input type="text" class="w-full p-3 border rounded-md" required></div><div class="grid grid-cols-1 md:grid-cols-3 gap-4"><div><label class="block text-sm font-medium mb-2">City</label><input type="text" class="w-full p-3 border rounded-md" required></div><div><label class="block text-sm font-medium mb-2">State</label><input type="text" class="w-full p-3 border rounded-md" required></div><div><label class="block text-sm font-medium mb-2">ZIP</label><input type="text" class="w-full p-3 border rounded-md" required></div></div><div class="border-t pt-6"><h3 class="text-lg font-semibold mb-4">Payment Information</h3><div><label class="block text-sm font-medium mb-2">Card Number</label><input type="text" placeholder="1234 5678 9012 3456" class="w-full p-3 border rounded-md" required></div><div class="grid grid-cols-2 gap-4 mt-4"><div><label class="block text-sm font-medium mb-2">Expiry Date</label><input type="text" placeholder="MM/YY" class="w-full p-3 border rounded-md" required></div><div><label class="block text-sm font-medium mb-2">CVV</label><input type="text" placeholder="123" class="w-full p-3 border rounded-md" required></div></div></div><button type="submit" class="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 transition-colors font-semibold">Complete Order</button></form></div>',
    preview: 'Full checkout form with payment',
    type: 'container'
  },
  {
    id: 'price-table',
    name: 'Price Table',
    category: 'ecommerce',
    icon: CreditCard,
    description: 'Subscription pricing table',
    html: '<div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto"><div class="bg-white rounded-lg shadow-md p-6 border"><h3 class="text-xl font-bold text-center mb-4">Basic</h3><div class="text-center mb-6"><span class="text-4xl font-bold">$9</span><span class="text-gray-600">/month</span></div><ul class="space-y-3 mb-6"><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Up to 5 projects</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Basic support</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>10GB storage</li></ul><button class="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors">Choose Plan</button></div><div class="bg-white rounded-lg shadow-lg p-6 border-2 border-blue-500 relative"><div class="absolute -top-3 left-1/2 transform -translate-x-1/2"><span class="bg-blue-500 text-white px-3 py-1 rounded-full text-sm">Popular</span></div><h3 class="text-xl font-bold text-center mb-4">Pro</h3><div class="text-center mb-6"><span class="text-4xl font-bold">$29</span><span class="text-gray-600">/month</span></div><ul class="space-y-3 mb-6"><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Unlimited projects</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Priority support</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>100GB storage</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Team collaboration</li></ul><button class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">Choose Plan</button></div><div class="bg-white rounded-lg shadow-md p-6 border"><h3 class="text-xl font-bold text-center mb-4">Enterprise</h3><div class="text-center mb-6"><span class="text-4xl font-bold">$99</span><span class="text-gray-600">/month</span></div><ul class="space-y-3 mb-6"><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Everything in Pro</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Custom integrations</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Dedicated support</li><li class="flex items-center"><svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>Unlimited storage</li></ul><button class="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors">Choose Plan</button></div></div>',
    preview: 'Three-tier pricing table',
    type: 'container'
  },
  {
    id: 'product-reviews',
    name: 'Product Reviews',
    category: 'ecommerce',
    icon: Star,
    description: 'Customer reviews section',
    html: '<div class="bg-white rounded-lg shadow-md p-6"><h3 class="text-xl font-bold mb-6">Customer Reviews</h3><div class="flex items-center mb-6"><div class="flex items-center mr-4"><span class="text-3xl font-bold mr-2">4.8</span><div class="flex"><svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-5 h-5 text-gray-300 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg></div></div><span class="text-gray-600">Based on 124 reviews</span></div><div class="space-y-6"><div class="border-b pb-6"><div class="flex items-start gap-4"><div class="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center"><span class="text-sm font-semibold">JD</span></div><div class="flex-1"><div class="flex items-center gap-2 mb-2"><span class="font-semibold">John Doe</span><div class="flex"><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg></div><span class="text-sm text-gray-500 ml-2">2 days ago</span></div><p class="text-gray-700">Amazing product! The quality exceeded my expectations and shipping was fast. Highly recommend!</p></div></div><div class="border-b pb-6"><div class="flex items-start gap-4"><div class="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center"><span class="text-sm font-semibold">SM</span></div><div class="flex-1"><div class="flex items-center gap-2 mb-2"><span class="font-semibold">Sarah Miller</span><div class="flex"><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg><svg class="w-4 h-4 text-gray-300 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg></div><span class="text-sm text-gray-500 ml-2">1 week ago</span></div><p class="text-gray-700">Good value for money. Works as described and customer service was helpful.</p></div></div></div><button class="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">Write a Review</button></div>',
    preview: 'Reviews with ratings and comments',
    type: 'container'
  },
  {
    id: 'product-qa',
    name: 'Product Q&A',
    category: 'ecommerce',
    icon: MessageSquare,
    description: 'Product questions and answers',
    html: '<div class="bg-white rounded-lg shadow-md p-6"><h3 class="text-xl font-bold mb-6">Questions & Answers</h3><div class="space-y-6"><div class="border-b pb-6"><div class="mb-4"><span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mb-2">Q</span><p class="font-semibold text-gray-800">Is this product suitable for outdoor use?</p><p class="text-sm text-gray-500 mt-1">Asked by Mike on January 15, 2024</p></div><div class="ml-6"><span class="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mb-2">A</span><p class="text-gray-700">Yes, this product is designed for both indoor and outdoor use. It has an IP65 water resistance rating, making it suitable for most weather conditions.</p><p class="text-sm text-gray-500 mt-1">Answered by Customer Service on January 15, 2024</p></div></div><div class="border-b pb-6"><div class="mb-4"><span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mb-2">Q</span><p class="font-semibold text-gray-800">What is the warranty period for this item?</p><p class="text-sm text-gray-500 mt-1">Asked by Jennifer on January 12, 2024</p></div><div class="ml-6"><span class="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mb-2">A</span><p class="text-gray-700">This product comes with a 2-year manufacturer warranty covering defects in materials and workmanship. Extended warranty options are available at checkout.</p><p class="text-sm text-gray-500 mt-1">Answered by Customer Service on January 12, 2024</p></div></div><div><div class="mb-4"><span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mb-2">Q</span><p class="font-semibold text-gray-800">Can I return this if it doesn\'t meet my expectations?</p><p class="text-sm text-gray-500 mt-1">Asked by David on January 10, 2024</p></div><div class="ml-6"><span class="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full mb-2">Pending</span><p class="text-gray-500 italic">This question is awaiting an answer from our team.</p></div></div></div><div class="mt-8 p-4 bg-gray-50 rounded-lg"><h4 class="font-semibold mb-3">Have a question?</h4><textarea class="w-full p-3 border rounded-md resize-none" rows="3" placeholder="Ask your question here..."></textarea><button class="mt-3 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">Submit Question</button></div></div>',
    preview: 'Q&A section with ask question form',
    type: 'container'
  },
  
  // Widget Components
  {
    id: 'youtube-embed',
    name: 'YouTube Video',
    category: 'widgets',
    icon: Video,
    description: 'Embed YouTube videos',
    html: '<iframe width="560" height="315" src="https://www.youtube.com/embed/dQw4w9WgXcQ" frameborder="0" allowfullscreen class="w-full rounded"></iframe>',
    preview: 'YouTube video embed',
    type: 'iframe'
  },
  {
    id: 'google-maps',
    name: 'Google Maps',
    category: 'widgets',
    icon: MapPin,
    description: 'Embed Google Maps',
    html: '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.1!2d-74.0059!3d40.7128!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDDigrA0Miw3J04gNzTCsDAw4oCyMzVXIzAw!5e0!3m2!1sen!2sus!4v1234567890" width="600" height="450" frameborder="0" allowfullscreen class="w-full rounded"></iframe>',
    preview: 'Interactive Google Maps',
    type: 'iframe'
  },
  {
    id: 'chart-bar',
    name: 'Bar Chart',
    category: 'widgets',
    icon: BarChart3,
    description: 'Chart.js bar chart',
    html: '<div class="p-4 bg-white rounded border"><canvas id="barChart" width="400" height="200"></canvas><script>const ctx = document.getElementById("barChart").getContext("2d"); new Chart(ctx, { type: "bar", data: { labels: ["Jan", "Feb", "Mar", "Apr"], datasets: [{ label: "Sales", data: [12, 19, 3, 5], backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"] }] }, options: { responsive: true } });</script></div>',
    preview: 'Interactive bar chart',
    type: 'container'
  },
  {
    id: 'chart-line',
    name: 'Line Chart',
    category: 'widgets',
    icon: BarChart3,
    description: 'Chart.js line chart',
    html: '<div class="p-4 bg-white rounded border"><canvas id="lineChart" width="400" height="200"></canvas><script>const ctx = document.getElementById("lineChart").getContext("2d"); new Chart(ctx, { type: "line", data: { labels: ["Jan", "Feb", "Mar", "Apr"], datasets: [{ label: "Revenue", data: [100, 150, 120, 180], borderColor: "#3b82f6", tension: 0.1 }] }, options: { responsive: true } });</script></div>',
    preview: 'Interactive line chart',
    type: 'container'
  },
  {
    id: 'contact-form',
    name: 'Contact Form',
    category: 'interactive',
    icon: Mouse,
    description: 'Contact form with validation',
    html: '<form class="max-w-md mx-auto p-6 bg-white rounded-lg border"><h3 class="text-lg font-semibold mb-4">Contact Us</h3><div class="mb-4"><label class="block text-sm font-medium mb-2">Name</label><input type="text" class="w-full p-2 border rounded" required></div><div class="mb-4"><label class="block text-sm font-medium mb-2">Email</label><input type="email" class="w-full p-2 border rounded" required></div><div class="mb-4"><label class="block text-sm font-medium mb-2">Message</label><textarea class="w-full p-2 border rounded h-24" required></textarea></div><button type="submit" class="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600">Send Message</button></form>',
    preview: 'Complete contact form',
    type: 'container'
  },
  
  // Icon Components
  {
    id: 'icon-heart',
    name: 'Heart Icon',
    category: 'icons',
    icon: Shapes,
    description: 'SVG heart icon',
    html: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    preview: 'Heart icon',
    type: 'container'
  },
  {
    id: 'icon-star',
    name: 'Star Icon',
    category: 'icons',
    icon: Shapes,
    description: 'SVG star icon',
    html: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>',
    preview: 'Star icon',
    type: 'container'
  }
];

export function ComponentLibrary({ onDragStart }: ComponentLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredComponents = componentItems.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         component.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || component.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDragStart = (e: React.DragEvent, component: ComponentItem) => {
    const dragData = JSON.stringify({
      id: component.id,
      name: component.name,
      html: component.html,
      type: component.type || 'container'
    });
    
    // Set data with multiple formats for better compatibility
    e.dataTransfer.setData('application/json', dragData);
    e.dataTransfer.setData('text/plain', dragData);
    e.dataTransfer.effectAllowed = 'copy';
    
    // Store in a global variable as fallback
    window.draggedComponentData = dragData;
    
    console.log('Drag started with data:', dragData);
    onDragStart(component);
  };

  return (
    <div className="h-full flex flex-col bg-card border-r">
      <div className="p-4 border-b">
        <h2 className="mb-4">Components</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="p-4 border-b">
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={selectedCategory === null ? "default" : "secondary"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Badge>
          {componentCategories.map(category => (
            <Badge
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(category.id)}
            >
              <category.icon className="w-3 h-3 mr-1" />
              {category.name}
            </Badge>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {filteredComponents.map(component => (
            <div
              key={component.id}
              draggable
              onDragStart={(e) => handleDragStart(e, component)}
              onDragEnd={() => {
                // Clean up on drag end
                console.log('Drag ended for:', component.name);
              }}
              className="p-3 bg-muted rounded-lg cursor-move hover:bg-accent transition-colors border select-none"
            >
              <div className="flex items-center gap-3 mb-2">
                <component.icon className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{component.name}</span>
              </div>
              <p className="text-xs text-muted-foreground">{component.description}</p>
              <div className="mt-2 text-xs text-muted-foreground italic">
                {component.preview}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}