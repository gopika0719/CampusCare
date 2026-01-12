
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


export default function LoginPage() {
  const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // If login was attempted and failed (user is null), show an error.
    if (isSubmitting && !isUserLoading && !user) {
      toast({
        title: "Login Failed",
        description: "Invalid credentials. Please check your email and password.",
        variant: "destructive",
      });
      setIsSubmitting(false); // Reset submitting state
    }
    // If login is successful, the layout's protected route will handle redirection.
    if (isSubmitting && !isUserLoading && user) {
        setIsSubmitting(false);
        router.push('/dashboard');
    }
  }, [user, isUserLoading, isSubmitting, toast, router]);


  const handleLogin = (e: FormEvent) => {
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
    initiateEmailSignIn(auth, email, password);
  };

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-headline font-bold flex items-center justify-center gap-2">
                <Shield className="h-8 w-8 text-primary"/> CampusCare AI
            </h1>
            <p className="text-balance text-muted-foreground">
              Enter your college email below to login to your account
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  {isClient && <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isSubmitting}
                  />}
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                      <Link
                      href="#"
                      className="ml-auto inline-block text-sm underline"
                      >
                      Forgot your password?
                      </Link>
                  </div>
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
                    {isSubmitting ? 'Logging In...' : 'Login'}
                </Button>
                 <Button variant="outline" className="w-full" asChild>
                    <Link href="/admin-login">Admin Login</Link>
                </Button>
            </div>
          </form>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link href="#" className="underline">
              Sign up
            </Link>
          </div>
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
