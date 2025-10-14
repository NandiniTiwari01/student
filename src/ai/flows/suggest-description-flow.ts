
'use server';

/**
 * @fileOverview A smart description suggestion AI agent based on product image.
 *
 * - suggestDescription - A function that suggests a product description based on an image and category.
 * - SuggestDescriptionInput - The input type for the suggestDescription function.
 * - SuggestDescriptionOutput - The return type for the suggestDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const SuggestDescriptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  category: z.string().describe('The category of the product. This will help tailor the description.'),
});
export type SuggestDescriptionInput = z.infer<typeof SuggestDescriptionInputSchema>;

const SuggestDescriptionOutputSchema = z.object({
  suggestedDescription: z.string().describe('The suggested description for the product.'),
});
export type SuggestDescriptionOutput = z.infer<typeof SuggestDescriptionOutputSchema>;

export async function suggestDescription(input: SuggestDescriptionInput): Promise<SuggestDescriptionOutput> {
  return suggestDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDescriptionPrompt',
  input: {schema: SuggestDescriptionInputSchema},
  output: {schema: SuggestDescriptionOutputSchema},
  prompt: `You are an expert in writing honest and concise product descriptions for a student marketplace. Your primary goal is to accurately describe the item based ONLY on the provided image.

Analyze the provided image of a product in the '{{{category}}}' category.

Based strictly on what you see in the image, write a short description (1-2 sentences).
- Your main focus is to describe the item's physical condition. Look carefully for details like scratches, scuffs, dents, signs of wear, or if it looks new/un-used.
- Be honest and factual. For example, if you see a scratch, say "minor scratch on the corner." If it looks pristine, say "in excellent condition with no visible signs of wear."
- Do NOT invent or assume any features, functionalities, or history that cannot be seen in the image.
- Do NOT add marketing fluff. Just describe the item and its visible condition.

Product Image:
{{media url=photoDataUri}}`,
});

const suggestDescriptionFlow = ai.defineFlow(
  {
    name: 'suggestDescriptionFlow',
    inputSchema: SuggestDescriptionInputSchema,
    outputSchema: SuggestDescriptionOutputSchema,
  },
  async input => {
    // Do not generate descriptions for certain categories
    if (['Textbooks', 'Other'].includes(input.category)) {
        return { suggestedDescription: '' };
    }
    const {output} = await prompt(input);
    return output!;
  }
);
