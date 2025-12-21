import type { Brief, VariantLabel, RefinementType, Angle, Intensity } from '@/lib/copywriter/types'
import {
  COPY_TYPE_LABELS,
  ANGLE_LABELS,
  INTENSITY_LABELS,
  GOAL_LABELS,
  CTA_STYLE_LABELS,
  LENGTH_LABELS,
  VARIANT_LABELS,
  REFINEMENT_LABELS,
} from '@/lib/copywriter/types'
import { getVoiceRulesForBrief, formatVoiceRules } from './voice'

export function buildSystemPrompt(brief: Brief): string {
  const voiceRules = getVoiceRulesForBrief(brief)

  return `You are an elite direct response copywriter. Your job is to write copy that converts.

## Voice Rules (FOLLOW THESE EXACTLY)
${formatVoiceRules(voiceRules)}

## Banned Patterns
- Never use: "In today's fast-paced world", "unlock your potential", "game-changer", "revolutionary"
- Never use: "Are you tired of...", "Imagine if...", or other cliché openings
- Never use: Generic superlatives like "amazing", "incredible", "life-changing" without proof
- Never use: Passive voice when active voice works
${brief.advanced?.bannedWords ? `- Also banned: ${brief.advanced.bannedWords}` : ''}

## Output Format
- Return ONLY the copy text
- No explanations, no meta-commentary
- No markdown formatting unless specifically requested
${brief.advanced?.allowEmojis === false ? '- NO EMOJIS' : ''}`
}

export function buildBriefContext(brief: Brief): string {
  const parts: string[] = []

  parts.push(`## Copy Type: ${COPY_TYPE_LABELS[brief.copyType]}`)
  parts.push(`## Angle: ${ANGLE_LABELS[brief.angle]}`)
  parts.push(`## Intensity: ${INTENSITY_LABELS[brief.intensity]}`)
  parts.push(`## Goal: ${GOAL_LABELS[brief.goal]}`)
  parts.push(`## Target Audience: ${brief.audience}`)

  parts.push(`## Offer Details:
- Name: ${brief.offer.name}
${brief.offer.price ? `- Price: ${brief.offer.price}` : ''}
${brief.offer.deadline ? `- Urgency/Deadline: ${brief.offer.deadline}` : ''}
- Core Promise: ${brief.offer.corePromise}`)

  if (brief.proof) {
    parts.push(`## Proof/Results to Include: ${brief.proof}`)
  }

  parts.push(`## CTA Style: ${CTA_STYLE_LABELS[brief.ctaStyle]}`)

  if (brief.length) {
    parts.push(`## Length: ${LENGTH_LABELS[brief.length]}`)
  }

  return parts.join('\n\n')
}

export function buildGenerationPrompt(brief: Brief, variant: VariantLabel): string {
  const variantInstructions: Record<VariantLabel, string> = {
    on_brand: 'Write the most on-brand version that perfectly balances all the voice rules.',
    aggressive: 'Write a more aggressive version. Push harder, be bolder, more confrontational.',
    story_driven: 'Write a version that leads with story. Open with a specific moment or scene.',
    concise: 'Write the most concise version possible. Every word must earn its place. Cut ruthlessly.',
  }

  return `${buildBriefContext(brief)}

## Variant Instructions
${variantInstructions[variant]}
Target variant: ${VARIANT_LABELS[variant]}

Write the copy now.`
}

export function buildRefinementPrompt(
  content: string,
  refinementType: RefinementType,
  brief: Brief,
  newAngle?: Angle,
  newIntensity?: Intensity
): string {
  const refinementInstructions: Record<RefinementType, string> = {
    tighten: 'Reduce the length by approximately 20%. Keep all key points but cut unnecessary words and phrases.',
    add_punch: 'Make this copy hit harder. Add more power words, sharper language, more impactful phrasing.',
    make_safer: 'Remove any profanity or potentially offensive language while keeping the message strong.',
    add_proof: `Add more social proof, results, or credibility indicators. Use these if available: ${brief.proof || 'general results and transformations'}`,
    add_micro_cta: 'Add a small question-based call to action that creates a micro-commitment from the reader.',
    rewrite_angle: `Completely rewrite this copy using the ${newAngle ? ANGLE_LABELS[newAngle] : 'a different'} angle while keeping the core message.`,
    rewrite_intensity: `Completely rewrite this copy at the ${newIntensity ? INTENSITY_LABELS[newIntensity] : 'a different'} intensity level.`,
  }

  return `## Original Copy
${content}

## Refinement Task: ${REFINEMENT_LABELS[refinementType]}
${refinementInstructions[refinementType]}

## Context (for reference)
${buildBriefContext(brief)}

Write the refined copy now. Return ONLY the refined copy, no explanations.`
}

export function buildExplanationPrompt(content: string, brief: Brief): string {
  return `Analyze this copy and explain why it works (or doesn't) in 2-3 sentences:

## Copy
${content}

## Context
${buildBriefContext(brief)}

Focus on:
- Hook strength
- Proof usage
- CTA effectiveness
- Voice alignment

Keep it brief and actionable.`
}
