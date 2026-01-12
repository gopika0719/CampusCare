"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ChevronsLeft } from "lucide-react";

const getTitleFromPath = (path: string) => {
  const pathParts = path.split('/').filter(p => p);
  if (pathParts.length === 1) return 'Dashboard';
  const title = pathParts[pathParts.length-1].replace(/-/g, ' ');
  return title.charAt(0).toUpperCase() + title.slice(1);
}

export function AppHeader() {
  const pathname = usePathname();
  const pageTitle = getTitleFromPath(pathname);
  const avatarImage = PlaceHolderImages.find((img) => img.id === 'user-avatar');

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
        <SidebarTrigger className="md:hidden" />
        <div className="w-full flex-1">
          <h1 className="font-headline text-lg font-semibold md:text-2xl">{pageTitle}</h1>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar>
                <AvatarImage src={avatarImage?.imageUrl} alt="User Avatar" data-ai-hint="user avatar" />
                <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href="/login">Logout</Link>
            </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </header>
  );
}
