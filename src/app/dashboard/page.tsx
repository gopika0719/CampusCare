import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  FilePlus2,
  Files,
  HeartHandshake,
} from "lucide-react";

const quickLinks = [
  {
    title: "Report an Issue",
    description: "Got a problem? Upload a photo and let AI handle it.",
    href: "/dashboard/report-issue",
    icon: FilePlus2,
  },
  {
    title: "Talk to AI Assistant",
    description: "Ask questions about campus services and more.",
    href: "/dashboard/chatbot",
    icon: Bot,
  },
  {
    title: "Mental Health Support",
    description: "A safe, anonymous space to talk and find resources.",
    href: "/dashboard/support",
    icon: HeartHandshake,
  },
  {
    title: "View My Complaints",
    description: "Track the status of your reported issues in real-time.",
    href: "/dashboard/complaints",
    icon: Files,
  },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-headline font-semibold">Welcome Back!</h2>
        <p className="text-muted-foreground">Here's a quick overview of what you can do.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Card key={link.title} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-md">
                    <link.icon className="h-6 w-6" />
                </div>
                <CardTitle className="font-headline text-lg">{link.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <CardDescription>{link.description}</CardDescription>
            </CardContent>
            <div className="p-6 pt-0">
                <Button asChild variant="outline" className="w-full">
                    <Link href={link.href}>
                        Go <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </div>
          </Card>
        ))}
      </div>
       <Card>
        <CardHeader>
          <CardTitle className="font-headline">Recent Activity</CardTitle>
          <CardDescription>No new notifications or updates on your complaints.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="text-center text-muted-foreground py-8">
                <p>You're all caught up!</p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
