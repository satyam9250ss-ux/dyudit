import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Star, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = ["All", "UPP", "Central Hindu School", "Navodaya", "Railway", "English Speaking Course", "AI Master Class"];

export default function Courses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        let q = collection(db, 'courses');
        const querySnapshot = await getDocs(q).catch(err => handleFirestoreError(err, OperationType.GET, 'courses'));
        if (querySnapshot) {
          const coursesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setCourses(coursesData);
        }
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="container px-4 py-12 md:px-8">
      <div className="flex flex-col gap-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore Courses</h1>
          <p className="text-muted-foreground max-w-2xl">
            Choose from our extensive library of premium courses designed by experts to help you succeed in your career and exams.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card p-4 rounded-2xl shadow-sm border">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search for courses..." 
              className="pl-10 rounded-xl border-none bg-muted/50 focus-visible:ring-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <Button variant="outline" size="sm" className="rounded-full shrink-0">
              <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
            </Button>
            {categories.map(cat => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "ghost"}
                size="sm"
                className="rounded-full shrink-0"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-[400px] rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredCourses.map((course, idx) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link to={`/course/${course.id}`}>
                  <Card className="overflow-hidden group cursor-pointer border-none shadow-sm hover:shadow-xl transition-all bg-card h-full flex flex-col">
                    <div className="relative aspect-video overflow-hidden">
                      <img 
                        src={course.thumbnail || `https://picsum.photos/seed/${course.id}/800/450`} 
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
                    <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">
                          {course.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">By {course.instructor || 'Expert Instructor'}</p>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-1">
                          <div className="flex items-center text-yellow-500">
                            <Star className="h-4 w-4 fill-current" />
                            <span className="ml-1 text-sm font-bold">{course.rating || '4.5'}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">({course.reviewsCount || '100'} reviews)</span>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="flex flex-col">
                            {course.discountPrice && (
                              <span className="text-xs text-muted-foreground line-through">₹{course.price}</span>
                            )}
                            <div className="text-2xl font-bold text-foreground">₹{course.discountPrice || course.price}</div>
                          </div>
                          <Button size="sm" className="rounded-full px-6">View Details</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="bg-muted p-6 rounded-full">
              <Search className="h-12 w-12 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">No courses found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters to find what you're looking for.</p>
            </div>
            <Button onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}>Clear All Filters</Button>
          </div>
        )}
      </div>
    </div>
  );
}
