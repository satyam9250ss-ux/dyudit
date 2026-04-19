import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, CreditCard, Wallet, Smartphone, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [coupon, setCoupon] = useState('');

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

  const handlePayment = async () => {
    if (!user || !course) return;
    
    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(async () => {
      try {
        const orderId = `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        
        // 1. Create Order record
        await setDoc(doc(db, 'orders', orderId), {
          id: orderId,
          userId: user.uid,
          courseId: course.id,
          amount: course.discountPrice || course.price,
          status: 'completed',
          paymentId: `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          createdAt: serverTimestamp(),
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`));

        // 2. Update User's purchasedCourses
        await updateDoc(doc(db, 'users', user.uid), {
          purchasedCourses: arrayUnion(course.id)
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));

        toast.success('Payment successful! Course added to your library.');
        navigate('/my-courses');
      } catch (error: any) {
        toast.error(error.message || 'Payment failed');
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  if (loading) return <div className="container py-20 text-center">Loading checkout...</div>;
  if (!course) return null;

  const finalPrice = course.discountPrice || course.price;

  return (
    <div className="container px-4 py-12 md:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="border-2 border-primary bg-primary/5 p-4 rounded-xl flex flex-col items-center gap-2 cursor-pointer">
                    <Smartphone className="h-6 w-6 text-primary" />
                    <span className="text-sm font-bold">UPI</span>
                  </div>
                  <div className="border-2 border-transparent hover:border-muted p-4 rounded-xl flex flex-col items-center gap-2 cursor-pointer transition-colors">
                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm font-bold">Card</span>
                  </div>
                  <div className="border-2 border-transparent hover:border-muted p-4 rounded-xl flex flex-col items-center gap-2 cursor-pointer transition-colors">
                    <Wallet className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm font-bold">Wallet</span>
                  </div>
                </div>
                
                <div className="pt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="upi">Enter UPI ID</Label>
                    <Input id="upi" placeholder="username@upi" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your payment is secured with industry-standard encryption.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <img 
                    src={course.thumbnail || `https://picsum.photos/seed/${course.id}/800/450`} 
                    alt={course.title} 
                    className="h-20 w-32 object-cover rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold">{course.title}</h3>
                    <p className="text-sm text-muted-foreground">By {course.instructor}</p>
                  </div>
                  <div className="font-bold">₹{finalPrice}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-none shadow-lg bg-[#0A1929] text-white">
              <CardHeader>
                <CardTitle className="text-xl">Price Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Course Price</span>
                  <span>₹{course.price}</span>
                </div>
                {course.discountPrice && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Discount</span>
                    <span className="text-emerald-400">-₹{course.price - course.discountPrice}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Platform Fee</span>
                  <span className="text-emerald-400">FREE</span>
                </div>
                <div className="border-t border-white/10 pt-4 flex justify-between font-bold text-lg">
                  <span>Total Amount</span>
                  <span className="text-[#FFD700]">₹{finalPrice}</span>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <div className="w-full space-y-2">
                  <Label className="text-xs text-gray-400">Coupon Code</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Enter code" 
                      className="bg-white/10 border-white/20 text-white placeholder:text-gray-500" 
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                    />
                    <Button variant="secondary" size="sm">Apply</Button>
                  </div>
                </div>
                <Button 
                  className="w-full bg-[#FFD700] text-[#0A1929] hover:bg-[#FFD700]/90 font-bold h-12"
                  onClick={handlePayment}
                  disabled={processing}
                >
                  {processing ? 'Processing...' : `Pay ₹${finalPrice}`}
                </Button>
                <div className="flex items-center justify-center gap-2 text-[10px] text-gray-400 uppercase tracking-widest">
                  <ShieldCheck className="h-3 w-3" /> Secure Checkout
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
