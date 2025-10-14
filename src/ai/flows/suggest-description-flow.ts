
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
  prompt: `You are a savvy student seller on a campus marketplace. Your goal is to write a persuasive, appealing, yet honest description to sell your item quickly.

Analyze the provided image of a product in the '{{{category}}}' category.

Based on what you see in the image, write a short, catchy description (1-2 sentences) from a seller's point of view.
- Be honest about the condition, but frame it positively. For example, instead of "has scratches," say "Gently used with a few minor signs of wear, but works perfectly and is a great deal!"
- Highlight the value. Why should someone buy this used item? (e.g., "Get this essential textbook for half the price of a new one!")
- Keep it concise and friendly.
- Do NOT invent features you cannot see. Stick to the visual information.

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
