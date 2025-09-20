import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';
import { 
  Building2, 
  Users, 
  CreditCard, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Crown,
  Shield,
  Key,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react';

interface OrganizationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentOrganization: any;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  website?: string;
  industry?: string;
  size?: string;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  contact?: {
    email: string;
    phone: string;
  };
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'suspended' | 'trial';
  createdAt: string;
  settings: {
    allowPublicSignup: boolean;
    requireEmailVerification: boolean;
    enableSSO: boolean;
    enable2FA: boolean;
    allowGuestAccess: boolean;
    customBranding: boolean;
  };
  limits: {
    sites: number;
    users: number;
    storage: number; // GB
    bandwidth: number; // GB/month
    apiCalls: number;
  };
  usage: {
    sites: number;
    users: number;
    storage: number;
    bandwidth: number;
    apiCalls: number;
  };
}

interface OrganizationMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  lastActive: string;
  joinedAt: string;
  avatar?: string;
}

interface Invitation {
  id: string;
  email: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  invitedBy: string;
  invitedAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired';
}

export function OrganizationManager({ isOpen, onClose, currentOrganization }: OrganizationManagerProps) {
  const [activeTab, setActiveTab] = useState('general');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);

  // Mock organization data
  const [organization, setOrganization] = useState<Organization>({
    id: 'org-1',
    name: 'Acme Corporation',
    slug: 'acme-corp',
    description: 'Building the future of web development',
    website: 'https://acme.com',
    industry: 'Technology',
    size: '50-200',
    address: {
      street: '123 Tech Street',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      country: 'United States'
    },
    contact: {
      email: 'contact@acme.com',
      phone: '+1 (555) 123-4567'
    },
    plan: 'professional',
    status: 'active',
    createdAt: '2023-06-15T10:00:00Z',
    settings: {
      allowPublicSignup: false,
      requireEmailVerification: true,
      enableSSO: true,
      enable2FA: true,
      allowGuestAccess: false,
      customBranding: true
    },
    limits: {
      sites: 50,
      users: 25,
      storage: 500,
      bandwidth: 1000,
      apiCalls: 100000
    },
    usage: {
      sites: 12,
      users: 18,
      storage: 156.8,
      bandwidth: 234.5,
      apiCalls: 45620
    }
  });

  const [members, setMembers] = useState<OrganizationMember[]>([
    {
      id: '1',
      name: 'John Doe',
      email: 'john@acme.com',
      role: 'owner',
      status: 'active',
      lastActive: '2024-01-20T14:30:00Z',
      joinedAt: '2023-06-15T10:00:00Z'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah@acme.com',
      role: 'admin',
      status: 'active',
      lastActive: '2024-01-20T12:15:00Z',
      joinedAt: '2023-07-01T09:00:00Z'
    },
    {
      id: '3',
      name: 'Mike Chen',
      email: 'mike@acme.com',
      role: 'editor',
      status: 'active',
      lastActive: '2024-01-19T16:45:00Z',
      joinedAt: '2023-08-15T14:30:00Z'
    }
  ]);

  const [invitations, setInvitations] = useState<Invitation[]>([
    {
      id: '1',
      email: 'alice@company.com',
      role: 'editor',
      invitedBy: 'John Doe',
      invitedAt: '2024-01-18T10:00:00Z',
      expiresAt: '2024-01-25T10:00:00Z',
      status: 'pending'
    }
  ]);

  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'viewer' as const,
    message: ''
  });

  const handleInviteUser = () => {
    const newInvitation: Invitation = {
      id: Date.now().toString(),
      email: inviteForm.email,
      role: inviteForm.role,
      invitedBy: 'John Doe',
      invitedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending'
    };
    
    setInvitations([...invitations, newInvitation]);
    setInviteForm({ email: '', role: 'viewer', message: '' });
    setIsInviteDialogOpen(false);
  };

  const handleUpdateMemberRole = (memberId: string, newRole: OrganizationMember['role']) => {
    setMembers(members.map(member => 
      member.id === memberId ? { ...member, role: newRole } : member
    ));
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers(members.filter(member => member.id !== memberId));
  };

  const handleRevokeInvitation = (invitationId: string) => {
    setInvitations(invitations.filter(inv => inv.id !== invitationId));
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, any> = {
      owner: 'default',
      admin: 'secondary',
      editor: 'outline',
      viewer: 'outline'
    };
    return <Badge variant={variants[role]}>{role}</Badge>;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: 'default',
      pending: 'secondary',
      suspended: 'destructive',
      expired: 'outline'
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const calculateUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Organization Management
          </DialogTitle>
          <DialogDescription>
            Manage your organization settings, members, and billing
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="usage">Usage</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-auto">
              <TabsContent value="general" className="p-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Organization Details</CardTitle>
                    <CardDescription>Update your organization information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="org-name">Organization Name</Label>
                        <Input
                          id="org-name"
                          value={organization.name}
                          onChange={(e) => setOrganization({ ...organization, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="org-slug">Organization Slug</Label>
                        <Input
                          id="org-slug"
                          value={organization.slug}
                          onChange={(e) => setOrganization({ ...organization, slug: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="org-description">Description</Label>
                      <Textarea
                        id="org-description"
                        value={organization.description}
                        onChange={(e) => setOrganization({ ...organization, description: e.target.value })}
                        placeholder="Brief description of your organization"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="org-website">Website</Label>
                        <Input
                          id="org-website"
                          value={organization.website}
                          onChange={(e) => setOrganization({ ...organization, website: e.target.value })}
                          placeholder="https://example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="org-industry">Industry</Label>
                        <Select
                          value={organization.industry}
                          onValueChange={(value) => setOrganization({ ...organization, industry: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="technology">Technology</SelectItem>
                            <SelectItem value="healthcare">Healthcare</SelectItem>
                            <SelectItem value="finance">Finance</SelectItem>
                            <SelectItem value="education">Education</SelectItem>
                            <SelectItem value="retail">Retail</SelectItem>
                            <SelectItem value="manufacturing">Manufacturing</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contact-email">Contact Email</Label>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <Input
                            id="contact-email"
                            value={organization.contact?.email}
                            onChange={(e) => setOrganization({
                              ...organization,
                              contact: { ...organization.contact!, email: e.target.value }
                            })}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="contact-phone">Phone Number</Label>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <Input
                            id="contact-phone"
                            value={organization.contact?.phone}
                            onChange={(e) => setOrganization({
                              ...organization,
                              contact: { ...organization.contact!, phone: e.target.value }
                            })}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label>Address</Label>
                      <div className="grid grid-cols-2 gap-4 mt-2">
                        <Input
                          placeholder="Street Address"
                          value={organization.address?.street}
                          onChange={(e) => setOrganization({
                            ...organization,
                            address: { ...organization.address!, street: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="City"
                          value={organization.address?.city}
                          onChange={(e) => setOrganization({
                            ...organization,
                            address: { ...organization.address!, city: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="State"
                          value={organization.address?.state}
                          onChange={(e) => setOrganization({
                            ...organization,
                            address: { ...organization.address!, state: e.target.value }
                          })}
                        />
                        <Input
                          placeholder="ZIP Code"
                          value={organization.address?.zip}
                          onChange={(e) => setOrganization({
                            ...organization,
                            address: { ...organization.address!, zip: e.target.value }
                          })}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="members" className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">Team Members</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage who has access to your organization
                    </p>
                  </div>
                  <Button onClick={() => setIsInviteDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Invite Member
                  </Button>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Active Members</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Last Active</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {members.map((member) => (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <p className="text-sm text-muted-foreground">{member.email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getRoleBadge(member.role)}
                                {member.role === 'owner' && <Crown className="h-4 w-4 text-yellow-500" />}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(member.status)}</TableCell>
                            <TableCell>{new Date(member.lastActive).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {member.role !== 'owner' && (
                                  <>
                                    <Select
                                      value={member.role}
                                      onValueChange={(value: any) => handleUpdateMemberRole(member.id, value)}
                                    >
                                      <SelectTrigger className="w-24">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="editor">Editor</SelectItem>
                                        <SelectItem value="viewer">Viewer</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveMember(member.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {invitations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Pending Invitations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Invited By</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invitations.map((invitation) => (
                            <TableRow key={invitation.id}>
                              <TableCell>{invitation.email}</TableCell>
                              <TableCell>{getRoleBadge(invitation.role)}</TableCell>
                              <TableCell>{invitation.invitedBy}</TableCell>
                              <TableCell>{getStatusBadge(invitation.status)}</TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRevokeInvitation(invitation.id)}
                                >
                                  Revoke
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="billing" className="p-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Current Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold capitalize">{organization.plan} Plan</h3>
                        <p className="text-muted-foreground">Perfect for growing teams</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">$99/month</p>
                        <p className="text-sm text-muted-foreground">Billed monthly</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Button>Upgrade Plan</Button>
                      <Button variant="outline" className="ml-2">Manage Billing</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Plan Limits</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Sites</span>
                        <span>{organization.usage.sites} / {organization.limits.sites}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${calculateUsagePercentage(organization.usage.sites, organization.limits.sites)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Team Members</span>
                        <span>{organization.usage.users} / {organization.limits.users}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${calculateUsagePercentage(organization.usage.users, organization.limits.users)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Storage</span>
                        <span>{organization.usage.storage}GB / {organization.limits.storage}GB</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${calculateUsagePercentage(organization.usage.storage, organization.limits.storage)}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="security" className="p-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Security Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Require Email Verification</Label>
                        <p className="text-sm text-muted-foreground">New users must verify their email address</p>
                      </div>
                      <Switch
                        checked={organization.settings.requireEmailVerification}
                        onCheckedChange={(checked) => setOrganization({
                          ...organization,
                          settings: { ...organization.settings, requireEmailVerification: checked }
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Enable Single Sign-On (SSO)</Label>
                        <p className="text-sm text-muted-foreground">Allow users to sign in with SSO providers</p>
                      </div>
                      <Switch
                        checked={organization.settings.enableSSO}
                        onCheckedChange={(checked) => setOrganization({
                          ...organization,
                          settings: { ...organization.settings, enableSSO: checked }
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Require Two-Factor Authentication</Label>
                        <p className="text-sm text-muted-foreground">Force all users to enable 2FA</p>
                      </div>
                      <Switch
                        checked={organization.settings.enable2FA}
                        onCheckedChange={(checked) => setOrganization({
                          ...organization,
                          settings: { ...organization.settings, enable2FA: checked }
                        })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Allow Guest Access</Label>
                        <p className="text-sm text-muted-foreground">Enable read-only access for guests</p>
                      </div>
                      <Switch
                        checked={organization.settings.allowGuestAccess}
                        onCheckedChange={(checked) => setOrganization({
                          ...organization,
                          settings: { ...organization.settings, allowGuestAccess: checked }
                        })}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Key className="h-5 w-5" />
                      API Keys
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Manage API keys for programmatic access to your organization
                    </p>
                    <Button>Generate New API Key</Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="usage" className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Sites</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{organization.usage.sites}</div>
                      <p className="text-xs text-muted-foreground">of {organization.limits.sites} limit</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Storage</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{organization.usage.storage}GB</div>
                      <p className="text-xs text-muted-foreground">of {organization.limits.storage}GB limit</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Bandwidth</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{organization.usage.bandwidth}GB</div>
                      <p className="text-xs text-muted-foreground">this month</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">API Calls</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{organization.usage.apiCalls.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">this month</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>

      {/* Invite Member Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to join your organization
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="user@company.com"
              />
            </div>

            <div>
              <Label htmlFor="invite-role">Role</Label>
              <Select
                value={inviteForm.role}
                onValueChange={(value: any) => setInviteForm({ ...inviteForm, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="invite-message">Personal Message (Optional)</Label>
              <Textarea
                id="invite-message"
                value={inviteForm.message}
                onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                placeholder="Add a personal message to the invitation"
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleInviteUser} disabled={!inviteForm.email}>
              Send Invitation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}