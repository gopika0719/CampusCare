
'use client';
import {
  Auth, 
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { Toast } from '@/components/ui/toast';
import { useToast } from '@/hooks/use-toast';

type ToastSignature = (options: {
  title: string;
  description: string;
  variant?: 'destructive' | 'default';
}) => void;


/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance);
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  createUserWithEmailAndPassword(authInstance, email, password);
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(
    authInstance: Auth, 
    email: string, 
    password: string, 
    toast: ToastSignature
): void {
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        toast({
            title: "Login Failed",
            description: "Invalid credentials. Please check your email and password.",
            variant: "destructive"
        });
    } else {
        console.error("Sign-in initiation failed:", error);
        toast({
            title: "Login Error",
            description: "An unexpected error occurred during login. Please try again.",
            variant: "destructive"
        });
    }
  });
}
