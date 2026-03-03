'use server';
/**
 * @fileOverview An AI assistant for generating course module content.
 *
 * - generateModuleContent - A function that handles the generation of module content.
 * - GenerateModuleContentInput - The input type for the generateModuleContent function.
 * - GenerateModuleContentOutput - The return type for the generateModuleContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateModuleContentInputSchema = z.object({
  moduleTitle: z.string().describe('The title of the course module.'),
  moduleType: z.enum(['video', 'document', 'sandbox']).describe('The type of the course module (video, document, or sandbox).'),
  keywords: z.string().describe('Comma-separated keywords relevant to the module content.'),
  targetAudience: z.string().optional().describe('Optional: The target audience for this module, e.g., "beginner developers", "experienced engineers".'),
  difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional().describe('Optional: The difficulty level of the module.'),
});
export type GenerateModuleContentInput = z.infer<typeof GenerateModuleContentInputSchema>;

const GenerateModuleContentOutputSchema = z.object({
  description: z.string().describe('A compelling description of the course module, summarizing its content and benefits.'),
  learningObjectives: z.array(z.string()).describe('A list of clear, concise, and measurable learning objectives for the module.'),
  contentOutline: z.array(z.string()).describe('A high-level, structured outline of the module content, appropriate for the specified module type (e.g., video scenes, document sections, sandbox exercises).'),
});
export type GenerateModuleContentOutput = z.infer<typeof GenerateModuleContentOutputSchema>;

export async function generateModuleContent(input: GenerateModuleContentInput): Promise<GenerateModuleContentOutput> {
  return adminContentGenerationFlow(input);
}

const adminContentGenerationPrompt = ai.definePrompt({
  name: 'adminContentGenerationPrompt',
  input: {schema: GenerateModuleContentInputSchema},
  output: {schema: GenerateModuleContentOutputSchema},
  prompt: `You are an AI assistant designed to help create educational course module content. Your task is to generate a compelling description, clear learning objectives, and a structured content outline for a course module.

Module Title: {{{moduleTitle}}}
Module Type: {{{moduleType}}}
Keywords: {{{keywords}}}
{{#if targetAudience}}Target Audience: {{{targetAudience}}}{{/if}}
{{#if difficultyLevel}}Difficulty Level: {{{difficultyLevel}}}{{/if}}

Based on the above information, generate the following:

1.  **Description**: A concise and engaging summary of what the module covers and what learners will gain from it.
2.  **Learning Objectives**: A bulleted list of 3-5 specific, measurable, achievable, relevant, and time-bound learning objectives.
3.  **Content Outline**: A structured outline of the module's content. The format should be appropriate for the module type:
    -   For 'video' modules, suggest key scenes or topics to be covered in order.
    -   For 'document' modules, suggest main sections and sub-sections.
    -   For 'sandbox' modules, suggest a sequence of interactive exercises or coding challenges.

Ensure the output is in JSON format, matching the output schema provided.`,
});

const adminContentGenerationFlow = ai.defineFlow(
  {
    name: 'adminContentGenerationFlow',
    inputSchema: GenerateModuleContentInputSchema,
    outputSchema: GenerateModuleContentOutputSchema,
  },
  async input => {
    const {output} = await adminContentGenerationPrompt(input);
    return output!;
  }
);
