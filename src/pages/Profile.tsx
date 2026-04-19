import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { updateProfile } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { User as UserIcon, Mail, Phone, Shield, LogOut, Camera, Trophy, BookOpen, Clock } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { motion } from 'motion/react';

const avatarPresets = [
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Milo',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Ginger',
  'https://api.dicebear.com/7.x/avataaars/svg?seed=Casper',
];

export default function Profile() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.name || '');
  const [nickname, setNickname] = useState(profile?.nickname || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [loading, setLoading] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      await updateProfile(user, { displayName: name, photoURL: photoURL });
      await updateDoc(doc(db, 'users', user.uid), {
        name,
        nickname,
        phone,
        photoURL,
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const selectAvatar = (url: string) => {
    setPhotoURL(url);
    setShowAvatarPicker(false);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Successfully signed out');
      navigate('/');
    } catch (error) {
      toast.error('Sign out failed');
    }
  };

  // Mock progress data based on profile
  const progressData = [
    { title: 'UPP Constable Prep', progress: 65, status: 'In Progress', lastAccessed: '2 hours ago' },
    { title: 'AI Master Class', progress: 30, status: 'In Progress', lastAccessed: '1 day ago' },
  ];

  return (
    <div className="container px-4 py-12 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0A1929]">Profile & Progress</h1>
            <p className="text-muted-foreground">Manage your identity and track your learning journey.</p>
          </div>
          <Button variant="outline" className="text-destructive w-fit" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Log Out
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar: Profile Summary & Progress */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-none shadow-sm overflow-hidden bg-card">
              <div className="h-24 bg-primary/10 relative">
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                  <div className="relative group">
                    <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                      <AvatarImage src={photoURL || profile?.photoURL} />
                      <AvatarFallback className="text-2xl bg-primary text-primary-foreground font-bold">
                        {name?.[0] || user?.email?.[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <button 
                      onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                      className="absolute bottom-0 right-0 bg-[#0A1929] text-white p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
              <CardContent className="pt-14 pb-6 text-center space-y-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-xl">{name || 'User'}</h3>
                  {nickname && <p className="text-sm font-medium text-primary">@{nickname}</p>}
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>

                {showAvatarPicker && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="grid grid-cols-5 gap-2 pt-2"
                  >
                    {avatarPresets.map((url, i) => (
                      <button 
                        key={i} 
                        onClick={() => selectAvatar(url)}
                        className="rounded-full overflow-hidden border-2 border-transparent hover:border-primary transition-all"
                      >
                        <img src={url} alt={`Avatar ${i}`} className="w-full h-full" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Learning Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile?.purchasedCourses?.length > 0 ? (
                  progressData.map((item, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="truncate max-w-[150px]">{item.title}</span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary"
                          initial={{ width: 0 }}
                          animate={{ width: `${item.progress}%` }}
                          transition={{ duration: 1, delay: idx * 0.2 }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {item.lastAccessed}
                        </span>
                        <span className="text-primary font-bold">{item.status}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 space-y-3">
                    <div className="bg-muted p-4 rounded-full w-fit mx-auto">
                      <BookOpen className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">No active courses yet. Start learning today!</p>
                    <Button variant="link" className="text-primary p-0">Browse Courses</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main: Form & Settings */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm bg-card">
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>Customize your profile and identity.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdate} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1-2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="name" 
                          className="pl-10" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your full name"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nickname">Nickname / Username</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                        <Input 
                          id="nickname" 
                          className="pl-8" 
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder="johndoe"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="email" 
                          className="pl-10 bg-muted/50" 
                          value={user?.email || ''} 
                          disabled 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="phone" 
                          className="pl-10" 
                          placeholder="+91 00000 00000"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label htmlFor="avatarUrl">Custom Avatar URL (Direct DP Link)</Label>
                      <div className="relative">
                        <Camera className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="avatarUrl" 
                          className="pl-10" 
                          placeholder="https://example.com/image.jpg"
                          value={photoURL}
                          onChange={(e) => setPhotoURL(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={loading} className="bg-[#0A1929] px-8 py-6 rounded-xl font-bold">
                      {loading ? 'Saving Changes...' : 'Save Profile'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-card">
              <CardHeader>
                <CardTitle>Advanced Settings</CardTitle>
                <CardDescription>Security and communication preferences.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-bold">Privacy & Data</h4>
                      <p className="text-xs text-muted-foreground">Manage your data sharing and privacy levels.</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">Manage</Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-emerald-500/10 p-2 rounded-lg">
                      <Shield className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-bold">Account Security</h4>
                      <p className="text-xs text-muted-foreground">Change password and enable MFA.</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">Config</Button>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/30 p-4 justify-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">dyudit gyan v1.0.4 • secure account</p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
