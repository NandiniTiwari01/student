'use server';

/**
 * @fileOverview A smart description suggestion AI agent based on product image.
 *
 * - suggestDescription - A function that suggests a product description based on an image and category.
 * - SuggestDescriptionInput - The input type for the suggestDescription function.
 * - SuggestDescriptionOutput - The return type for the suggestDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit/zod';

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
  prompt: `You are an expert in writing compelling product descriptions for a student marketplace. Your goal is to help students sell their used items quickly.

Analyze the provided image of a product in the '{{{category}}}' category.

Based on the image, write a concise, honest, and appealing description (2-3 sentences).
- Identify the item clearly.
- Highlight its key features visible in the image.
- Most importantly, describe its condition. Look for details like scratches, signs of wear, or if it looks new. Be honest but frame it positively (e.g., "gently used" instead of "old", "minor signs of use" instead of "scratched").
- For 'Clothing', mention color, style, and visible condition.
- For 'Electronics', mention color and any visible screen or body condition.

Do not make up features that are not visible in the image. The description should be based solely on what you see.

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
