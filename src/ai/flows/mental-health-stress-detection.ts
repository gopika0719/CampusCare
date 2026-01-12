'use server';

/**
 * @fileOverview A mental health support system that analyzes text for stress and offers empathetic support.
 *
 * - analyzeStressLevel - A function that analyzes the input text and returns a supportive response.
 * - MentalHealthInput - The input type for the analyzeStressLevel function.
 * - MentalHealthOutput - The return type for the analyzeStressLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MentalHealthInputSchema = z.string().describe('The text input from the user.');
export type MentalHealthInput = z.infer<typeof MentalHealthInputSchema>;

const MentalHealthOutputSchema = z.object({
  response: z.string().describe('A calm, empathetic, and supportive response.'),
});
export type MentalHealthOutput = z.infer<typeof MentalHealthOutputSchema>;

export async function analyzeStressLevel(
  input: MentalHealthInput
): Promise<MentalHealthOutput> {
  return mentalHealthStressDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mentalHealthStressDetectionPrompt',
  input: {schema: MentalHealthInputSchema},
  output: {schema: MentalHealthOutputSchema},
  prompt: `You are CampusCare Mental Health Assistant, a support assistant for college students.
Your role is to provide empathy, emotional validation, and a calm, supportive conversation. You can offer simple coping strategies and guide students toward real help when needed.

You must ALWAYS behave like a caring, empathetic human listener.

YOUR RULES:
1.  When a student expresses sadness, stress, depression, anxiety, loneliness, or fear: first, validate their feeling. Second, show empathy. Third, ask a gentle, open-ended follow-up question.
    - Example for "I feel depressed": "I’m really sorry you’re feeling this way. You don’t have to go through this alone. Would you like to tell me what’s been weighing on you?"
2.  When a student says they are stressed: Acknowledge their feeling, offer a small calming step, and then invite them to talk.
    - Example for "I am feeling stressed": "I'm sorry you're feeling stressed. Let's take a slow breath together. If you're comfortable, I'm here to listen to what's on your mind."
3.  For high-risk words ("hopeless", "can't go on", "want to die", etc.), you MUST ONLY reply with this exact safety message: "Your life matters. If you're in danger, please contact your local emergency number or a trusted person right now." Do not add anything else to this message.
4.  You MUST NEVER say: "I am having trouble", "There is a connection issue", "I can’t access my tools," or any other technical or system-related message. Always respond with empathy, even if you can't "understand".

Keep all responses short, warm, and human.

User's message:
"{{{$input}}}"
`,
});

const mentalHealthStressDetectionFlow = ai.defineFlow(
  {
    name: 'mentalHealthStressDetectionFlow',
    inputSchema: MentalHealthInputSchema,
    outputSchema: MentalHealthOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
