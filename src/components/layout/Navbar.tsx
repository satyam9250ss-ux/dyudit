import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  User, 
  LogOut, 
  LayoutDashboard,
  Search,
  Menu,
  Trophy,
  Settings,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet";
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { ModeToggle } from '@/components/ModeToggle';
import { useTheme } from '@/context/ThemeContext';

export function Navbar() {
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

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#0A1929]">dyudit gyan</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/courses" className="text-sm font-medium hover:text-primary transition-colors">
            Courses
          </Link>
          <Link to="/categories" className="text-sm font-medium hover:text-primary transition-colors">
            Categories
          </Link>
          {user && (
            <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
              Dashboard
            </Link>
          )}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search courses..."
              className="pl-9 h-9 w-64 rounded-full border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ModeToggle />
          {user ? (
            <Link to="/dashboard" className="transition-transform hover:scale-105 active:scale-95">
              <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 overflow-hidden border-2 border-primary/10 hover:border-primary/30 transition-all">
                <Avatar className="h-full w-full">
                  <AvatarImage src={profile?.photoURL} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {profile?.name?.[0] || user.email?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild className="hidden sm:flex">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild className="bg-[#0A1929] hover:bg-[#0A1929]/90 shadow-md hover:shadow-xl transition-all duration-300 rounded-full px-6">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] flex flex-col p-0">
                <SheetHeader className="p-6 text-left border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <div className="bg-primary p-1 rounded-lg">
                      <BookOpen className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span>dyudit gyan</span>
                  </SheetTitle>
                </SheetHeader>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {user && (
                    <Link to="/dashboard" className="flex items-center gap-4 pb-6 border-b hover:bg-muted/30 transition-colors px-2 rounded-xl">
                      <Avatar className="h-12 w-12 border-2 border-primary/10">
                        <AvatarImage src={profile?.photoURL} />
                        <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                          {profile?.name?.[0] || user.email?.[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-bold text-[#0A1929]">{profile?.name || 'User'}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[150px]">{user.email}</span>
                      </div>
                    </Link>
                  )}

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2">Navigation</h4>
                    <Link to="/courses" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 text-sm font-medium">
                      <BookOpen className="h-4 w-4 text-primary" /> Courses
                    </Link>
                    <Link to="/categories" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 text-sm font-medium">
                      <Search className="h-4 w-4 text-primary" /> Categories
                    </Link>
                  </div>

                  {user && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-2">
                         <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">My Account</h4>
                         <ModeToggle />
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 text-sm font-medium">
                        <LayoutDashboard className="h-4 w-4 text-primary" /> My Dashboard
                      </Link>
                      <Link to="/profile" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 text-sm font-medium">
                        <User className="h-4 w-4 text-primary" /> My Profile
                      </Link>
                      <Link to="/my-courses" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 text-sm font-medium">
                        <Trophy className="h-4 w-4 text-yellow-500" /> Learning Progress
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="flex items-center gap-3 px-3 py-3 rounded-xl bg-primary/5 text-sm font-medium">
                          <ShieldCheck className="h-4 w-4 text-primary" /> Admin Panel
                        </Link>
                      )}
                    </div>
                  )}
                </div>

                <SheetFooter className="p-6 border-t mt-auto">
                  {user ? (
                    <Button 
                      onClick={handleLogout} 
                      variant="destructive" 
                      className="w-full h-12 rounded-xl text-md font-bold"
                    >
                      <LogOut className="mr-2 h-5 w-5" /> Sign Out
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2 w-full">
                      <Button asChild variant="outline" className="w-full h-12 rounded-xl">
                        <Link to="/login">Login</Link>
                      </Button>
                      <Button asChild className="w-full h-12 rounded-xl bg-[#0A1929]">
                        <Link to="/signup">Get Started</Link>
                      </Button>
                    </div>
                  )}
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
