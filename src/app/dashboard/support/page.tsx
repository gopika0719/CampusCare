import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChatInterface } from "@/components/chat-interface";
import { getMentalHealthResponse } from "./actions";
import { ShieldCheck } from "lucide-react";

export default function SupportPage() {
  return (
    <div className="flex flex-col gap-4">
        <div className="text-center">
            <h2 className="text-2xl font-headline font-semibold">Mental Health Support</h2>
            <p className="text-muted-foreground flex items-center justify-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> An anonymous and safe space to talk.
            </p>
        </div>
        <Card className="h-[calc(100vh-14rem)] w-full max-w-4xl mx-auto">
        <CardContent className="p-0 h-full">
            <ChatInterface
            getBotResponse={getMentalHealthResponse}
            placeholderText="I've been feeling really stressed lately..."
            />
        </CardContent>
        </Card>
    </div>
  );
}
