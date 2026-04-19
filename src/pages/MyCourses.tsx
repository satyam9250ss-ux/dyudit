import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PlayCircle, BookOpen, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyCourses() {
  const { user, profile } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCourses = async () => {
      if (!profile?.purchasedCourses?.length) {
        setLoading(false);
        return;
      }

      try {
        const coursesData = [];
        for (const courseId of profile.purchasedCourses) {
          const docRef = doc(db, 'courses', courseId);
          const docSnap = await getDoc(docRef).catch(err => handleFirestoreError(err, OperationType.GET, `courses/${courseId}`));
          if (docSnap && docSnap.exists()) {
            coursesData.push({ id: docSnap.id, ...docSnap.data() });
          }
        }
        setCourses(coursesData);
      } catch (error) {
        console.error("Error fetching my courses:", error);
      } finally {
        setLoading(false);
      }
    };

    if (profile) {
      fetchMyCourses();
    }
  }, [profile]);

  if (loading) return <div className="container py-20 text-center">Loading your library...</div>;

  return (
    <div className="container px-4 py-12 md:px-8">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-[#0A1929]">My Library</h1>
            <p className="text-muted-foreground">Continue where you left off</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/courses">Browse More Courses</Link>
          </Button>
        </div>

        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course, idx) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden group cursor-pointer border-none shadow-sm hover:shadow-xl transition-all bg-white h-full flex flex-col">
                  <div className="relative aspect-video overflow-hidden">
                    <img 
                      src={course.thumbnail || `https://picsum.photos/seed/${course.id}/800/450`} 
                      alt={course.title} 
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <PlayCircle className="h-12 w-12 text-white" />
                    </div>
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-2">
                      <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {course.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">By {course.instructor || 'Expert Instructor'}</p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-medium">
                          <span>Progress</span>
                          <span>35%</span>
                        </div>
                        <Progress value={35} className="h-1.5" />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>12h left</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            <span>12/45</span>
                          </div>
                        </div>
                        <Button size="sm" className="rounded-full px-6" asChild>
                          <Link to={`/learn/${course.id}`}>Continue</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-white rounded-3xl border border-dashed border-muted-foreground/20">
            <div className="bg-muted p-6 rounded-full">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
            </div>
            <div className="space-y-2 max-w-md">
              <h3 className="text-xl font-bold">Your library is empty</h3>
              <p className="text-muted-foreground">You haven't purchased any courses yet. Start your learning journey today by exploring our catalog.</p>
            </div>
            <Button asChild size="lg" className="bg-[#0A1929]">
              <Link to="/courses">Explore Courses</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
