'use client'

import type { Draft, Brief, Output } from './types'

const STORAGE_KEYS = {
  DRAFTS: 'copywriter_drafts',
  CURRENT_BRIEF: 'copywriter_current_brief',
  SETTINGS: 'copywriter_settings',
} as const

// Draft Management
export function getDrafts(): Draft[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.DRAFTS)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveDraft(draft: Draft): void {
  if (typeof window === 'undefined') return

  const drafts = getDrafts()
  const existingIndex = drafts.findIndex((d) => d.id === draft.id)

  if (existingIndex >= 0) {
    drafts[existingIndex] = { ...draft, updatedAt: new Date().toISOString() }
  } else {
    drafts.unshift(draft)
  }

  localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts))
}

export function deleteDraft(draftId: string): void {
  if (typeof window === 'undefined') return

  const drafts = getDrafts().filter((d) => d.id !== draftId)
  localStorage.setItem(STORAGE_KEYS.DRAFTS, JSON.stringify(drafts))
}

export function getDraft(draftId: string): Draft | null {
  return getDrafts().find((d) => d.id === draftId) || null
}

export function createDraft(brief: Brief, outputs: Output[] = []): Draft {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    brief,
    outputs,
    selectedOutputId: outputs[0]?.id,
  }
}

// Current Brief (autosave)
export function getCurrentBrief(): Partial<Brief> | null {
  if (typeof window === 'undefined') return null

  try {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_BRIEF)
    return data ? JSON.parse(data) : null
  } catch {
    return null
  }
}

export function saveCurrentBrief(brief: Partial<Brief>): void {
  if (typeof window === 'undefined') return

  localStorage.setItem(STORAGE_KEYS.CURRENT_BRIEF, JSON.stringify(brief))
}

export function clearCurrentBrief(): void {
  if (typeof window === 'undefined') return

  localStorage.removeItem(STORAGE_KEYS.CURRENT_BRIEF)
}

// Settings
export interface CopywriterSettings {
  defaultModel?: string
  defaultTemperature?: number
  defaultAllowEmojis?: boolean
}

export function getSettings(): CopywriterSettings {
  if (typeof window === 'undefined') return {}

  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

export function saveSettings(settings: CopywriterSettings): void {
  if (typeof window === 'undefined') return

  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
}

// Update output score in draft
export function updateOutputScore(
  draftId: string,
  outputId: string,
  score: Output['voiceScore']
): void {
  const draft = getDraft(draftId)
  if (!draft) return

  const updatedOutputs = draft.outputs.map((output) =>
    output.id === outputId ? { ...output, voiceScore: score } : output
  )

  saveDraft({ ...draft, outputs: updatedOutputs })
}
