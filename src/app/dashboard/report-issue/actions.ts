
"use server";

import { classifyIssue } from "@/ai/flows/smart-issue-classification";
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
  let finalCategory = category;

  try {
    const { firestore } = initializeFirebase();
    if (photoDataUri && category === 'Auto-detect') {
      const classificationResult = await classifyIssue({ photoDataUri });
      finalCategory = classificationResult.category;
       // Also save to categories collection if it's a new one
       const categoryDocRef = doc(firestore, 'categories', finalCategory.toLowerCase());
       const categoryDoc = await getDoc(categoryDocRef);
       if (!categoryDoc.exists()) {
           await setDoc(categoryDocRef, { name: finalCategory });
       }
    }
    
    const complaintsCollectionRef = collection(firestore, "complaints");

    // Generate a unique complaint ID
    const now = new Date();
    const year = now.getFullYear();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const complaintId = `CC-${year}-${randomSuffix}`;

    const complaintData = {
        id: complaintId,
        userId: userId,
        userEmail: userEmail,
        category: finalCategory,
        description: description,
        status: 'Submitted',
        createdAt: serverTimestamp(),
        imageURL: photoDataUri || '',
    };
    
    await addDoc(complaintsCollectionRef, complaintData);

    return { message: `Successfully submitted complaint! Your complaint ID is ${complaintId}` };
  } catch (error) {
    console.error("Error reporting issue:", error);
    return { message: "An error occurred while submitting your complaint." };
  }
}
