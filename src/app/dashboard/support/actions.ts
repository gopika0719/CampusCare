"use server";

import {
  analyzeStressLevel,
  type MentalHealthOutput,
} from "@/ai/flows/mental-health-stress-detection";

export async function getMentalHealthResponse(message: string): Promise<string> {
  try {
    const result: MentalHealthOutput = await analyzeStressLevel(message);

    let response = "";
    switch (result.stressLevel) {
      case "Normal":
        response = "It's good to hear that you're feeling okay. Remember, it's always good to talk about things, even small ones. Is there anything on your mind?";
        break;
      case "Moderate stress":
        response = "It sounds like you're going through a bit of a tough time. Remember to be kind to yourself. ";
        break;
      case "High stress":
        response = "I'm sorry to hear you're under high stress. It's important to reach out for support when you need it. ";
        break;
      case "Crisis":
        response = "It sounds like you are in a crisis. Please reach out for help immediately. ";
        break;
      default:
        response = "I'm here to listen. ";
        break;
    }

    return response + result.suggestedResources;
  } catch (error) {
    console.error("Error in Mental Health Support:", error);
    return "I'm here for you. It seems I'm having a little trouble with my tools right now, but please know that your feelings are valid.";
  }
}
