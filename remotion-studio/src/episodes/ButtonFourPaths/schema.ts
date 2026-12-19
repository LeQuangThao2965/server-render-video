import { z } from 'zod';

export const buttonFourPathsSchema = z.object({
  layout: z.enum(['grid-2x2', 'rows-4']).default('grid-2x2'),
  showCaptions: z.boolean().default(true),
});

export type ButtonFourPathsProps = z.infer<typeof buttonFourPathsSchema>;
