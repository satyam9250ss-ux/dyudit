import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trophy, 
  BookOpen, 
  Clock, 
  User, 
  Settings, 
  LogOut, 
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Award,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

export default function Dashboard() {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  // Mock data for the dashboard view
  const learningStats = [
    { label: 'Courses Joined', value: profile?.purchasedCourses?.length || 0, icon: BookOpen, color: 'text-blue-500' },
    { label: 'Completed Lessons', value: '12', icon: ShieldCheck, color: 'text-emerald-500' },
    { label: 'Study Hours', value: '45h', icon: Clock, color: 'text-orange-500' },
    { label: 'Certificates', value: '2', icon: Award, color: 'text-purple-500' },
  ];

  const recentCourses = [
    { title: 'UPP Constable 2024: Full Batch', progress: 65, lastAccessed: '2 hours ago', image: 'https://picsum.photos/seed/police/400/225' },
    { title: 'AI & Machine Learning for Beginners', progress: 30, lastAccessed: '1 day ago', image: 'https://picsum.photos/seed/ai/400/225' },
  ];

  return (
    <div className="container px-4 py-8 md:px-8 space-y-8 min-h-screen">
      {/* Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-primary to-[#1a365d] p-8 md:p-12 text-white shadow-2xl"
      >
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 h-64 w-64 bg-white/10 rounded-full blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <Avatar className="h-24 w-24 border-4 border-white/20 shadow-2xl ring-4 ring-white/10">
            <AvatarImage src={profile?.photoURL} />
            <AvatarFallback className="bg-white/10 text-white font-bold text-3xl">
              {profile?.name?.[0] || user?.email?.[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h1 className="text-3xl md:text-4xl font-black tracking-tight">
                Welcome back, {profile?.name || 'Scholar'}!
              </h1>
              {isAdmin && <Badge className="bg-yellow-400 text-primary font-bold">Admin</Badge>}
            </div>
            <p className="text-white/70 text-lg font-medium">
              We're excited to see your progress today. Ready to resume your learning?
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
               <Button variant="outline" className="bg-white/10 border-white/20 hover:bg-white/20 text-white rounded-full px-6" asChild>
                 <Link to="/profile"><Settings className="mr-2 h-4 w-4" /> Edit Profile</Link>
               </Button>
               <Button variant="secondary" className="bg-[#FFD700] text-primary hover:bg-[#FFD700]/90 rounded-full px-6 font-bold" asChild>
                 <Link to="/my-courses">Resume Course</Link>
               </Button>
               <Button 
                 variant="ghost" 
                 className="text-white hover:bg-white/10 rounded-full px-6 flex items-center gap-2"
                 onClick={handleLogout}
               >
                 <LogOut className="h-4 w-4" /> Sign Out
               </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {learningStats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="border-none shadow-sm h-full hover:shadow-md transition-all">
              <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                <div className={`p-3 rounded-2xl bg-muted/50 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-2xl font-black text-foreground">{stat.value}</div>
                <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{stat.label}</div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" /> Recent Activity
            </h2>
            <Button variant="link" className="text-primary font-bold" asChild>
              <Link to="/my-courses">View All</Link>
            </Button>
          </div>

          <div className="grid gap-6">
            {recentCourses.map((course, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
              >
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all group">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-48 h-32 relative overflow-hidden">
                      <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/20" />
                    </div>
                    <CardContent className="flex-1 p-5 flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <h3 className="font-bold text-lg leading-tight">{course.title}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" /> {course.lastAccessed}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-primary border-primary/20">{course.progress}% done</Badge>
                      </div>
                      
                      <div className="space-y-2 pt-4">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${course.progress}%` }} />
                        </div>
                        <div className="flex justify-end">
                           <Button size="sm" variant="ghost" className="text-xs font-bold text-primary gap-2 p-0 h-fit hover:bg-transparent">
                             Continue Learning <ArrowRight className="h-3 w-3" />
                           </Button>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Links / Sidebar */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Quick Links</h2>
          <Card className="border-none shadow-sm">
            <CardContent className="p-2">
              {[
                { name: 'My Profile', path: '/profile', icon: User, color: 'text-blue-500' },
                { name: 'Learning Progress', path: '/my-courses', icon: Trophy, color: 'text-yellow-500' },
                { name: 'Account Settings', path: '/profile', icon: Settings, color: 'text-primary' },
                { name: 'Certificates', path: '#', icon: Award, color: 'text-purple-500' },
              ].map((link, idx) => (
                <Link 
                  key={idx} 
                  to={link.path}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-muted transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-muted shadow-sm group-hover:scale-110 transition-transform ${link.color}`}>
                      <link.icon className="h-5 w-5" />
                    </div>
                    <span className="font-bold text-sm">{link.name}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </CardContent>
          </Card>

          {isAdmin && (
            <Card className="bg-primary/5 border-primary/10 border shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Staff Control</CardTitle>
                <CardDescription>Management tools for instructors.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-primary text-white font-bold" asChild>
                  <Link to="/admin">Go to Admin Panel</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
