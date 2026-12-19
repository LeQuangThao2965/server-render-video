import { z } from 'zod';

export const showcaseShortSchema = z.object({
  theme: z.enum(['phonk', 'lofi', 'cyber']).default('phonk'),
  showSafeZone: z.boolean().default(false),
  vfxIntensity: z.number().min(0).max(1.5).default(0.85),
  captionStyle: z.enum(['bold-pop', 'neon', 'minimal']).default('bold-pop'),
  musicVolume: z.number().min(0).max(1).default(0.65),
  sfxVolume: z.number().min(0).max(1).default(0.85),
  beatDrops: z.array(z.number().int().nonnegative()).default([45, 135, 225, 300]),
});

export type ShowcaseShortProps = z.infer<typeof showcaseShortSchema>;
