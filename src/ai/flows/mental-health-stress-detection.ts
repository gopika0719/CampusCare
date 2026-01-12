'use server';

/**
 * @fileOverview A mental health support system that analyzes text for stress level and offers resources.
 *
 * - analyzeStressLevel - A function that analyzes the input text and returns the stress level and suggested resources.
 * - MentalHealthInput - The input type for the analyzeStressLevel function.
 * - MentalHealthOutput - The return type for the analyzeStressLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MentalHealthInputSchema = z.string().describe('The text input from the user.');
export type MentalHealthInput = z.infer<typeof MentalHealthInputSchema>;

const MentalHealthOutputSchema = z.object({
  stressLevel: z
    .enum(['Normal', 'Moderate stress', 'High stress', 'Crisis'])
    .describe('The detected stress level.'),
  suggestedResources: z
    .string()
    .describe('Suggested resources based on the stress level.'),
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
  prompt: `You are an AI trained to detect stress levels in user text and provide appropriate resources.

Analyze the following text for stress level (Normal, Moderate stress, High stress, Crisis) and suggest resources based on the detected level.

Text: {{{$input}}}

Your response should include the detected stress level and suggested resources.`,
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
