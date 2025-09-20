import { useState } from 'react';
import { Users, Shield, Plus, Search, Mail, MoreVertical, UserPlus, Key, Settings } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Switch } from '../ui/switch';
import { Checkbox } from '../ui/checkbox';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  lastActive: string;
  sitesAccess: string[];
  permissions: string[];
  joinedAt: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  userCount: number;
  color: string;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

interface UserManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUserInvite: (email: string, role: string) => void;
  onUserUpdate: (userId: string, updates: Partial<User>) => void;
}

const allPermissions: Permission[] = [
  // Content Management
  { id: 'content.view', name: 'View Content', description: 'View pages and components', category: 'Content' },
  { id: 'content.edit', name: 'Edit Content', description: 'Edit pages and components', category: 'Content' },
  { id: 'content.create', name: 'Create Content', description: 'Create new pages and components', category: 'Content' },
  { id: 'content.delete', name: 'Delete Content', description: 'Delete pages and components', category: 'Content' },
  
  // Publishing
  { id: 'publish.staging', name: 'Publish to Staging', description: 'Deploy changes to staging environment', category: 'Publishing' },
  { id: 'publish.production', name: 'Publish to Production', description: 'Deploy changes to production', category: 'Publishing' },
  { id: 'publish.schedule', name: 'Schedule Publishing', description: 'Schedule automatic deployments', category: 'Publishing' },
  
  // Media
  { id: 'media.view', name: 'View Media', description: 'Access media library', category: 'Media' },
  { id: 'media.upload', name: 'Upload Media', description: 'Upload files to media library', category: 'Media' },
  { id: 'media.delete', name: 'Delete Media', description: 'Remove files from media library', category: 'Media' },
  
  // Site Management
  { id: 'site.settings', name: 'Site Settings', description: 'Modify site configuration', category: 'Site' },
  { id: 'site.themes', name: 'Manage Themes', description: 'Edit themes and styling', category: 'Site' },
  { id: 'site.analytics', name: 'View Analytics', description: 'Access site analytics', category: 'Site' },
  
  // User Management
  { id: 'users.view', name: 'View Users', description: 'See user list and details', category: 'Users' },
  { id: 'users.invite', name: 'Invite Users', description: 'Send user invitations', category: 'Users' },
  { id: 'users.manage', name: 'Manage Users', description: 'Edit user roles and permissions', category: 'Users' },
  { id: 'users.delete', name: 'Remove Users', description: 'Remove users from sites', category: 'Users' },
];

export function UserManager({ isOpen, onClose, currentUser, onUserInvite, onUserUpdate }: UserManagerProps) {
  const [activeTab, setActiveTab] = useState('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Mock data
  const [users] = useState<User[]>([
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      avatar: '/avatars/john.jpg',
      role: 'admin',
      status: 'active',
      lastActive: '2024-03-20T14:30:00Z',
      sitesAccess: ['site-1', 'site-2'],
      permissions: ['content.view', 'content.edit', 'content.create', 'publish.staging', 'publish.production'],
      joinedAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'editor',
      status: 'active',
      lastActive: '2024-03-20T12:15:00Z',
      sitesAccess: ['site-1'],
      permissions: ['content.view', 'content.edit', 'content.create', 'publish.staging'],
      joinedAt: '2024-02-01'
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike@example.com',
      role: 'viewer',
      status: 'active',
      lastActive: '2024-03-19T16:45:00Z',
      sitesAccess: ['site-1', 'site-2'],
      permissions: ['content.view', 'media.view'],
      joinedAt: '2024-02-15'
    },
    {
      id: '4',
      name: 'Sarah Wilson',
      email: 'sarah@example.com',
      role: 'editor',
      status: 'pending',
      lastActive: '',
      sitesAccess: ['site-2'],
      permissions: ['content.view', 'content.edit'],
      joinedAt: '2024-03-18'
    }
  ]);

  const [roles] = useState<Role[]>([
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Full access to all features and settings',
      permissions: allPermissions.map(p => p.id),
      userCount: 1,
      color: 'bg-red-100 text-red-800'
    },
    {
      id: 'editor',
      name: 'Editor',
      description: 'Can create and edit content, publish to staging',
      permissions: ['content.view', 'content.edit', 'content.create', 'publish.staging', 'media.view', 'media.upload'],
      userCount: 2,
      color: 'bg-blue-100 text-blue-800'
    },
    {
      id: 'author',
      name: 'Author',
      description: 'Can create and edit their own content',
      permissions: ['content.view', 'content.edit', 'content.create', 'media.view', 'media.upload'],
      userCount: 0,
      color: 'bg-green-100 text-green-800'
    },
    {
      id: 'viewer',
      name: 'Viewer',
      description: 'Read-only access to content and media',
      permissions: ['content.view', 'media.view', 'site.analytics'],
      userCount: 1,
      color: 'bg-gray-100 text-gray-800'
    }
  ]);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInviteUser = () => {
    onUserInvite(inviteEmail, inviteRole);
    setIsInviteDialogOpen(false);
    setInviteEmail('');
    setInviteRole('editor');
  };

  const getUserRoleBadge = (role: string) => {
    const roleData = roles.find(r => r.id === role);
    return (
      <Badge className={roleData?.color}>
        {roleData?.name || role}
      </Badge>
    );
  };

  const getStatusBadge = (status: User['status']) => {
    const variants = {
      active: 'default',
      inactive: 'secondary',
      pending: 'outline'
    } as const;
    
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const getPermissionsByCategory = () => {
    const categories = allPermissions.reduce((acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = [];
      }
      acc[permission.category].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
    
    return categories;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Management
            </DialogTitle>
            <DialogDescription>
              Manage user accounts, roles, and permissions for your sites
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
              <TabsTrigger value="settings">Access Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
                <Button onClick={() => setIsInviteDialogOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite User
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.filter(u => u.status === 'active').length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Pending Invites</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.filter(u => u.status === 'pending').length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Admin Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</div>
                  </CardContent>
                </Card>
              </div>

              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Sites Access</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map(user => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getUserRoleBadge(user.role)}</TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {user.sitesAccess.map(siteId => (
                              <Badge key={siteId} variant="outline" className="text-xs">
                                {siteId}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {user.lastActive ? new Date(user.lastActive).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                                <Settings className="h-4 w-4 mr-2" />
                                Edit Permissions
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Mail className="h-4 w-4 mr-2" />
                                Send Message
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                Remove Access
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="roles" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold">Roles & Permissions</h3>
                  <p className="text-sm text-muted-foreground">Manage user roles and their permissions</p>
                </div>
                <Button onClick={() => setIsRoleDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Role
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roles.map(role => (
                  <Card key={role.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{role.name}</CardTitle>
                        <Badge className={role.color}>
                          {role.userCount} users
                        </Badge>
                      </div>
                      <CardDescription>{role.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium mb-2">Permissions ({role.permissions.length})</h4>
                          <div className="flex flex-wrap gap-1">
                            {role.permissions.slice(0, 3).map(permissionId => {
                              const permission = allPermissions.find(p => p.id === permissionId);
                              return (
                                <Badge key={permissionId} variant="outline" className="text-xs">
                                  {permission?.name}
                                </Badge>
                              );
                            })}
                            {role.permissions.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{role.permissions.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            Edit Role
                          </Button>
                          <Button size="sm" variant="outline">
                            <Shield className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Permission Categories</CardTitle>
                  <CardDescription>Available permissions grouped by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {Object.entries(getPermissionsByCategory()).map(([category, permissions]) => (
                      <div key={category}>
                        <h4 className="font-medium mb-3">{category}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {permissions.map(permission => (
                            <div key={permission.id} className="flex items-start gap-3 p-3 border rounded">
                              <Key className="h-4 w-4 mt-0.5 text-muted-foreground" />
                              <div>
                                <div className="font-medium text-sm">{permission.name}</div>
                                <div className="text-xs text-muted-foreground">{permission.description}</div>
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

            <TabsContent value="settings" className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold">Access Settings</h3>
                <p className="text-sm text-muted-foreground">Configure site-wide access controls</p>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Site Access</CardTitle>
                    <CardDescription>Control who can access your sites</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="public-access">Allow public registration</Label>
                      <Switch id="public-access" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="domain-restriction">Restrict to company domain</Label>
                      <Switch id="domain-restriction" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="two-factor">Require two-factor authentication</Label>
                      <Switch id="two-factor" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Default Permissions</CardTitle>
                    <CardDescription>Set default permissions for new users</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="default-role">Default Role</Label>
                      <Select defaultValue="viewer">
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map(role => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Session Management</CardTitle>
                    <CardDescription>Configure user session settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="session-timeout">Session timeout (hours)</Label>
                      <Input id="session-timeout" type="number" defaultValue="24" className="mt-1" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="concurrent-sessions">Allow concurrent sessions</Label>
                      <Switch id="concurrent-sessions" defaultChecked />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Invite User Dialog */}
      <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>
              Send an invitation to a new user to join your team
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="invite-email">Email Address</Label>
              <Input
                id="invite-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="user@example.com"
              />
            </div>

            <div>
              <Label htmlFor="invite-role">Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map(role => (
                    <SelectItem key={role.id} value={role.id}>
                      <div>
                        <div className="font-medium">{role.name}</div>
                        <div className="text-xs text-muted-foreground">{role.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleInviteUser} disabled={!inviteEmail}>
                Send Invitation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit User Permissions Dialog */}
      {selectedUser && (
        <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Permissions - {selectedUser.name}</DialogTitle>
              <DialogDescription>
                Modify user role and custom permissions for {selectedUser.email}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div>
                <Label>Role</Label>
                <Select defaultValue={selectedUser.role}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map(role => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-base font-medium">Custom Permissions</Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Override role permissions with custom settings
                </p>
                
                <ScrollArea className="h-64">
                  <div className="space-y-4">
                    {Object.entries(getPermissionsByCategory()).map(([category, permissions]) => (
                      <div key={category}>
                        <h4 className="font-medium mb-2">{category}</h4>
                        <div className="space-y-2">
                          {permissions.map(permission => (
                            <div key={permission.id} className="flex items-center space-x-2">
                              <Checkbox 
                                id={permission.id}
                                defaultChecked={selectedUser.permissions.includes(permission.id)}
                              />
                              <Label htmlFor={permission.id} className="text-sm">
                                <div>{permission.name}</div>
                                <div className="text-xs text-muted-foreground">{permission.description}</div>
                              </Label>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedUser(null)}>
                  Cancel
                </Button>
                <Button>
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