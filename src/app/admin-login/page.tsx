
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
import { doc, getDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";

export default function AdminLoginPage() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isSubmitting || !auth) return;

    if (!isUserLoading) {
      if (user) {
        const checkAdmin = async () => {
          const adminDocRef = doc(firestore, 'roles_admin', user.uid);
          try {
            const adminDocSnap = await getDoc(adminDocRef);

            if (adminDocSnap.exists()) {
              toast({
                title: "Success",
                description: "Admin login successful.",
              });
              router.push('/dashboard/admin');
            } else {
              await auth.signOut();
              toast({
                title: "Access Denied",
                description: "You do not have admin privileges.",
                variant: "destructive",
              });
            }
          } catch (error) {
              await auth.signOut();
              toast({
                title: "Error",
                description: "Failed to verify admin status.",
                variant: "destructive",
              });
          } finally {
             setIsSubmitting(false);
          }
        };
        checkAdmin();
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid credentials. Please try again.",
          variant: "destructive",
        });
        setIsSubmitting(false);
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
    if(auth) {
        initiateEmailSignIn(auth, email, password);
    }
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
                {mounted && <Input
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
                {mounted && <Input 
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
