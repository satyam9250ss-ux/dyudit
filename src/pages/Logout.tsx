import { useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await signOut(auth);
        toast.success('Successfully signed out');
      } catch (error) {
        toast.error('Sign out failed');
      } finally {
        navigate('/');
      }
    };

    performLogout();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <h2 className="text-xl font-bold">Signing you out...</h2>
        <p className="text-muted-foreground text-sm">Please wait while we clear your session.</p>
      </div>
    </div>
  );
}
