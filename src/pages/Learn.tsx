import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  PlayCircle, 
  FileText, 
  CheckCircle2, 
  ChevronLeft, 
  Menu,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from 'sonner';

export default function Learn() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeContent, setActiveContent] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'courses', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.id ? { id: docSnap.id, ...docSnap.data() } : null;
          setCourse(data);
          // Set first lecture as active by default
          if (data) setActiveContent({ title: "Introduction to the Course", type: "video", url: "https://www.youtube.com/embed/dQw4w9WgXcQ" });
        } else {
          toast.error("Course not found");
          navigate('/my-courses');
        }
      } catch (error) {
        console.error("Error fetching course:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id, navigate]);

  // Check if user has access
  useEffect(() => {
    if (!loading && profile && !profile.purchasedCourses?.includes(id) && profile.role !== 'admin') {
      toast.error("You don't have access to this course");
      navigate(`/course/${id}`);
    }
  }, [loading, profile, id, navigate]);

  if (loading) return <div className="h-screen flex items-center justify-center">Loading course content...</div>;
  if (!course) return null;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-80' : 'w-0'} border-r bg-muted/10 transition-all duration-300 overflow-hidden flex flex-col`}>
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-bold truncate">{course.title}</h2>
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4">
            <Accordion multiple defaultValue={["item-0"]} className="w-full space-y-2">
              {[
                { title: "Section 1: Getting Started", items: 5 },
                { title: "Section 2: Core Concepts", items: 8 },
                { title: "Section 3: Advanced Topics", items: 12 }
              ].map((section, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="border-none">
                  <AccordionTrigger className="hover:no-underline py-2 text-sm font-bold">
                    {section.title}
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 space-y-1">
                    {Array.from({ length: section.items }).map((_, j) => (
                      <div 
                        key={j} 
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer text-xs transition-colors ${activeContent?.title === `Lecture ${j+1}` ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted'}`}
                        onClick={() => setActiveContent({ title: `Lecture ${j+1}`, type: j % 3 === 0 ? 'pdf' : 'video' })}
                      >
                        {j % 3 === 0 ? <FileText className="h-3 w-3 shrink-0" /> : <PlayCircle className="h-3 w-3 shrink-0" />}
                        <span className="truncate">Lecture {j+1}: {j % 3 === 0 ? 'Downloadable Resource' : 'Video Lesson'}</span>
                        {j < 3 && <CheckCircle2 className="h-3 w-3 text-emerald-500 ml-auto shrink-0" />}
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </ScrollArea>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {!sidebarOpen && (
          <Button 
            variant="outline" 
            size="icon" 
            className="absolute top-4 left-4 z-10 rounded-full shadow-md"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        )}

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6">
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
              {activeContent?.type === 'video' ? (
                <iframe 
                  className="w-full h-full"
                  src={activeContent.url || "https://www.youtube.com/embed/dQw4w9WgXcQ"}
                  title="Video Player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white space-y-4">
                  <FileText className="h-20 w-20 text-primary" />
                  <div className="text-center">
                    <h3 className="text-xl font-bold">{activeContent?.title}</h3>
                    <p className="text-sm text-gray-400">This is a PDF resource. Click below to download.</p>
                  </div>
                  <Button className="bg-primary hover:bg-primary/90">Download PDF</Button>
                </div>
              )}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
              <div className="space-y-1">
                <h1 className="text-2xl font-bold">{activeContent?.title || "Welcome to the Course"}</h1>
                <p className="text-sm text-muted-foreground">Section 1 • Lecture 1</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button size="sm">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">About this lecture</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    In this lesson, we will cover the fundamental concepts of the topic. We'll explore the history, current trends, and why this skill is essential in today's market. Make sure to download the attached resources for further reading.
                  </p>
                </div>
              </div>
              <div className="space-y-6">
                <div className="bg-muted/30 p-6 rounded-2xl space-y-4">
                  <h4 className="font-bold flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" /> Q&A
                  </h4>
                  <p className="text-xs text-muted-foreground">Have a question? Ask our community or the instructor.</p>
                  <Button variant="outline" className="w-full text-xs">Ask a Question</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
