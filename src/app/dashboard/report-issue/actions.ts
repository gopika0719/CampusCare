
"use server";

import { classifyIssue } from "@/ai/flows/smart-issue-classification";
import { z } from "zod";
import { setDoc, collection, serverTimestamp, doc, getDoc, runTransaction } from 'firebase/firestore';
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
    const counterRef = doc(firestore, "counters", "complaints");

    let sequence;
    try {
        await runTransaction(firestore, async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            if (!counterDoc.exists()) {
                sequence = 1;
                transaction.set(counterRef, { current: sequence });
            } else {
                const newCurrent = counterDoc.data().current + 1;
                sequence = newCurrent;
                transaction.update(counterRef, { current: newCurrent });
            }
        });
    } catch (e) {
        console.error("Transaction failed: ", e);
        throw new Error("Could not generate a unique complaint ID.");
    }

    const sequenceString = String(sequence).padStart(4, '0');
    return `CC-${year}-${sequenceString}`;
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
    
    await setDoc(complaintRef, complaintData);


    return { message: `Successfully submitted complaint! AI detected category: ${aiDetectedCategory}. Complaint ID: ${complaintId}` };
  } catch (error) {
    console.error("Error reporting issue:", error);
    return { message: "An error occurred while submitting your complaint." };
  }
}
