import { z } from 'zod';

export const crimsonScarfDuelSchema = z.object({
  title: z.string().default('Crimson Scarf Duel'),
  theme: z.enum(['phonk', 'lofi', 'cyber']).default('phonk'),
  showSafeZone: z.boolean().default(false),
  showRigJoints: z.boolean().default(false),
  vfxIntensity: z.number().min(0).max(1).default(0.9),
  musicVolume: z.number().min(0).max(1).default(0.68),
  sfxVolume: z.number().min(0).max(1).default(0.9),
  captionStyle: z.enum(['bold-pop', 'neon', 'minimal']).default('bold-pop'),
});

export type CrimsonScarfDuelProps = z.infer<typeof crimsonScarfDuelSchema>;
