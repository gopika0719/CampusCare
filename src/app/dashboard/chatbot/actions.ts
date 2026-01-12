"use server";

import {
  aiChatbotIssueUnderstanding,
  type AIChatbotIssueUnderstandingOutput,
} from "@/ai/flows/ai-chatbot-issue-understanding";

export async function getBotResponse(message: string): Promise<string> {
  try {
    const result: AIChatbotIssueUnderstandingOutput = await aiChatbotIssueUnderstanding({ message });

    switch (result.issueType) {
      case "infrastructure":
        const category = result.infrastructureCategory || "general";
        if (result.requiresComplaint) {
          return `It looks like you have an issue with ${category}. Would you like me to help you file a complaint? You can also go to the "Report Issue" page to add a photo.`;
        } else {
          return `I understand you have a concern about ${category}. Can you please provide more details?`;
        }
      case "mentalHealth":
        return result.mentalHealthSupport || "I'm here to listen. How are you feeling today?";
      case "other":
        return "I'm not sure I understand. Could you please rephrase? I can help with campus infrastructure issues or mental health support.";
      default:
        return "I'm having a little trouble understanding. Please try again.";
    }
  } catch (error) {
    console.error("Error in AI Chatbot:", error);
    return "Sorry, I'm experiencing some technical difficulties. Please try again later.";
  }
}
