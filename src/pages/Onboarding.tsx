import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ShieldCheck, Award, Rocket, ChevronRight } from 'lucide-react';

const slides = [
  {
    title: "Welcome to dyudit gyan",
    description: "Your one-stop destination for premium education and competitive exam preparation.",
    icon: BookOpen,
    color: "bg-blue-500"
  },
  {
    title: "Expert-Led Courses",
    description: "Learn from the best instructors in the industry with high-quality video content and resources.",
    icon: ShieldCheck,
    color: "bg-emerald-500"
  },
  {
    title: "Achieve Your Goals",
    description: "Whether it's UPP, Railway, or AI, we have the right course to help you succeed.",
    icon: Award,
    color: "bg-orange-500"
  },
  {
    title: "Start Learning Today",
    description: "Join thousands of students and take the first step towards a brighter future.",
    icon: Rocket,
    color: "bg-purple-500"
  }
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const next = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4 bg-white">
      <div className="max-w-lg w-full space-y-12 text-center">
        <AnimatePresence mode="wait">
          {(() => {
            const Icon = slides[current].icon;
            return (
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-8"
              >
                <div className="flex justify-center">
                  <div className={`${slides[current].color} p-8 rounded-3xl text-white shadow-2xl`}>
                    <Icon className="h-16 w-16" />
                  </div>
                </div>
                <div className="space-y-4">
                  <h1 className="text-4xl font-black tracking-tight text-[#0A1929]">{slides[current].title}</h1>
                  <p className="text-lg text-muted-foreground">{slides[current].description}</p>
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        <div className="flex flex-col gap-6">
          <div className="flex justify-center gap-2">
            {slides.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-primary' : 'w-2 bg-muted'}`} 
              />
            ))}
          </div>
          
          <div className="flex flex-col gap-3">
            <Button size="lg" className="w-full h-14 text-lg font-bold bg-[#0A1929]" onClick={next}>
              {current === slides.length - 1 ? 'Get Started' : 'Next'} <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/login">Skip to Login</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
