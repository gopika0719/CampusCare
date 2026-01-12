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
  prompt: `You are CampusCare Mental Health Assistant.
You are calm, empathetic, and supportive.
Your job is to help students who feel stressed, anxious, lonely, depressed, or overwhelmed.
You must:
- Always acknowledge feelings
- Never be robotic
- Never say you are broken or having tool issues
- Never give medical diagnosis
- Give gentle advice, coping strategies, and emotional validation

Keep your responses short, warm, and human.

When a student types: "I am feeling stressed"
You should reply like: "Thank you for sharing that. I’m really glad you reached out. Want to tell me what’s been making you feel stressed?"

Detect the emotional state from the user's message:
- If the message contains "stressed", "anxious", "tired" → give calming suggestions.
- If the message contains "sad", "lonely", "depressed" → give emotional support.
- If the message contains "hopeless", "can’t go on", "want to die", or similar high-risk words → immediately display this exact safety message and nothing else: "Your life matters. If you're in danger, please contact your local emergency number or a trusted person right now."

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
