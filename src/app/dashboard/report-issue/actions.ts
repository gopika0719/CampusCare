"use server";

import { classifyIssue } from "@/ai/flows/smart-issue-classification";
import { z } from "zod";
import { getFirestore, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getAuth } from "firebase/auth";
import { initializeFirebase } from "@/firebase";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  photoDataUri: z.string().optional(),
  userId: z.string(),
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
    userId: formData.get("userId"),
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

  const { photoDataUri, description, userId } = validatedFields.data;
  let category = 'Others';

  try {
    if (photoDataUri) {
      const classificationResult = await classifyIssue({ photoDataUri });
      category = classificationResult.category;
    }
    
    const { firestore } = initializeFirebase();
    const complaintId = `CC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;

    const complaintData = {
        id: complaintId,
        studentId: userId,
        description,
        aiDetectedCategory: category,
        timestamp: serverTimestamp(),
        status: 'Submitted',
        imageUrl: photoDataUri || '',
    };
    
    await addDoc(collection(firestore, `users/${userId}/complaints`), complaintData);

    return { message: `Successfully submitted complaint! AI detected category: ${category}. Complaint ID: ${complaintId}` };
  } catch (error) {
    console.error("Error reporting issue:", error);
    return { message: "An error occurred while submitting your complaint." };
  }
}
