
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
import { useUser, useAuth, useFirestore } from "@/firebase";
import { useEffect, useMemo, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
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
    const firestore = useFirestore();

    const [isAdmin, setIsAdmin] = useState(false);
    const [isCheckingRole, setIsCheckingRole] = useState(true);

    useEffect(() => {
        const checkRoleAndRedirect = async () => {
            if (isUserLoading) {
                return; // Wait until user object is available
            }
    
            if (!user) {
                // If not logged in, redirect to the appropriate login page
                if (pathname.startsWith('/dashboard/admin')) {
                    router.push('/admin-login');
                } else {
                    router.push('/login');
                }
                return;
            }
    
            // User is logged in, now check their role
            if (!firestore) {
                setIsCheckingRole(false);
                return;
            }
    
            try {
                const adminDocRef = doc(firestore, 'admins', user.uid);
                const adminDocSnap = await getDoc(adminDocRef);
                const userIsAdmin = adminDocSnap.exists();
                
                setIsAdmin(userIsAdmin);
    
                // If trying to access admin page without admin role, redirect
                if (pathname.startsWith('/dashboard/admin') && !userIsAdmin) {
                    router.push('/dashboard');
                }
            } catch (error) {
                console.error("Error checking admin status:", error);
                // Redirect to user dashboard on error
                if (pathname.startsWith('/dashboard/admin')) {
                    router.push('/dashboard');
                }
            } finally {
                setIsCheckingRole(false);
            }
        };

        checkRoleAndRedirect();

    }, [user, isUserLoading, router, pathname, firestore]);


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
  const firestore = useFirestore();

  const [isAdmin, setIsAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
      setMounted(true);
  }, []);

  useEffect(() => {
    const checkAdmin = async () => {
      if(user && firestore) {
        setIsCheckingAdmin(true);
        const adminDocRef = doc(firestore, 'admins', user.uid);
        const adminDoc = await getDoc(adminDocRef);
        setIsAdmin(adminDoc.exists());
        setIsCheckingAdmin(false);
      } else {
        setIsAdmin(false);
        setIsCheckingAdmin(false);
      }
    };
    checkAdmin();
  }, [user, firestore]);


  const handleLogout = async () => {
    if(!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = useMemo(() => {
    if (isCheckingAdmin) return [];
    if (isAdmin) {
      // Show only Admin dashboard link for admins
      return allMenuItems.filter(item => item.role === 'admin');
    }
    // Filter out admin-only links for regular users
    return allMenuItems.filter(item => item.role === 'user');
  }, [isAdmin, isCheckingAdmin]);
  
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
                {isCheckingAdmin ? (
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
