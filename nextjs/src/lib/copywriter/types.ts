import { z } from 'zod'

// Copy Types
export const CopyTypeSchema = z.enum([
  'email',
  'instagram_post',
  'reel_script',
  'website_copy',
  'blog_post',
  'headline',
  'ad',
  'sms',
  'objection_crusher',
  'testimonial_rewrite',
  'case_study',
])

export type CopyType = z.infer<typeof CopyTypeSchema>

export const COPY_TYPE_LABELS: Record<CopyType, string> = {
  email: 'Email',
  instagram_post: 'Instagram Post',
  reel_script: 'Reel Script',
  website_copy: 'Website Copy',
  blog_post: 'Blog Post',
  headline: 'Headline',
  ad: 'Ad',
  sms: 'SMS',
  objection_crusher: 'Objection Crusher',
  testimonial_rewrite: 'Testimonial Rewrite',
  case_study: 'Case Study',
}

// Angle / Persona Lens
export const AngleSchema = z.enum([
  'hard_truth',
  'dark_humor',
  'story_driven',
  'high_status',
  'compassionate',
  'educational',
  'contrarian',
])

export type Angle = z.infer<typeof AngleSchema>

export const ANGLE_LABELS: Record<Angle, string> = {
  hard_truth: 'Hard Truth / Tough Love',
  dark_humor: 'Dark Humor / Satire',
  story_driven: 'Story-Driven',
  high_status: 'High-Status Authority',
  compassionate: 'Compassionate but Firm',
  educational: 'Educational',
  contrarian: 'Contrarian',
}

// Intensity
export const IntensitySchema = z.enum([
  'polished',
  'direct',
  'full_cavallini',
])

export type Intensity = z.infer<typeof IntensitySchema>

export const INTENSITY_LABELS: Record<Intensity, string> = {
  polished: 'Polished (brand-safe, no profanity)',
  direct: 'Direct',
  full_cavallini: 'Full Cavallini Mode (blunt, aggressive, profanity allowed)',
}

// Primary Goal
export const GoalSchema = z.enum([
  'educate',
  'convert',
  're_engage',
  'announce',
  'handle_objections',
])

export type Goal = z.infer<typeof GoalSchema>

export const GOAL_LABELS: Record<Goal, string> = {
  educate: 'Educate',
  convert: 'Convert',
  're_engage': 'Re-engage',
  announce: 'Announce',
  handle_objections: 'Handle Objections',
}

// CTA Style
export const CTAStyleSchema = z.enum([
  'question',
  'directive',
  'link_drop',
  'dm_prompt',
  'comment_prompt',
])

export type CTAStyle = z.infer<typeof CTAStyleSchema>

export const CTA_STYLE_LABELS: Record<CTAStyle, string> = {
  question: 'Question',
  directive: 'Directive',
  link_drop: 'Link Drop',
  dm_prompt: 'DM Prompt',
  comment_prompt: 'Comment Prompt',
}

// Length options (conditional)
export const LengthSchema = z.enum([
  'short',
  'medium',
  'long',
])

export type Length = z.infer<typeof LengthSchema>

export const LENGTH_LABELS: Record<Length, string> = {
  short: 'Short',
  medium: 'Medium',
  long: 'Long',
}

// Copy types that support length selection
export const COPY_TYPES_WITH_LENGTH: CopyType[] = [
  'instagram_post',
  'email',
  'ad',
  'reel_script',
]

// Offer Schema
export const OfferSchema = z.object({
  name: z.string().min(1, 'Offer name is required'),
  price: z.string().optional(),
  deadline: z.string().optional(),
  corePromise: z.string().min(1, 'Core promise is required'),
})

export type Offer = z.infer<typeof OfferSchema>

// Advanced Settings
export const AdvancedSettingsSchema = z.object({
  modelOverride: z.string().optional(),
  temperatureOverride: z.number().min(0).max(2).optional(),
  allowEmojis: z.boolean().default(true),
  bannedWords: z.string().optional(),
})

export type AdvancedSettings = z.infer<typeof AdvancedSettingsSchema>

// Brief Schema
export const BriefSchema = z.object({
  copyType: CopyTypeSchema,
  angle: AngleSchema,
  intensity: IntensitySchema,
  goal: GoalSchema,
  audience: z.string().min(1, 'Audience is required'),
  offer: OfferSchema,
  proof: z.string().optional(),
  ctaStyle: CTAStyleSchema,
  length: LengthSchema.optional(),
  advanced: AdvancedSettingsSchema.optional(),
})

export type Brief = z.infer<typeof BriefSchema>

// Voice Score Reason Tags
export const VoiceScoreReasonSchema = z.enum([
  'too_generic',
  'too_long',
  'not_punchy',
  'too_soft',
  'too_salesy',
  'needs_proof',
  'weak_cta',
])

export type VoiceScoreReason = z.infer<typeof VoiceScoreReasonSchema>

export const VOICE_SCORE_REASON_LABELS: Record<VoiceScoreReason, string> = {
  too_generic: 'Too generic',
  too_long: 'Too long',
  not_punchy: 'Not punchy',
  too_soft: 'Too soft',
  too_salesy: 'Too salesy',
  needs_proof: 'Needs proof',
  weak_cta: 'Weak CTA',
}

// Voice Score
export const VoiceScoreSchema = z.object({
  score: z.number().min(1).max(5),
  reasons: z.array(VoiceScoreReasonSchema).optional(),
  notes: z.string().optional(),
})

export type VoiceScore = z.infer<typeof VoiceScoreSchema>

// Variant Labels
export const VariantLabelSchema = z.enum([
  'on_brand',
  'aggressive',
  'story_driven',
  'concise',
])

export type VariantLabel = z.infer<typeof VariantLabelSchema>

export const VARIANT_LABELS: Record<VariantLabel, string> = {
  on_brand: 'Most On-Brand',
  aggressive: 'More Aggressive',
  story_driven: 'More Story-Driven',
  concise: 'More Concise',
}

// Output (generated copy)
export const OutputSchema = z.object({
  id: z.string(),
  variantLabel: VariantLabelSchema,
  content: z.string(),
  metadata: z.object({
    model: z.string(),
    tokens: z.number(),
    latency: z.number(),
    temperature: z.number(),
  }),
  voiceScore: VoiceScoreSchema.optional(),
  createdAt: z.string(),
})

export type Output = z.infer<typeof OutputSchema>

// Draft
export const DraftSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  brief: BriefSchema,
  outputs: z.array(OutputSchema),
  selectedOutputId: z.string().optional(),
})

export type Draft = z.infer<typeof DraftSchema>

// Refinement Types
export const RefinementTypeSchema = z.enum([
  'tighten',
  'add_punch',
  'make_safer',
  'add_proof',
  'add_micro_cta',
  'rewrite_angle',
  'rewrite_intensity',
])

export type RefinementType = z.infer<typeof RefinementTypeSchema>

export const REFINEMENT_LABELS: Record<RefinementType, string> = {
  tighten: 'Tighten (-20%)',
  add_punch: 'Add Punch',
  make_safer: 'Make Safer (remove profanity)',
  add_proof: 'Add Proof',
  add_micro_cta: 'Add Micro-CTA Question',
  rewrite_angle: 'Rewrite with Different Angle',
  rewrite_intensity: 'Rewrite with Different Intensity',
}

// API Request/Response Types
export const GenerateRequestSchema = z.object({
  brief: BriefSchema,
})

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>

export const GenerateResponseSchema = z.object({
  outputs: z.array(OutputSchema),
  metadata: z.object({
    totalTokens: z.number(),
    totalLatency: z.number(),
    model: z.string(),
  }),
})

export type GenerateResponse = z.infer<typeof GenerateResponseSchema>

export const RefineRequestSchema = z.object({
  content: z.string(),
  refinementType: RefinementTypeSchema,
  brief: BriefSchema,
  newAngle: AngleSchema.optional(),
  newIntensity: IntensitySchema.optional(),
})

export type RefineRequest = z.infer<typeof RefineRequestSchema>

export const RefineResponseSchema = z.object({
  content: z.string(),
  metadata: z.object({
    model: z.string(),
    tokens: z.number(),
    latency: z.number(),
    temperature: z.number(),
  }),
})

export type RefineResponse = z.infer<typeof RefineResponseSchema>

export const ScoreRequestSchema = z.object({
  outputId: z.string(),
  score: VoiceScoreSchema,
})

export type ScoreRequest = z.infer<typeof ScoreRequestSchema>
