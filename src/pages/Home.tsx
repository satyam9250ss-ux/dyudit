import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  ShieldCheck, 
  GraduationCap, 
  School, 
  Train, 
  Languages, 
  Cpu,
  ArrowRight,
  Star,
  PlayCircle,
  LogOut,
  User,
  Settings,
  Trophy
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Link, useNavigate } from 'react-router-dom';
import { ProductTour } from '@/components/ProductTour';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const categories = [
  { id: 'upp', name: 'UPP', icon: ShieldCheck, color: 'bg-blue-500', description: 'UP Police Exam Prep' },
  { id: 'chs', name: 'Central Hindu School', icon: School, color: 'bg-indigo-500', description: 'CHS Entrance Coaching' },
  { id: 'navodaya', name: 'Navodaya', icon: GraduationCap, color: 'bg-emerald-500', description: 'JNV Entrance Prep' },
  { id: 'railway', name: 'Railway', icon: Train, color: 'bg-orange-500', description: 'RRB & NTPC Exams' },
  { id: 'english', name: 'English Speaking', icon: Languages, color: 'bg-purple-500', description: 'Master Spoken English' },
  { id: 'ai', name: 'AI Master Class', icon: Cpu, color: 'bg-rose-500', description: 'Learn Future Tech' },
];

const featuredCourses = [
  {
    id: '1',
    title: 'UPP Constable 2024: Full Batch',
    instructor: 'Ravi Sir',
    price: 999,
    rating: 4.8,
    reviews: 1250,
    image: 'https://picsum.photos/seed/police/800/450',
    category: 'UPP'
  },
  {
    id: '2',
    title: 'AI & Machine Learning for Beginners',
    instructor: 'Dr. Satyam',
    price: 1499,
    rating: 4.9,
    reviews: 850,
    image: 'https://picsum.photos/seed/ai/800/450',
    category: 'AI Master Class'
  },
  {
    id: '3',
    title: 'Spoken English: 90 Days Mastery',
    instructor: 'Sarah Ma\'am',
    price: 499,
    rating: 4.7,
    reviews: 2100,
    image: 'https://picsum.photos/seed/english/800/450',
    category: 'English Speaking Course'
  }
];

export default function Home() {
  const [showTour, setShowTour] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Successfully signed out');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <div className="flex flex-col gap-12 pb-20">
      <ProductTour isOpen={showTour} onClose={() => setShowTour(false)} />
      
      {/* Hero Section */}
      <section className="relative h-[500px] w-full overflow-hidden bg-[#0A1929] text-white">
        <div className="absolute inset-0 opacity-20">
          <img 
            src="https://picsum.photos/seed/education/1920/1080" 
            alt="Hero Background" 
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="container relative flex h-full flex-col justify-center px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl space-y-6"
          >
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl text-white">
              Unlock Your Potential with <span className="text-[#FFD700]">dyudit gyan</span>
            </h1>
            <p className="text-lg text-gray-300 md:text-xl">
              Premium courses designed to help you crack competitive exams and master new skills. Join 50,000+ successful students today.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="bg-[#FFD700] text-[#0A1929] hover:bg-[#FFD700]/90 font-bold h-14 px-8 rounded-xl shadow-lg border-none" asChild>
                <Link to="/signup">Get Started <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-14 px-8 rounded-xl backdrop-blur-sm" onClick={() => setShowTour(true)}>
                Watch Demo <PlayCircle className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container px-4 md:px-8">
        <div className="flex items-end justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Top Categories</h2>
            <p className="text-muted-foreground">Explore our wide range of specialized courses</p>
          </div>
          <Button variant="ghost" className="text-primary font-semibold">View All</Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card className="h-full cursor-pointer hover:shadow-lg transition-all border-none bg-card">
                  <CardContent className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <div className={`${cat.color} p-4 rounded-2xl text-white shadow-inner`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <h3 className="font-bold text-sm leading-tight">{cat.name}</h3>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="container px-4 md:px-8">
        <div className="flex items-end justify-between mb-8">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Popular Courses</h2>
            <p className="text-muted-foreground">Handpicked courses to accelerate your learning</p>
          </div>
          <Button variant="ghost" className="text-primary font-semibold">See More</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredCourses.map((course, idx) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="overflow-hidden group cursor-pointer border-none shadow-sm hover:shadow-xl transition-all bg-card">
                <div className="relative aspect-video overflow-hidden">
                  <img 
                    src={course.image} 
                    alt={course.title} 
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-white/90 text-black hover:bg-white border-none shadow-sm">
                      {course.category}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-5 space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">By {course.instructor}</p>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <div className="flex items-center text-yellow-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="ml-1 text-sm font-bold">{course.rating}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">({course.reviews} reviews)</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-2xl font-bold text-foreground">₹{course.price}</div>
                    <Button size="sm" className="rounded-full px-6">Enroll Now</Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-[#0A1929] text-white py-20">
        <div className="container px-4 md:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl font-bold tracking-tight">Why Students Love <span className="text-[#FFD700]">dyudit gyan</span></h2>
              <div className="space-y-4">
                {[
                  { title: 'Expert Instructors', desc: 'Learn from top educators with years of experience.' },
                  { title: 'Interactive Content', desc: 'High-quality videos, PDFs, and practice quizzes.' },
                  { title: 'Affordable Pricing', desc: 'Premium education at prices that fit your budget.' },
                  { title: 'Career Support', desc: 'Guidance to help you achieve your professional goals.' }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="mt-1 bg-[#FFD700] rounded-full p-1 h-fit">
                      <ShieldCheck className="h-4 w-4 text-[#0A1929]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{item.title}</h4>
                      <p className="text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl rotate-3">
                <img 
                  src="https://picsum.photos/seed/student/800/800" 
                  alt="Student Learning" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-[#FFD700] text-[#0A1929] p-6 rounded-2xl shadow-xl -rotate-3">
                <p className="text-3xl font-black">50K+</p>
                <p className="text-sm font-bold uppercase tracking-wider">Active Students</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* CTA Section */}
      <section className="container px-4 md:px-8">
        <div className="bg-[#FFD700] rounded-[2rem] p-8 md:p-16 text-center space-y-8 shadow-2xl overflow-hidden relative grayscale-[0.1]">
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 h-64 w-64 bg-white/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 h-64 w-64 bg-[#0A1929]/10 rounded-full blur-3xl" />
          
          <div className="max-w-3xl mx-auto space-y-4 relative z-10">
            <h2 className="text-3xl md:text-5xl font-black text-[#0A1929] leading-tight">
              Ready to embark on your learning journey?
            </h2>
            <p className="text-[#0A1929]/80 text-lg md:text-xl font-medium">
              Join thousands of students who are already learning and growing with dyudit gyan. Get instant access to premium courses today.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Button size="lg" className="bg-[#0A1929] text-white hover:bg-[#0A1929]/90 h-14 px-10 text-lg font-bold rounded-2xl shadow-lg border-none" asChild>
              <Link to="/signup">Get Started Now</Link>
            </Button>
            <Button variant="outline" size="lg" className="bg-white/50 backdrop-blur-sm border-[#0A1929]/20 text-[#0A1929] hover:bg-white/80 h-14 px-10 text-lg font-bold rounded-2xl" asChild>
              <Link to="/courses">View All Courses</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
