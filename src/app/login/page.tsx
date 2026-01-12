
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
import { useAuth, useUser, useFirestore } from "@/firebase";
import { initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { signInWithGoogle } from "@/firebase/auth";
import { Separator } from "@/components/ui/separator";

function GoogleIcon(props: React.ComponentProps<'svg'>) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        width="24px"
        height="24px"
        {...props}
      >
        <path
          fill="#FFC107"
          d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
        />
        <path
          fill="#FF3D00"
          d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
        />
        <path
          fill="#4CAF50"
          d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.658-3.317-11.28-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
        />
        <path
          fill="#1976D2"
          d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C44.438,36.338,48,30.413,48,24c0-3.374-0.455-6.6-1.258-9.613L43.611,20.083z"
        />
      </svg>
    )
}

export default function LoginPage() {
    const bgImage = PlaceHolderImages.find(img => img.id === 'login-background');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const auth = useAuth();
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!isUserLoading && user) {
            setIsSubmitting(false);
            router.push('/dashboard');
        } else if (!isUserLoading && !user) {
            setIsSubmitting(false);
        }
    }, [user, isUserLoading, router]);

    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast({
                title: "Error",
                description: "Please enter email and password.",
                variant: "destructive"
            });
            return;
        }
        setIsSubmitting(true);
        if(auth) {
            initiateEmailSignIn(auth, email, password, toast);
        }
    };
    
    const handleGoogleSignIn = async () => {
        if (!auth || !firestore) return;
        setIsSubmitting(true);
        try {
            const { user: googleUser, error } = await signInWithGoogle(auth, firestore);
            if (error) {
                 toast({
                    title: "Login Failed",
                    description: "Could not sign in with Google. Please try again.",
                    variant: "destructive"
                });
            } else if (googleUser) {
                 toast({
                    title: "Success",
                    description: "Logged in successfully.",
                });
                router.push('/dashboard');
            }
        } finally {
            setIsSubmitting(false);
        }
    }


    return (
        <div className="w-full h-screen lg:grid lg:grid-cols-2">
            <div className="flex items-center justify-center py-12">
                <div className="mx-auto grid w-[350px] gap-6">
                    <div className="grid gap-2 text-center">
                    <h1 className="text-3xl font-headline font-bold flex items-center justify-center gap-2">
                        <Shield className="h-8 w-8 text-primary"/> CampusCare AI
                    </h1>
                    <p className="text-balance text-muted-foreground">
                        Enter your credentials to access your account.
                    </p>
                    </div>
                    <Card>
                    <CardHeader>
                        <CardTitle>Student Login</CardTitle>
                        <CardDescription>
                        Sign in to report issues and get support.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin}>
                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    {mounted && <Input
                                        id="email"
                                        type="email"
                                        placeholder="student@example.com"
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
                                    {isSubmitting ? 'Logging In...' : 'Login'}
                                </Button>
                                <Button variant="link" asChild>
                                    <Link href="/admin-login">Admin Login</Link>
                                </Button>

                                <div className="relative my-4">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-card px-2 text-muted-foreground">
                                        Or continue with
                                        </span>
                                    </div>
                                </div>

                                <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isSubmitting}>
                                    <GoogleIcon className="mr-2 h-4 w-4" />
                                    Continue with Google
                                </Button>
                            </div>
                        </form>
                        <div className="mt-4 text-center text-sm">
                            Don&apos;t have an account?{" "}
                            <Link href="/signup" className="underline">
                            Sign up
                            </Link>
                        </div>
                    </CardContent>
                    </Card>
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
    );
}
