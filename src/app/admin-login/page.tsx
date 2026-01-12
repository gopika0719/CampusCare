
"use client";

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import Link from "next/link"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { Shield, University } from "lucide-react"
import { FormEvent, useState, useEffect } from "react";
import { useAuth, useUser } from "@/firebase";
import { initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { doc, getDoc, getFirestore } from "firebase/firestore";

export default function AdminLoginPage() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = getFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isSubmitting) return;

    // Wait until auth state is processed
    if (!isUserLoading) {
      // Case 1: Login was successful, user object is available
      if (user) {
        const checkAdmin = async () => {
          const adminDocRef = doc(firestore, 'roles_admin', user.uid);
          const adminDocSnap = await getDoc(adminDocRef);

          if (adminDocSnap.exists()) {
            toast({
              title: "Success",
              description: "Admin login successful.",
            });
            router.push('/dashboard/admin');
          } else {
            // Not an admin, sign them out.
            if(auth) await auth.signOut();
            toast({
              title: "Access Denied",
              description: "You do not have admin privileges.",
              variant: "destructive",
            });
          }
          setIsSubmitting(false); // End submission process
        };
        checkAdmin();
      } else {
        // Case 2: Login failed, user object is null
        toast({
          title: "Login Failed",
          description: "Invalid credentials. Please try again.",
          variant: "destructive",
        });
        setIsSubmitting(false); // End submission process
      }
    }
  }, [user, isUserLoading, isSubmitting, firestore, auth, router, toast]);

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
        toast({
            title: "Error",
            description: "Please enter email and password.",
            variant: "destructive"
        })
        return;
    }
    setIsSubmitting(true);
    
    // The initiation is non-blocking. The useEffect hook above will handle the result.
    initiateEmailSignIn(auth, email, password);
  };


  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-headline font-bold flex items-center justify-center gap-2">
                <Shield className="h-8 w-8 text-primary"/> CampusCare AI Admin
            </h1>
            <p className="text-balance text-muted-foreground">
              Enter your admin credentials to access the dashboard.
            </p>
          </div>
          <form onSubmit={handleAdminLogin}>
            <div className="grid gap-4">
                <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                {isClient && <Input
                    id="email"
                    type="email"
                    placeholder="admin@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                />}
                </div>
                <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                {isClient && <Input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                />}
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing In...' : 'Sign In'}
                </Button>
                <Button variant="link" asChild>
                    <Link href="/login">Back to Student Login</Link>
                </Button>
            </div>
          </form>
        </div>
      </div>
      <div className="hidden bg-muted lg:block relative">
        {bgImage && (
            <Image
                src={bgImage.imageUrl}
                alt="Login background image"
                data-ai-hint={bgImage.imageHint}
                fill
                className="object-cover"
            />
        )}
        <div className="absolute bottom-0 left-0 p-8 text-white bg-gradient-to-t from-black/80 to-transparent w-full">
            <div className="flex items-center gap-2">
                <University />
                <p className="font-headline font-semibold text-lg">Your Campus, Supported.</p>
            </div>
            <blockquote className="mt-4 text-lg italic">
                &ldquo;The best way to predict the future is to create it.&rdquo;
            </blockquote>
        </div>
      </div>
    </div>
  )
}
