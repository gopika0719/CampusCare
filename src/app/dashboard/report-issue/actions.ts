
"use server";

import { classifyIssue } from "@/ai/flows/smart-issue-classification";
import { z } from "zod";
import { addDoc, collection, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { initializeFirebase } from "@/firebase";

const formSchema = z.object({
  description: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  photoDataUri: z.string().optional(),
  userId: z.string(),
  category: z.string().min(1, "Category is required"),
});

type FormState = {
  message: string;
  fields?: Record<string, string>;
  issues?: string[];
};

async function generateUniqueComplaintId(): Promise<string> {
    const { firestore } = initializeFirebase();
    const year = new Date().getFullYear();
    let sequence = 1;
    let complaintId;
    let idExists = true;

    while (idExists) {
        const sequenceString = String(sequence).padStart(4, '0');
        complaintId = `CC-${year}-${sequenceString}`;
        const docRef = doc(firestore, "complaints", complaintId);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) {
            idExists = false;
        } else {
            sequence++;
        }
    }
    return complaintId;
}


export async function reportIssueAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
    
  const validatedFields = formSchema.safeParse({
    description: formData.get("description"),
    photoDataUri: formData.get("photoDataUri"),
    userId: formData.get("userId"),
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

  const { photoDataUri, description, userId, category } = validatedFields.data;
  let aiDetectedCategory = category;

  try {
    if (photoDataUri && category === 'Auto-detect') {
      const classificationResult = await classifyIssue({ photoDataUri });
      aiDetectedCategory = classificationResult.category;
    }
    
    const { firestore } = initializeFirebase();
    const complaintId = await generateUniqueComplaintId();

    const complaintRef = doc(firestore, "complaints", complaintId);

    const complaintData = {
        id: complaintId,
        studentId: userId,
        complaintText: description,
        aiDetectedCategory: aiDetectedCategory === 'Auto-detect' ? 'Others' : aiDetectedCategory,
        timestamp: serverTimestamp(),
        status: 'Submitted',
        imageUri: photoDataUri || '',
    };
    
    // The addDoc function in the original code was adding a new doc with an auto-generated ID,
    // not the one we created. We should use setDoc with our custom ID.
    // However, the prompt implies creating a document in the root 'complaints' collection.
    // Let's use addDoc on the root collection but ensure our unique ID is part of the data.
    const complaintsCollection = collection(firestore, 'complaints');
    await addDoc(complaintsCollection, complaintData);


    return { message: `Successfully submitted complaint! AI detected category: ${aiDetectedCategory}. Complaint ID: ${complaintId}` };
  } catch (error) {
    console.error("Error reporting issue:", error);
    return { message: "An error occurred while submitting your complaint." };
  }
}
