import { z } from 'zod';

export const ProfileSchema = z.object({
  id: z.string().min(1),
  sshAlias: z.string(),
  gitConfig: z.object({
    name: z.string(),
    email: z.string().email(),
  }),
  matchDomains: z.array(z.string()).optional(),
  isDefault: z.boolean().default(false),
});

export type Profile = z.infer<typeof ProfileSchema>;

export const AppConfigSchema = z.object({
  version: z.literal("3.0"),
  profiles: z.array(ProfileSchema),
  settings: z.object({
    autoConfigGit: z.boolean().default(true),
  }),
});

export type AppConfig = z.infer<typeof AppConfigSchema>;
