import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ShoppingBag, 
  Settings,
  Plus,
  TrendingUp,
  DollarSign,
  UserCheck,
  Video,
  FileText,
  Trash2,
  Save,
  ArrowLeft,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { collection, getDocs, query, orderBy, limit, doc, setDoc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';

const ManageCourses = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const snap = await getDocs(collection(db, 'courses'));
        setCourses(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this course?')) {
      try {
        await deleteDoc(doc(db, 'courses', id));
        setCourses(courses.filter(c => c.id !== id));
        toast.success('Course deleted');
      } catch (error) {
        toast.error('Delete failed');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Manage Courses</h2>
        <Button asChild className="bg-[#0A1929]">
          <Link to="/admin/courses/new"><Plus className="mr-2 h-4 w-4" /> New Course</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {courses.map(course => (
          <Card key={course.id} className="border-none shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-20 rounded bg-muted overflow-hidden">
                  <img src={course.thumbnail || `https://picsum.photos/seed/${course.id}/200/100`} alt="" className="object-cover w-full h-full" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h4 className="font-bold">{course.title}</h4>
                  <p className="text-xs text-muted-foreground">{course.category} • ₹{course.price}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to={`/admin/courses/edit/${course.id}`}>Edit</Link>
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(course.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const CourseForm = ({ isEdit = false }: { isEdit?: boolean }) => {
  const navigate = useNavigate();
  const { id } = useLocation().pathname.split('/').slice(-1)[0] === 'new' ? { id: null } : { id: useLocation().pathname.split('/').slice(-1)[0] };
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState({
    title: '',
    description: '',
    category: '',
    price: 0,
    discountPrice: 0,
    instructor: '',
    thumbnail: '',
    lessons: [] as any[]
  });

  useEffect(() => {
    if (isEdit && id) {
      const fetchCourse = async () => {
        const snap = await getDocs(query(collection(db, 'courses')));
        const found = snap.docs.find(d => d.id === id);
        if (found) setCourse(found.data() as any);
      };
      fetchCourse();
    }
  }, [isEdit, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const courseId = id || course.title.toLowerCase().replace(/\s+/g, '-');
      await setDoc(doc(db, 'courses', courseId), {
        ...course,
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast.success(isEdit ? 'Course updated' : 'Course created');
      navigate('/admin/courses');
    } catch (error) {
      toast.error('Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const addLesson = () => {
    setCourse({
      ...course,
      lessons: [...course.lessons, { id: Date.now().toString(), title: '', videoUrl: '', duration: '' }]
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Button variant="ghost" onClick={() => navigate(-1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
      <form onSubmit={handleSubmit} className="space-y-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Course' : 'Create New Course'}</CardTitle>
            <CardDescription>Fill in the basic info and set the price.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2 lg:col-span-2">
                <Label>Title</Label>
                <Input value={course.title} onChange={e => setCourse({...course, title: e.target.value})} required />
              </div>
              <div className="space-y-2 lg:col-span-2">
                <Label>Description</Label>
                <Textarea value={course.description} onChange={e => setCourse({...course, description: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={course.category} onChange={e => setCourse({...course, category: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Instructor</Label>
                <Input value={course.instructor} onChange={e => setCourse({...course, instructor: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Original Price (₹)</Label>
                <Input type="number" value={course.price} onChange={e => setCourse({...course, price: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <Label>Discounted Price (₹)</Label>
                <Input type="number" value={course.discountPrice} onChange={e => setCourse({...course, discountPrice: parseInt(e.target.value)})} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Course Lessons</CardTitle>
              <CardDescription>Add videos and materials to your course.</CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={addLesson}><Plus className="mr-2 h-4 w-4" /> Add Lesson</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {course.lessons.map((lesson, i) => (
              <div key={lesson.id} className="p-4 border rounded-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold">Lesson {i + 1}</h4>
                  <Button variant="ghost" size="sm" className="text-destructive" onClick={() => {
                    const lessons = [...course.lessons];
                    lessons.splice(i, 1);
                    setCourse({...course, lessons});
                  }}><Trash2 className="h-4 w-4" /></Button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={lesson.title} onChange={e => {
                      const lessons = [...course.lessons];
                      lessons[i].title = e.target.value;
                      setCourse({...course, lessons});
                    }} />
                  </div>
                  <div className="space-y-2">
                    <Label>Video URL / Path</Label>
                    <div className="flex gap-2">
                      <Input value={lesson.videoUrl} onChange={e => {
                        const lessons = [...course.lessons];
                        lessons[i].videoUrl = e.target.value;
                        setCourse({...course, lessons});
                      }} placeholder="YouTube URL or Storage Path" />
                      <Button variant="outline" size="icon" type="button"><Video className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {course.lessons.length === 0 && <p className="text-center text-muted-foreground py-4">No lessons added yet.</p>}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
           <Button type="submit" disabled={loading} className="bg-[#0A1929] px-12 h-12 rounded-xl text-lg">
             <Save className="mr-2 h-5 w-5" /> {loading ? 'Saving...' : 'Publish Course'}
           </Button>
        </div>
      </form>
    </div>
  );
};

const AdminOverview = () => {
  // ... existing AdminOverview (stats logic)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalRevenue: 0,
    recentOrders: []
  });
  const [seeding, setSeeding] = useState(false);

  const seedData = async () => {
    setSeeding(true);
    try {
      const sampleCourses = [
        {
          id: 'upp-1',
          title: 'UPP Constable 2024: Complete Selection Batch',
          description: 'Comprehensive preparation for UP Police Constable exam with live classes and mock tests.',
          category: 'UPP',
          price: 1999,
          discountPrice: 999,
          instructor: 'Ravi Kumar',
          rating: 4.8,
          reviewsCount: 1250,
          createdAt: serverTimestamp()
        },
        {
          id: 'ai-1',
          title: 'AI Master Class: From Zero to Hero',
          description: 'Learn Generative AI, Prompt Engineering, and LLMs from scratch.',
          category: 'AI Master Class',
          price: 2999,
          discountPrice: 1499,
          instructor: 'Dr. Satyam',
          rating: 4.9,
          reviewsCount: 850,
          createdAt: serverTimestamp()
        },
        {
          id: 'english-1',
          title: 'English Speaking Mastery',
          description: 'Master spoken English in 90 days with our proven methodology.',
          category: 'English Speaking Course',
          price: 999,
          discountPrice: 499,
          instructor: 'Sarah Wilson',
          rating: 4.7,
          reviewsCount: 2100,
          createdAt: serverTimestamp()
        },
        {
          id: 'railway-1',
          title: 'Railway RRB NTPC Special Batch',
          description: 'Targeted preparation for Railway exams with focus on GS and Math.',
          category: 'Railway',
          price: 1499,
          discountPrice: 799,
          instructor: 'Amit Singh',
          rating: 4.6,
          reviewsCount: 1500,
          createdAt: serverTimestamp()
        }
      ];

      for (const course of sampleCourses) {
        try {
          await setDoc(doc(db, 'courses', course.id), course);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `courses/${course.id}`);
        }
      }
      toast.success('Sample courses seeded successfully!');
      window.location.reload();
    } catch (error: any) {
      toast.error('Seeding failed: ' + error.message);
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users')).catch(err => handleFirestoreError(err, OperationType.GET, 'users'));
        const coursesSnap = await getDocs(collection(db, 'courses')).catch(err => handleFirestoreError(err, OperationType.GET, 'courses'));
        const ordersSnap = await getDocs(collection(db, 'orders')).catch(err => handleFirestoreError(err, OperationType.GET, 'orders'));
        
        let revenue = 0;
        if (ordersSnap) {
          ordersSnap.forEach(doc => {
            if (doc.data().status === 'completed') {
              revenue += doc.data().amount || 0;
            }
          });
        }

        setStats({
          totalUsers: (usersSnap && 'size' in usersSnap) ? usersSnap.size : 0,
          totalCourses: (coursesSnap && 'size' in coursesSnap) ? coursesSnap.size : 0,
          totalRevenue: revenue,
          recentOrders: (ordersSnap && 'docs' in ordersSnap) ? ordersSnap.docs.slice(0, 5).map(doc => ({ id: doc.id, ...doc.data() })) as any : []
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <h3 className="text-2xl font-bold">₹{stats.totalRevenue}</h3>
              </div>
              <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <h3 className="text-2xl font-bold">{stats.totalUsers}</h3>
              </div>
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Courses</p>
                <h3 className="text-2xl font-bold">{stats.totalCourses}</h3>
              </div>
              <div className="bg-purple-100 p-2 rounded-lg text-purple-600">
                <BookOpen className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Orders</p>
                <h3 className="text-2xl font-bold">{stats.recentOrders.length}</h3>
              </div>
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                <ShoppingBag className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentOrders.length > 0 ? stats.recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="bg-muted p-2 rounded-lg">
                      <ShoppingBag className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{order.id}</p>
                      <p className="text-xs text-muted-foreground">User: {order.userId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">₹{order.amount}</p>
                    <p className="text-[10px] uppercase font-bold text-emerald-600">{order.status}</p>
                  </div>
                </div>
              )) : (
                <p className="text-center text-muted-foreground py-8">No recent orders</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline" asChild>
              <Link to="/admin/courses/new">
                <Plus className="mr-2 h-4 w-4" /> Add New Course
              </Link>
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <UserCheck className="mr-2 h-4 w-4" /> Verify Instructors
            </Button>
            <Button className="w-full justify-start" variant="outline" onClick={seedData} disabled={seeding}>
              <TrendingUp className="mr-2 h-4 w-4" /> {seeding ? 'Seeding...' : 'Seed Sample Data'}
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Settings className="mr-2 h-4 w-4" /> Platform Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const location = useLocation();

  const navItems = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Courses', path: '/admin/courses', icon: BookOpen },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="container px-4 py-12 md:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start ${isActive ? 'bg-[#0A1929]' : ''}`}
                asChild
              >
                <Link to={item.path}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.name}
                </Link>
              </Button>
            );
          })}
          <div className="pt-4 mt-4 border-t border-muted">
            <Button
              variant="ghost"
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/5"
              asChild
            >
              <Link to="/logout">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Link>
            </Button>
          </div>
        </aside>

        <main className="flex-1">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="courses" element={<ManageCourses />} />
            <Route path="courses/new" element={<CourseForm />} />
            <Route path="courses/edit/:id" element={<CourseForm isEdit />} />
            <Route path="users" element={<div>Manage Users Content</div>} />
            <Route path="orders" element={<div>Manage Orders Content</div>} />
            <Route path="settings" element={<div>Admin Settings</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
