import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { 
  CreditCard,
  Truck,
  Shield,
  Eye,
  Settings,
  Palette,
  Layout,
  CheckCircle,
  User,
  MapPin,
  ShoppingBag
} from 'lucide-react';

interface CheckoutBuilderProps {
  siteId: string;
}

interface CheckoutSettings {
  layout: 'single-page' | 'multi-step';
  showOrderSummary: boolean;
  enableGuestCheckout: boolean;
  requireAccountCreation: boolean;
  showProgressIndicator: boolean;
  enableExpressCheckout: boolean;
  autoSaveProgress: boolean;
  fields: CheckoutField[];
  paymentMethods: PaymentMethod[];
  shippingMethods: ShippingMethod[];
  styling: CheckoutStyling;
}

interface CheckoutField {
  id: string;
  name: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'checkbox';
  required: boolean;
  placeholder?: string;
  options?: string[];
  section: 'customer' | 'shipping' | 'billing' | 'additional';
  order: number;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: 'card' | 'paypal' | 'apple-pay' | 'google-pay' | 'bank-transfer' | 'crypto';
  enabled: boolean;
  icon: string;
  description?: string;
}

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
  enabled: boolean;
}

interface CheckoutStyling {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  borderRadius: number;
  fontFamily: string;
  buttonStyle: 'rounded' | 'square' | 'pill';
}

export function CheckoutBuilder({ siteId }: CheckoutBuilderProps) {
  const [checkoutSettings, setCheckoutSettings] = useState<CheckoutSettings>({
    layout: 'single-page',
    showOrderSummary: true,
    enableGuestCheckout: true,
    requireAccountCreation: false,
    showProgressIndicator: true,
    enableExpressCheckout: true,
    autoSaveProgress: true,
    fields: [
      { id: '1', name: 'Email', type: 'email', required: true, section: 'customer', order: 1 },
      { id: '2', name: 'First Name', type: 'text', required: true, section: 'customer', order: 2 },
      { id: '3', name: 'Last Name', type: 'text', required: true, section: 'customer', order: 3 },
      { id: '4', name: 'Phone', type: 'tel', required: false, section: 'customer', order: 4 },
      { id: '5', name: 'Address', type: 'text', required: true, section: 'shipping', order: 1 },
      { id: '6', name: 'City', type: 'text', required: true, section: 'shipping', order: 2 },
      { id: '7', name: 'Postal Code', type: 'text', required: true, section: 'shipping', order: 3 },
      { id: '8', name: 'Country', type: 'select', required: true, section: 'shipping', order: 4, options: ['United States', 'Canada', 'United Kingdom'] }
    ],
    paymentMethods: [
      { id: '1', name: 'Credit Card', type: 'card', enabled: true, icon: '💳', description: 'Visa, Mastercard, American Express' },
      { id: '2', name: 'PayPal', type: 'paypal', enabled: true, icon: '🎯', description: 'Pay with your PayPal account' },
      { id: '3', name: 'Apple Pay', type: 'apple-pay', enabled: true, icon: '🍎', description: 'Pay with Touch ID or Face ID' },
      { id: '4', name: 'Google Pay', type: 'google-pay', enabled: true, icon: '🔍', description: 'Pay with your Google account' }
    ],
    shippingMethods: [
      { id: '1', name: 'Standard Shipping', description: 'Delivered in 5-7 business days', price: 5.99, estimatedDays: '5-7 days', enabled: true },
      { id: '2', name: 'Express Shipping', description: 'Delivered in 2-3 business days', price: 12.99, estimatedDays: '2-3 days', enabled: true },
      { id: '3', name: 'Overnight Shipping', description: 'Delivered next business day', price: 24.99, estimatedDays: '1 day', enabled: true }
    ],
    styling: {
      primaryColor: '#030213',
      secondaryColor: '#f1f1f4',
      backgroundColor: '#ffffff',
      borderRadius: 8,
      fontFamily: 'Inter',
      buttonStyle: 'rounded'
    }
  });

  const [activeTab, setActiveTab] = useState('layout');
  const [previewMode, setPreviewMode] = useState(false);

  const handleFieldUpdate = (fieldId: string, updates: Partial<CheckoutField>) => {
    setCheckoutSettings({
      ...checkoutSettings,
      fields: checkoutSettings.fields.map(field => 
        field.id === fieldId ? { ...field, ...updates } : field
      )
    });
  };

  const handlePaymentMethodToggle = (methodId: string) => {
    setCheckoutSettings({
      ...checkoutSettings,
      paymentMethods: checkoutSettings.paymentMethods.map(method =>
        method.id === methodId ? { ...method, enabled: !method.enabled } : method
      )
    });
  };

  const handleShippingMethodToggle = (methodId: string) => {
    setCheckoutSettings({
      ...checkoutSettings,
      shippingMethods: checkoutSettings.shippingMethods.map(method =>
        method.id === methodId ? { ...method, enabled: !method.enabled } : method
      )
    });
  };

  const renderCheckoutPreview = () => (
    <div className="border rounded-lg p-6 bg-white" style={{ backgroundColor: checkoutSettings.styling.backgroundColor }}>
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold">Checkout</h2>
          {checkoutSettings.showProgressIndicator && (
            <div className="flex items-center justify-center mt-4 space-x-2">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">1</div>
                <span className="ml-2 text-sm font-medium">Information</span>
              </div>
              <div className="w-8 h-px bg-gray-300 mx-2"></div>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm">2</div>
                <span className="ml-2 text-sm text-gray-600">Payment</span>
              </div>
            </div>
          )}
        </div>

        {/* Customer Information */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <User className="h-4 w-4" />
            Customer Information
          </h3>
          {checkoutSettings.fields
            .filter(field => field.section === 'customer')
            .sort((a, b) => a.order - b.order)
            .map(field => (
              <div key={field.id}>
                <Label className="text-sm">{field.name} {field.required && '*'}</Label>
                <Input 
                  type={field.type} 
                  placeholder={field.placeholder || `Enter ${field.name.toLowerCase()}`}
                  className="mt-1"
                />
              </div>
            ))}
        </div>

        {/* Shipping Information */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Shipping Address
          </h3>
          {checkoutSettings.fields
            .filter(field => field.section === 'shipping')
            .sort((a, b) => a.order - b.order)
            .map(field => (
              <div key={field.id}>
                <Label className="text-sm">{field.name} {field.required && '*'}</Label>
                {field.type === 'select' ? (
                  <Select>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={`Select ${field.name.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map(option => (
                        <SelectItem key={option} value={option}>{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input 
                    type={field.type} 
                    placeholder={field.placeholder || `Enter ${field.name.toLowerCase()}`}
                    className="mt-1"
                  />
                )}
              </div>
            ))}
        </div>

        {/* Shipping Methods */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Shipping Method
          </h3>
          <div className="space-y-2">
            {checkoutSettings.shippingMethods
              .filter(method => method.enabled)
              .map(method => (
                <div key={method.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="radio" name="shipping" className="text-primary" />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-medium">{method.name}</span>
                      <span>${method.price}</span>
                    </div>
                    <p className="text-sm text-gray-600">{method.description}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payment Method
          </h3>
          <div className="space-y-2">
            {checkoutSettings.paymentMethods
              .filter(method => method.enabled)
              .map(method => (
                <div key={method.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="radio" name="payment" className="text-primary" />
                  <span className="text-lg">{method.icon}</span>
                  <div className="flex-1">
                    <span className="font-medium">{method.name}</span>
                    {method.description && (
                      <p className="text-sm text-gray-600">{method.description}</p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Order Summary */}
        {checkoutSettings.showOrderSummary && (
          <div className="space-y-4">
            <h3 className="font-medium flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Order Summary
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>$99.99</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>$5.99</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>$8.50</span>
              </div>
              <hr />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>$114.48</span>
              </div>
            </div>
          </div>
        )}

        {/* Complete Order Button */}
        <Button 
          className="w-full" 
          size="lg"
          style={{ 
            backgroundColor: checkoutSettings.styling.primaryColor,
            borderRadius: checkoutSettings.styling.buttonStyle === 'pill' ? '9999px' : 
                           checkoutSettings.styling.buttonStyle === 'square' ? '4px' : 
                           `${checkoutSettings.styling.borderRadius}px`
          }}
        >
          Complete Order
        </Button>

        {/* Security Badge */}
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
          <Shield className="h-4 w-4" />
          <span>Secure 256-bit SSL encryption</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Checkout Builder</h2>
          <p className="text-muted-foreground">Design and configure your one-page checkout experience</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
            <Eye className="h-4 w-4 mr-2" />
            {previewMode ? 'Edit' : 'Preview'}
          </Button>
          <Button>
            <CheckCircle className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {previewMode ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Checkout Preview</CardTitle>
              <CardDescription>This is how your checkout will look to customers</CardDescription>
            </CardHeader>
            <CardContent>
              {renderCheckoutPreview()}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="fields">Fields</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="styling">Styling</TabsTrigger>
          </TabsList>

          <TabsContent value="layout" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Layout Settings</CardTitle>
                <CardDescription>Configure the overall checkout layout and behavior</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Single Page Checkout</Label>
                        <p className="text-sm text-muted-foreground">Show all steps on one page</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.layout === 'single-page'}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            layout: checked ? 'single-page' : 'multi-step'
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Show Order Summary</Label>
                        <p className="text-sm text-muted-foreground">Display order details during checkout</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.showOrderSummary}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            showOrderSummary: checked
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Guest Checkout</Label>
                        <p className="text-sm text-muted-foreground">Allow checkout without account</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.enableGuestCheckout}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            enableGuestCheckout: checked
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Progress Indicator</Label>
                        <p className="text-sm text-muted-foreground">Show checkout progress steps</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.showProgressIndicator}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            showProgressIndicator: checked
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Express Checkout</Label>
                        <p className="text-sm text-muted-foreground">Enable Apple Pay, Google Pay</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.enableExpressCheckout}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            enableExpressCheckout: checked
                          })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Auto-save Progress</Label>
                        <p className="text-sm text-muted-foreground">Save customer progress automatically</p>
                      </div>
                      <Switch 
                        checked={checkoutSettings.autoSaveProgress}
                        onCheckedChange={(checked) => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            autoSaveProgress: checked
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fields" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Checkout Fields</CardTitle>
                <CardDescription>Customize the information you collect from customers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['customer', 'shipping', 'billing', 'additional'].map(section => (
                    <div key={section}>
                      <h4 className="font-medium capitalize mb-3">{section} Information</h4>
                      <div className="space-y-2">
                        {checkoutSettings.fields
                          .filter(field => field.section === section)
                          .sort((a, b) => a.order - b.order)
                          .map(field => (
                            <div key={field.id} className="flex items-center gap-4 p-3 border rounded-lg">
                              <div className="flex-1 grid grid-cols-4 gap-3">
                                <Input
                                  value={field.name}
                                  onChange={(e) => handleFieldUpdate(field.id, { name: e.target.value })}
                                  placeholder="Field name"
                                />
                                <Select
                                  value={field.type}
                                  onValueChange={(value) => handleFieldUpdate(field.id, { type: value as any })}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="text">Text</SelectItem>
                                    <SelectItem value="email">Email</SelectItem>
                                    <SelectItem value="tel">Phone</SelectItem>
                                    <SelectItem value="select">Dropdown</SelectItem>
                                    <SelectItem value="checkbox">Checkbox</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Input
                                  value={field.placeholder || ''}
                                  onChange={(e) => handleFieldUpdate(field.id, { placeholder: e.target.value })}
                                  placeholder="Placeholder text"
                                />
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={field.required}
                                    onCheckedChange={(checked) => handleFieldUpdate(field.id, { required: checked })}
                                  />
                                  <Label className="text-sm">Required</Label>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
                <CardDescription>Configure available payment options</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {checkoutSettings.paymentMethods.map(method => (
                    <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{method.icon}</span>
                        <div>
                          <p className="font-medium">{method.name}</p>
                          <p className="text-sm text-muted-foreground">{method.description}</p>
                        </div>
                      </div>
                      <Switch
                        checked={method.enabled}
                        onCheckedChange={() => handlePaymentMethodToggle(method.id)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="shipping" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Methods</CardTitle>
                <CardDescription>Configure shipping options and pricing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {checkoutSettings.shippingMethods.map(method => (
                    <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium">{method.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold">${method.price}</span>
                            <Badge variant="outline">{method.estimatedDays}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{method.description}</p>
                      </div>
                      <Switch
                        checked={method.enabled}
                        onCheckedChange={() => handleShippingMethodToggle(method.id)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="styling" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Checkout Styling</CardTitle>
                <CardDescription>Customize the appearance of your checkout</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Primary Color</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          type="color"
                          value={checkoutSettings.styling.primaryColor}
                          onChange={(e) => setCheckoutSettings({
                            ...checkoutSettings,
                            styling: { ...checkoutSettings.styling, primaryColor: e.target.value }
                          })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={checkoutSettings.styling.primaryColor}
                          onChange={(e) => setCheckoutSettings({
                            ...checkoutSettings,
                            styling: { ...checkoutSettings.styling, primaryColor: e.target.value }
                          })}
                          placeholder="#030213"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>Background Color</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          type="color"
                          value={checkoutSettings.styling.backgroundColor}
                          onChange={(e) => setCheckoutSettings({
                            ...checkoutSettings,
                            styling: { ...checkoutSettings.styling, backgroundColor: e.target.value }
                          })}
                          className="w-16 h-10"
                        />
                        <Input
                          value={checkoutSettings.styling.backgroundColor}
                          onChange={(e) => setCheckoutSettings({
                            ...checkoutSettings,
                            styling: { ...checkoutSettings.styling, backgroundColor: e.target.value }
                          })}
                          placeholder="#ffffff"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Button Style</Label>
                      <Select
                        value={checkoutSettings.styling.buttonStyle}
                        onValueChange={(value: 'rounded' | 'square' | 'pill') => 
                          setCheckoutSettings({
                            ...checkoutSettings,
                            styling: { ...checkoutSettings.styling, buttonStyle: value }
                          })
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rounded">Rounded</SelectItem>
                          <SelectItem value="square">Square</SelectItem>
                          <SelectItem value="pill">Pill</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Border Radius</Label>
                      <Input
                        type="number"
                        value={checkoutSettings.styling.borderRadius}
                        onChange={(e) => setCheckoutSettings({
                          ...checkoutSettings,
                          styling: { ...checkoutSettings.styling, borderRadius: parseInt(e.target.value) }
                        })}
                        className="mt-1"
                        min="0"
                        max="20"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}