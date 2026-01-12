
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
import { FormEvent, useState } from "react";
import { useAuth, useDoc, useMemoFirebase } from "@/firebase";
import { initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { doc, getFirestore } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function AdminLoginPage() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const auth = useAuth();
  const firestore = getFirestore();
  const router = useRouter();
  const { toast } = useToast();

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
    
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;

        if(user) {
            const userDocRef = doc(firestore, 'users', user.uid);
            const userDocSnap = await userDocRef.get();

            if (userDocSnap.exists() && userDocSnap.data().role === 'admin') {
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
        }
    } catch (error: any) {
         toast({
            title: "Login Failed",
            description: error.message,
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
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
                <Input
                    id="email"
                    type="email"
                    placeholder="admin@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                />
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
