
"use server";

import { z } from "zod";
import { collection, serverTimestamp, addDoc } from 'firebase/firestore';
import { initializeFirebase } from "@/firebase";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  photoDataUri: z.string().optional(),
  userId: z.string(),
  userEmail: z.string().email(),
  category: z.string().min(1, "Category is required"),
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
    userEmail: formData.get("userEmail"),
    category: formData.get("category"),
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

  const { photoDataUri, description, userId, userEmail, category } = validatedFields.data;
  
  try {
    const { firestore } = initializeFirebase();
    
    const complaintData = {
        userId: userId,
        userEmail: userEmail,
        category: category,
        description: description,
        status: 'Submitted',
        createdAt: serverTimestamp(),
        imageURL: photoDataUri || '',
    };
    
    // Use addDoc to create a new complaint document with an auto-generated ID
    const docRef = await addDoc(collection(firestore, "complaints"), complaintData);

    // Update the ID to be the user-friendly format
    // Note: This is a simplified example. A robust implementation would use a Cloud Function or transaction.
    // For now, we'll return a success message with the auto-generated ID.
    return { message: `Successfully submitted complaint! Your complaint ID is ${docRef.id}` };
  } catch (error: any) {
    console.error("Error reporting issue:", error);
    return { message: `Error: ${error.message || "An error occurred while submitting your complaint."}` };
  }
}
