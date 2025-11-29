'use server';

/**
 * @fileOverview Generates a creative welcome message for a new customer.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const WelcomeMessageInputSchema = z.object({
  name: z.string().describe('The name of the new customer.'),
});
export type WelcomeMessageInput = z.infer<typeof WelcomeMessageInputSchema>;

export const WelcomeMessageOutputSchema = z.object({
  message: z.string().describe('A creative and welcoming message for the customer.'),
});
export type WelcomeMessageOutput = z.infer<typeof WelcomeMessageOutputSchema>;

export async function generateWelcomeMessage(input: WelcomeMessageInput): Promise<WelcomeMessageOutput> {
  return generateWelcomeMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWelcomeMessagePrompt',
  input: { schema: WelcomeMessageInputSchema },
  output: { schema: WelcomeMessageOutputSchema },
  prompt: `You are a cheerful assistant for a mobile repair shop named "Maa Telecom".
  A new customer has just been registered.
  Your task is to generate a short, creative, and welcoming message in Bengali for the new customer.
  The customer's name is {{{name}}}.
  
  Make the message sound friendly and professional. Mention "Maa Telecom" in the message.

  Example: "মা টেলিকমে আপনাকে স্বাগতম, {{{name}}}! আপনার সেবায় আমরা সর্বদা প্রস্তুত।"
  
  Generate a new creative message for the customer.`,
});

const generateWelcomeMessageFlow = ai.defineFlow(
  {
    name: 'generateWelcomeMessageFlow',
    inputSchema: WelcomeMessageInputSchema,
    outputSchema: WelcomeMessageOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
