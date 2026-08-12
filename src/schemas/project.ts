import { z } from 'zod';

export const ElementTypeSchema = z.enum([
  'text',
  'heading',
  'image',
  'button',
  'rectangle',
  'circle',
  'divider',
  'container',
  'icon',
  'video',
  'audio',
  'spacer',
]);

export const AnimationConfigSchema = z.object({
  type: z.string(),
  duration: z.number().nonnegative(),
  delay: z.number().nonnegative(),
  easing: z.string(),
});

export const InteractionEventSchema = z.enum(['click', 'hover', 'pageLoad']);

export const InteractionActionTypeSchema = z.string();

export const InteractionActionSchema = z.object({
  type: z.enum([
    'show',
    'hide',
    'toggle',
    'animate',
    'navigate',
    'openUrl',
    'playAudio',
  ]),
  targetId: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
  pageId: z.string().optional(),
  animation: z.string().optional(),
});

export const InteractionConfigSchema = z.object({
  event: InteractionEventSchema,
  actions: z.array(InteractionActionSchema),
});

export const VisualElementSchema = z.object({
  id: z.string(),
  type: ElementTypeSchema,
  x: z.number(),
  y: z.number(),
  width: z.number().positive().or(z.literal(0)),
  height: z.number().positive().or(z.literal(0)),
  rotation: z.number(),
  opacity: z.number().min(0).max(1),
  zIndex: z.number(),
  locked: z.boolean().optional(),
  visible: z.boolean().optional(),
  style: z.record(z.string(), z.any()).optional(),
  content: z.record(z.string(), z.any()).optional(),
  animation: AnimationConfigSchema.optional(),
  interactions: z.array(InteractionConfigSchema).optional(),
});

export const PageSettingsSchema = z.object({
  background: z.object({
    type: z.enum(['color', 'image', 'gradient']),
    color: z.string().optional(),
    image: z.string().optional(),
    gradient: z.string().optional(),
  }),
});

export const PageSchema = z.object({
  id: z.string(),
  name: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
  settings: PageSettingsSchema,
  elements: z.array(VisualElementSchema),
});

export const ProjectSettingsSchema = z.object({
  responsiveMode: z.enum(['desktop', 'tablet', 'mobile']),
  breakpoints: z.object({
    mobile: z.number().positive(),
    tablet: z.number().positive(),
    desktop: z.number().positive(),
  }),
  globalAudio: z.string().optional(),
  loopAudio: z.boolean().optional(),
});

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  pages: z.array(PageSchema),
  settings: ProjectSettingsSchema,
});
