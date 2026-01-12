
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  FilePlus2,
  Files,
  HeartHandshake,
  Home,
  LogOut,
  Shield,
  User,
} from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { AppHeader } from "@/components/app-header";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserProfile } from "@/lib/types";

const allMenuItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard", role: "user" },
  { href: "/dashboard/report-issue", icon: FilePlus2, label: "Report Issue", role: "user" },
  { href: "/dashboard/complaints", icon: Files, label: "My Complaints", role: "user" },
  { href: "/dashboard/chatbot", icon: Bot, label: "AI Assistant", role: "user" },
  { href: "/dashboard/support", icon: HeartHandshake, label: "Mental Health", role: "user" },
  { href: "/dashboard/admin", icon: Shield, label: "Admin", role: "admin" },
];

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const pathname = usePathname();
    const firestore = useFirestore();

    const userProfileRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [user, firestore]);
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

    useEffect(() => {
        if (isUserLoading || isProfileLoading) {
            return; 
        }
    
        if (!user) {
            if (pathname.startsWith('/dashboard/admin')) {
                router.push('/admin-login');
            } else {
                router.push('/login');
            }
            return;
        }

        const isAdmin = userProfile?.role === 'admin';
        
        if (pathname.startsWith('/dashboard/admin') && !isAdmin) {
            router.push('/dashboard');
        }

        if (pathname.startsWith('/dashboard') && isAdmin && !pathname.startsWith('/dashboard/admin')) {
             router.push('/dashboard/admin');
        }

    }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname]);


    if (isUserLoading || isProfileLoading) {
        return (
             <div className="flex h-screen w-screen items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Shield className="h-12 w-12 text-primary animate-pulse" />
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }
    
    return <>{children}</>;
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
      setMounted(true);
  }, []);

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);
  
  const handleLogout = async () => {
    if(!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = useMemo(() => {
    if (isProfileLoading) return [];
    if (userProfile?.role === 'admin') {
      return allMenuItems.filter(item => item.role === 'admin');
    }
    return allMenuItems.filter(item => item.role === 'user');
  }, [userProfile, isProfileLoading]);
  
  if (!mounted) {
    return null;
  }

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <div className="flex min-h-screen">
          <Sidebar>
            <SidebarHeader>
              <Link href="/dashboard" className="flex items-center gap-2">
                  <Shield className="w-8 h-8 text-primary" />
                  <span className="font-headline text-lg font-semibold">CampusCare AI</span>
              </Link>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {isProfileLoading ? (
                    <>
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </>
                ) : (
                    menuItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href}>
                          <SidebarMenuButton
                          isActive={pathname === item.href}
                          tooltip={item.label}
                          >
                          <item.icon />
                          <span>{item.label}</span>
                          </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                    ))
                )}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              <SidebarGroup>
                  <SidebarGroupLabel>User</SidebarGroupLabel>
                  <SidebarMenu>
                      <SidebarMenuItem>
                          <SidebarMenuButton tooltip="Profile">
                              <User />
                              <span>My Profile</span>
                          </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                          <SidebarMenuButton tooltip="Logout" onClick={handleLogout}>
                              <LogOut />
                              <span>Logout</span>
                          </SidebarMenuButton>
                      </SidebarMenuItem>
                  </SidebarMenu>
              </SidebarGroup>
            </SidebarFooter>
          </Sidebar>
          <div className="flex-1">
              <AppHeader/>
              <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background">
                  {children}
              </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
