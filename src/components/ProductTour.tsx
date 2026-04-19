import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { X, ChevronRight, ChevronLeft, Lightbulb } from 'lucide-react';

interface Tip {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const tips: Tip[] = [
  {
    title: "Expert-Led Courses",
    description: "Browse through our vast catalog of courses designed by industry experts and experienced educators.",
    icon: <Lightbulb className="h-6 w-6 text-yellow-500" />,
  },
  {
    title: "Track Your Journey",
    description: "Use your personal dashboard to track progress, completion status, and access your certificates.",
    icon: <Lightbulb className="h-6 w-6 text-blue-500" />,
  },
  {
    title: "Community Learning",
    description: "Join thousands of other aspirants. Share notes, ask questions, and grow together.",
    icon: <Lightbulb className="h-6 w-6 text-emerald-500" />,
  },
  {
    title: "Access Anywhere",
    description: "Learn on the go with our mobile-optimized platform. Your progress is synced across all devices.",
    icon: <Lightbulb className="h-6 w-6 text-purple-500" />,
  },
];

interface ProductTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProductTour({ isOpen, onClose }: ProductTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < tips.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="absolute top-4 right-4 text-muted-foreground"
            >
              <X className="h-5 w-5" />
            </Button>

            <div className="p-8 space-y-8">
              <div className="flex justify-center">
                <div className="bg-primary/10 p-4 rounded-full">
                  {tips[currentStep].icon}
                </div>
              </div>

              <div className="text-center space-y-3">
                <h2 className="text-2xl font-bold text-[#0A1929]">{tips[currentStep].title}</h2>
                <p className="text-muted-foreground">{tips[currentStep].description}</p>
              </div>

              <div className="flex items-center justify-center gap-2">
                {tips.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentStep ? 'w-8 bg-primary' : 'w-2 bg-muted'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between pt-4">
                <Button
                  variant="ghost"
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className={currentStep === 0 ? 'opacity-0' : ''}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" /> Back
                </Button>
                <Button onClick={nextStep} className="px-8 bg-[#0A1929]">
                  {currentStep === tips.length - 1 ? 'Get Started' : 'Next'} <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
