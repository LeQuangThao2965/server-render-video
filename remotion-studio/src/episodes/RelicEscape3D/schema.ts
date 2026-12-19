import { z } from 'zod';

export const relicEscape3DSchema = z.object({
  musicVolume: z.number().min(0).max(1).default(0.32),
});

export type RelicEscape3DProps = z.infer<typeof relicEscape3DSchema>;
