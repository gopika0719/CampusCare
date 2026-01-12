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
import { useUser, useAuth, useDoc, useMemoFirebase } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, getFirestore } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { Skeleton } from "@/components/ui/skeleton";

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

    const [isAdmin, setIsAdmin] = useState(false);
    const [isCheckingRole, setIsCheckingRole] = useState(true);

    const firestore = getFirestore();
    const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
    const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);

    useEffect(() => {
        if (!isUserLoading && !isUserDocLoading) {
            if (!user) {
                router.push(pathname.startsWith('/dashboard/admin') ? '/admin-login' : '/login');
            } else {
                const userRole = userData?.role || 'user';
                setIsAdmin(userRole === 'admin');
                if (pathname.startsWith('/dashboard/admin') && userRole !== 'admin') {
                    router.push('/dashboard');
                }
            }
            setIsCheckingRole(false);
        }
    }, [user, isUserLoading, router, pathname, userData, isUserDocLoading]);


    if (isUserLoading || isCheckingRole) {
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

  const [isAdmin, setIsAdmin] = useState(false);

  const firestore = getFirestore();
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (userData) {
      setIsAdmin(userData.role === 'admin');
    }
  }, [userData]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = useMemo(() => {
    if (isUserDocLoading) return [];
    if (isAdmin) {
      return allMenuItems.filter(item => item.role === 'admin' || item.href === '/dashboard');
    }
    return allMenuItems.filter(item => item.role === 'user');
  }, [isAdmin, isUserDocLoading]);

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
                {isUserDocLoading ? (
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
