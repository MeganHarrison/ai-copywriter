import type { Brief, Angle, Intensity } from '@/lib/copywriter/types'

// Voice rules that define the brand's writing style
export const VOICE_RULES = {
  core: [
    'Write like you talk - conversational, direct, human',
    'Lead with the transformation, not the product',
    'Use specific numbers and results when available',
    'Address objections head-on, never avoid them',
    'Make the reader feel understood, not sold to',
    'Cut the corporate speak - no jargon, no buzzwords',
    'Every sentence must earn its place - ruthless editing',
  ],

  angles: {
    hard_truth: [
      'Challenge the reader\'s comfortable assumptions',
      'Use "uncomfortable truth" framing',
      'Be blunt but not cruel',
      'Back up harsh statements with evidence',
    ],
    dark_humor: [
      'Use wit to make serious points land',
      'Self-deprecating humor works well',
      'Never punch down',
      'Timing matters - humor should reveal truth',
    ],
    story_driven: [
      'Open with a specific moment in time',
      'Use sensory details',
      'Show, don\'t tell',
      'The story must serve the message',
    ],
    high_status: [
      'Speak from experience and expertise',
      'Don\'t need to prove yourself - you know your worth',
      'Calm confidence, never desperate',
      'Take or leave it energy',
    ],
    compassionate: [
      'Lead with empathy and understanding',
      'Acknowledge the struggle',
      'Firm guidance, not condescension',
      'You\'ve been there too',
    ],
    educational: [
      'Break complex ideas into simple steps',
      'Use analogies the reader already understands',
      'Build on what they know',
      'Make them smarter, not more confused',
    ],
    contrarian: [
      'Challenge the conventional wisdom',
      'Back up contrarian views with evidence',
      'Acknowledge what the mainstream gets right',
      'Don\'t be contrarian just to be different',
    ],
  } as Record<Angle, string[]>,

  intensities: {
    polished: [
      'Professional but still human',
      'No profanity',
      'Suitable for all audiences',
      'Clean but not boring',
    ],
    direct: [
      'Straight talk, no fluff',
      'Occasional mild emphasis words allowed',
      'Get to the point fast',
      'Conversational but focused',
    ],
    full_cavallini: [
      'Gloves off, no filter',
      'Profanity is allowed when it serves the message',
      'Maximum authenticity',
      'Say what others are thinking',
    ],
  } as Record<Intensity, string[]>,
}

export function getVoiceRulesForBrief(brief: Brief): string[] {
  const rules: string[] = [...VOICE_RULES.core]

  if (VOICE_RULES.angles[brief.angle]) {
    rules.push(...VOICE_RULES.angles[brief.angle])
  }

  if (VOICE_RULES.intensities[brief.intensity]) {
    rules.push(...VOICE_RULES.intensities[brief.intensity])
  }

  return rules
}

export function formatVoiceRules(rules: string[]): string {
  return rules.map((rule, i) => `${i + 1}. ${rule}`).join('\n')
}
