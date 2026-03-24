import { useState, useEffect } from 'react';
import { Save, LogOut, Moon, Sun, Monitor, Shield, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  
  // Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences'>('profile');

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const savedTheme = localStorage.getItem('sandy-theme') as 'light' | 'dark' | 'system';
    if (savedTheme) setTheme(savedTheme);
  }, []);

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    localStorage.setItem('sandy-theme', newTheme);
    
    // Simple theme apply logic (tailwinds default mechanism)
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (newTheme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      return;
    }
    
    root.classList.add(newTheme);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password must match');
      return;
    }

    setIsUpdating(true);
    
    // Mock API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    toast.success('Password updated successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsUpdating(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage account security and display preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Navigation / Tabs Sidebar */}
        <div className="md:col-span-1 space-y-1">
          <Button 
            variant={activeTab === 'profile' ? 'secondary' : 'ghost'} 
            className={`w-full justify-start h-9 text-xs font-medium ${activeTab === 'profile' ? 'bg-muted' : 'text-muted-foreground hover:bg-muted/50'}`}
            onClick={() => setActiveTab('profile')}
          >
            <UserIcon className="h-4 w-4 mr-3" /> Profile
          </Button>
          <Button 
            variant={activeTab === 'security' ? 'secondary' : 'ghost'} 
            className={`w-full justify-start h-9 text-xs font-medium ${activeTab === 'security' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield className="h-4 w-4 mr-3" /> Security
          </Button>
          <Button 
            variant={activeTab === 'preferences' ? 'secondary' : 'ghost'} 
            className={`w-full justify-start h-9 text-xs font-medium ${activeTab === 'preferences' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/50'}`}
            onClick={() => setActiveTab('preferences')}
          >
            <Monitor className="h-4 w-4 mr-3" /> Preferences
          </Button>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6">
          
          {/* A. Profile (Read-only) */}
          {activeTab === 'profile' && (
            <Card className="rounded-xl shadow-sm border-border">
              <CardHeader className="py-4 border-b bg-muted/10">
                <CardTitle className="text-sm flex items-center gap-2"><UserIcon className="h-4 w-4 text-primary" /> User Profile</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase text-muted-foreground">Name</Label>
                    <Input readOnly disabled value={user?.name || ''} className="h-8 text-xs bg-muted/50" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase text-muted-foreground">Email Address</Label>
                    <Input readOnly disabled value={user?.email || ''} className="h-8 text-xs bg-muted/50" />
                  </div>
                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <Label className="text-[10px] uppercase text-muted-foreground">Assigned Role</Label>
                    <Input readOnly disabled value={user?.role?.toUpperCase() || ''} className="h-8 text-xs bg-muted/50 font-medium" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* B. Security (Change Password) */}
          {activeTab === 'security' && (
            <Card className="rounded-xl shadow-sm border-border">
              <CardHeader className="py-4 border-b bg-muted/10">
                <CardTitle className="text-sm flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Security</CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-sm">
                  <div className="space-y-1">
                    <Label className="text-xs">Current Password</Label>
                    <Input 
                      type="password" 
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="h-8 text-xs" 
                      placeholder="Enter current password"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">New Password</Label>
                    <Input 
                      type="password" 
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-8 text-xs" 
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Confirm New Password</Label>
                    <Input 
                      type="password" 
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-8 text-xs" 
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                  <Button type="submit" disabled={isUpdating} size="sm" className="h-8 text-xs mt-2 w-full sm:w-auto px-6">
                    {isUpdating ? 'Updating...' : 'Change Password'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* C. Preferences (Theme) */}
          {activeTab === 'preferences' && (
            <Card className="rounded-xl shadow-sm border-border">
              <CardHeader className="py-4 border-b bg-muted/10">
                <CardTitle className="text-sm flex items-center gap-2"><Monitor className="h-4 w-4 text-primary" /> Display Preferences</CardTitle>
              </CardHeader>
              <CardContent className="p-5 flex flex-col sm:flex-row gap-3">
                <Button 
                  variant={theme === 'light' ? 'default' : 'outline'} 
                  size="sm" 
                  className="h-9 flex-1 justify-start gap-2"
                  onClick={() => handleThemeChange('light')}
                >
                  <Sun className="h-4 w-4" /> Light
                </Button>
                <Button 
                  variant={theme === 'dark' ? 'default' : 'outline'} 
                  size="sm" 
                  className="h-9 flex-1 justify-start gap-2"
                  onClick={() => handleThemeChange('dark')}
                >
                  <Moon className="h-4 w-4" /> Dark
                </Button>
                <Button 
                  variant={theme === 'system' ? 'default' : 'outline'} 
                  size="sm" 
                  className="h-9 flex-1 justify-start gap-2"
                  onClick={() => handleThemeChange('system')}
                >
                  <Monitor className="h-4 w-4" /> System
                </Button>
              </CardContent>
            </Card>
          )}

          {/* D. Session */}
          <Card className="rounded-xl shadow-sm border-destructive/20 bg-destructive/5 mt-8">
            <CardHeader className="py-3 px-5 border-b border-destructive/10">
              <CardTitle className="text-sm text-destructive flex items-center gap-2">Active Session</CardTitle>
            </CardHeader>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold">Sign out of your account</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">End your current session securely across this browser.</p>
              </div>
              <Button onClick={logout} variant="destructive" size="sm" className="h-8 text-xs gap-1.5 shadow-none">
                <LogOut className="h-3 w-3" /> Logout
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
