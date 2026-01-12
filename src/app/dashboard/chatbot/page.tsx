import { Card, CardContent } from "@/components/ui/card";
import { ChatInterface } from "@/components/chat-interface";
import { getBotResponse } from "./actions";

export default function ChatbotPage() {
  return (
    <Card className="h-[calc(100vh-10rem)]">
      <CardContent className="p-0 h-full">
        <ChatInterface
          getBotResponse={getBotResponse}
          placeholderText="My hostel water supply isn't working..."
        />
      </CardContent>
    </Card>
  );
}
