"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppHeader } from "@/components/app-header";

const menuItems = [
  { href: "/dashboard", icon: Home, label: "Dashboard" },
  { href: "/dashboard/report-issue", icon: FilePlus2, label: "Report Issue" },
  { href: "/dashboard/complaints", icon: Files, label: "My Complaints" },
  { href: "/dashboard/chatbot", icon: Bot, label: "AI Assistant" },
  { href: "/dashboard/support", icon: HeartHandshake, label: "Mental Health" },
  { href: "/dashboard/admin", icon: Shield, label: "Admin" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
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
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} legacyBehavior passHref>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      tooltip={item.label}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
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
                        <Link href="/login" legacyBehavior passHref>
                            <SidebarMenuButton tooltip="Logout">
                                <LogOut />
                                <span>Logout</span>
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
            <AppHeader/>
            <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background">
                {children}
            </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
