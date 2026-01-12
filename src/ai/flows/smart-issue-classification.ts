'use server';

/**
 * @fileOverview This file defines a Genkit flow for classifying campus issues based on uploaded images.
 *
 * - classifyIssue - A function that classifies the issue based on image analysis.
 * - ClassifyIssueInput - The input type for the classifyIssue function.
 * - ClassifyIssueOutput - The return type for the classifyIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyIssueInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the campus issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ClassifyIssueInput = z.infer<typeof ClassifyIssueInputSchema>;

const ClassifyIssueOutputSchema = z.object({
  category: z
    .enum(['Hostel', 'IT', 'Maintenance', 'Cleaning', 'Others'])
    .describe('The predicted category of the issue.'),
});
export type ClassifyIssueOutput = z.infer<typeof ClassifyIssueOutputSchema>;

export async function classifyIssue(input: ClassifyIssueInput): Promise<ClassifyIssueOutput> {
  return classifyIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyIssuePrompt',
  input: {schema: ClassifyIssueInputSchema},
  output: {schema: ClassifyIssueOutputSchema},
  prompt: `You are an AI assistant that classifies campus issues based on an image.

  Given the following image, classify the issue into one of the following categories: Hostel, IT, Maintenance, Cleaning, Others.

  Image: {{media url=photoDataUri}}

  Respond ONLY with the category name.
  `,
});

const classifyIssueFlow = ai.defineFlow(
  {
    name: 'classifyIssueFlow',
    inputSchema: ClassifyIssueInputSchema,
    outputSchema: ClassifyIssueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
