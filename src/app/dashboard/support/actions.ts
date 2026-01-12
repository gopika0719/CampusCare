"use server";

import {
  analyzeStressLevel,
  type MentalHealthOutput,
} from "@/ai/flows/mental-health-stress-detection";

export async function getMentalHealthResponse(message: string): Promise<string> {
  try {
    const result: MentalHealthOutput = await analyzeStressLevel(message);
    return result.response;
  } catch (error) {
    console.error("Error in Mental Health Support:", error);
    return "I'm here for you. It seems there's a connection issue at the moment, but please know that your feelings are valid and it's important to talk about them.";
  }
}
