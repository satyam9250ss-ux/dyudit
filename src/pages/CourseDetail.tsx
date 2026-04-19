import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Star, 
  Clock, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  PlayCircle,
  ChevronRight,
  Lock
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from 'sonner';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'courses', id);
        const docSnap = await getDoc(docRef).catch(err => handleFirestoreError(err, OperationType.GET, `courses/${id}`));
        if (docSnap && docSnap.exists()) {
          setCourse({ id: docSnap.id, ...docSnap.data() });
        } else {
          toast.error("Course not found");
          navigate('/courses');
        }
      } catch (error) {
        console.error("Error fetching course:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id, navigate]);

  const isPurchased = profile?.purchasedCourses?.includes(id);

  const handleEnroll = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    // Navigate to checkout or direct purchase
    navigate(`/checkout/${id}`);
  };

  if (loading) return <div className="container py-20 text-center">Loading course details...</div>;
  if (!course) return null;

  return (
    <div className="pb-20">
      {/* Course Header */}
      <section className="bg-[#0A1929] text-white py-16">
        <div className="container px-4 md:px-8">
          <div className="grid lg:grid-cols-3 gap-12 items-start">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary text-white border-none">{course.category}</Badge>
                <Badge variant="outline" className="text-white border-white/20">Bestseller</Badge>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight">{course.title}</h1>
              <p className="text-lg text-gray-300 max-w-3xl">
                {course.description || "Master the skills needed to excel in your field with our comprehensive course designed by industry experts."}
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-bold">{course.rating || '4.8'}</span>
                  <span className="text-gray-400">({course.reviewsCount || '1.2k'} ratings)</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-400">Created by</span>
                  <span className="font-semibold text-primary">{course.instructor || 'Expert Instructor'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>Last updated 04/2024</span>
                </div>
              </div>
            </div>

            <Card className="lg:sticky lg:top-24 border-none shadow-2xl overflow-hidden bg-card text-foreground">
              <div className="aspect-video relative group">
                <img 
                  src={course.thumbnail || `https://picsum.photos/seed/${course.id}/800/450`} 
                  alt={course.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <PlayCircle className="h-16 w-16 text-white" />
                </div>
              </div>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">₹{course.discountPrice || course.price}</span>
                  {course.discountPrice && (
                    <span className="text-lg text-muted-foreground line-through">₹{course.price}</span>
                  )}
                  {course.discountPrice && (
                    <span className="text-emerald-600 font-bold text-sm">
                      {Math.round((1 - course.discountPrice / course.price) * 100)}% OFF
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {isPurchased ? (
                    <Button className="w-full h-12 text-lg font-bold" onClick={() => navigate(`/learn/${id}`)}>
                      Go to Course
                    </Button>
                  ) : (
                    <>
                      <Button className="w-full h-12 text-lg font-bold bg-[#0A1929]" onClick={handleEnroll}>
                        Buy Now
                      </Button>
                      <Button variant="outline" className="w-full h-12 font-bold">
                        Add to Wishlist
                      </Button>
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <p className="font-bold text-sm uppercase tracking-wider text-muted-foreground">This course includes:</p>
                  <ul className="space-y-3 text-sm">
                    <li className="flex items-center gap-3">
                      <PlayCircle className="h-4 w-4 text-primary" />
                      <span>24 hours on-demand video</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span>15 downloadable resources</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span>Full lifetime access</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Award className="h-4 w-4 text-primary" />
                      <span>Certificate of completion</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Course Content */}
      <section className="container px-4 md:px-8 py-16">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold">What you'll learn</h2>
              <div className="grid sm:grid-cols-2 gap-4 border rounded-2xl p-6 bg-card">
                {[
                  "Comprehensive understanding of core concepts",
                  "Practical hands-on projects and assignments",
                  "Industry-standard best practices",
                  "Preparation for competitive examinations",
                  "Advanced techniques and shortcuts",
                  "Real-world case studies and examples"
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Course Content</h2>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                <span>12 sections • 84 lectures • 24h 15m total length</span>
                <Button variant="link" className="text-primary font-bold">Expand all sections</Button>
              </div>
              <Accordion type="single" className="w-full space-y-3">
                {[
                  { title: "Introduction & Fundamentals", count: "5 lectures • 45m" },
                  { title: "Core Concepts Deep Dive", count: "12 lectures • 3h 20m" },
                  { title: "Advanced Techniques", count: "15 lectures • 4h 10m" },
                  { title: "Practice & Mock Tests", count: "20 lectures • 6h 30m" }
                ].map((section, i) => (
                  <AccordionItem key={i} value={`item-${i}`} className="border rounded-xl px-4 bg-card">
                    <AccordionTrigger className="hover:no-underline py-4">
                      <div className="flex flex-col items-start text-left">
                        <span className="font-bold text-lg">{section.title}</span>
                        <span className="text-xs text-muted-foreground">{section.count}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4 space-y-3">
                      {[1, 2, 3].map(j => (
                        <div key={j} className="flex items-center justify-between py-2 group cursor-pointer">
                          <div className="flex items-center gap-3">
                            <PlayCircle className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                            <span className="text-sm group-hover:text-primary transition-colors">Lecture {j}: Getting Started</span>
                          </div>
                          {!isPurchased && j > 1 ? (
                            <Lock className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <span className="text-xs text-muted-foreground">12:45</span>
                          )}
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
