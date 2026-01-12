'use server';

/**
 * @fileOverview An AI chatbot that understands campus issues and mental health concerns.
 *
 * - aiChatbotIssueUnderstanding - A function that handles the issue understanding process.
 * - AIChatbotIssueUnderstandingInput - The input type for the aiChatbotIssueUnderstanding function.
 * - AIChatbotIssueUnderstandingOutput - The return type for the aiChatbotIssueUnderstanding function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatbotIssueUnderstandingInputSchema = z.object({
  message: z.string().describe('The message from the student.'),
});
export type AIChatbotIssueUnderstandingInput = z.infer<typeof AIChatbotIssueUnderstandingInputSchema>;

const AIChatbotIssueUnderstandingOutputSchema = z.object({
  issueType: z
    .enum(['infrastructure', 'mentalHealth', 'other'])
    .describe('The type of issue the student is reporting.'),
  infrastructureCategory: z
    .enum(['hostel', 'IT', 'maintenance', 'cleaning', 'other'])
    .optional()
    .describe('The category of infrastructure issue, if applicable.'),
  requiresComplaint: z
    .boolean()
    .optional()
    .describe('Whether the issue requires a complaint to be raised, if applicable.'),
  mentalHealthSupport: z
    .string()
    .optional()
    .describe('Supportive response for mental health issues, if applicable.'),
});
export type AIChatbotIssueUnderstandingOutput = z.infer<typeof AIChatbotIssueUnderstandingOutputSchema>;

export async function aiChatbotIssueUnderstanding(
  input: AIChatbotIssueUnderstandingInput
): Promise<AIChatbotIssueUnderstandingOutput> {
  return aiChatbotIssueUnderstandingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiChatbotIssueUnderstandingPrompt',
  input: {schema: AIChatbotIssueUnderstandingInputSchema},
  output: {schema: AIChatbotIssueUnderstandingOutputSchema},
  prompt: `You are an AI chatbot designed to understand student messages and determine the type of issue they are reporting.

Analyze the following message from a student:

Message: {{{message}}}

Determine the issue type and respond accordingly.

Consider these guidelines:

- If the message is about a campus infrastructure issue, set issueType to "infrastructure". Determine the specific infrastructure category (hostel, IT, maintenance, cleaning, or other). Ask if the student wants to raise a complaint, setting requiresComplaint to true or false accordingly. Leave mentalHealthSupport blank.

- If the message is about a mental health issue, set issueType to "mentalHealth". Provide a supportive response in the mentalHealthSupport field. Leave infrastructureCategory and requiresComplaint blank.

- If the message is not clearly about infrastructure or mental health, set issueType to "other" and leave other fields blank.

Respond with a JSON object in the following format:

{
  "issueType": "infrastructure" | "mentalHealth" | "other",
  "infrastructureCategory": "hostel" | "IT" | "maintenance" | "cleaning" | "other" | null,
  "requiresComplaint": true | false | null,
  "mentalHealthSupport": "supportive message" | null
}
`,
});

const aiChatbotIssueUnderstandingFlow = ai.defineFlow(
  {
    name: 'aiChatbotIssueUnderstandingFlow',
    inputSchema: AIChatbotIssueUnderstandingInputSchema,
    outputSchema: AIChatbotIssueUnderstandingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
