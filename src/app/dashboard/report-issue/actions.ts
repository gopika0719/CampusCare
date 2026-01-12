"use server";

import { classifyIssue } from "@/ai/flows/smart-issue-classification";
import { z } from "zod";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  photoDataUri: z.string().optional(),
});

type FormState = {
  message: string;
  fields?: Record<string, string>;
  issues?: string[];
};

export async function reportIssueAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = formSchema.safeParse({
    description: formData.get("description"),
    photoDataUri: formData.get("photoDataUri"),
  });

  if (!validatedFields.success) {
    const fields: Record<string, string> = {};
    for (const key in validatedFields.error.flatten().fieldErrors) {
        fields[key] = validatedFields.error.flatten().fieldErrors[key]![0];
    }
    return {
        message: "Error: Please check the fields.",
        fields,
    }
  }

  const { photoDataUri, description } = validatedFields.data;
  let category = 'Others';

  try {
    if (photoDataUri) {
      const classificationResult = await classifyIssue({ photoDataUri });
      category = classificationResult.category;
    }
    
    // Here you would save the complaint to Firestore
    // e.g., db.collection('complaints').add({ ... })
    console.log("Complaint submitted:", {
        description,
        category,
        timestamp: new Date(),
        status: 'Submitted',
    });

    return { message: `Successfully submitted complaint! AI detected category: ${category}. Complaint ID: CC-2026-${Math.floor(Math.random()*1000)}` };
  } catch (error) {
    console.error("Error reporting issue:", error);
    return { message: "An error occurred while submitting your complaint." };
  }
}
