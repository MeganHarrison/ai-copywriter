'use client'

import React from 'react'
import { CopywriterLayout } from '@/components/copywriter/CopywriterLayout'
import { BriefBuilder } from '@/components/copywriter/BriefBuilder'
import { OutputStudio } from '@/components/copywriter/OutputStudio'
import { ContextDrawer, ContextDrawerToggle } from '@/components/copywriter/ContextDrawer'
import {
  createDraft,
  saveDraft,
  updateOutputScore,
  getDraft,
} from '@/lib/copywriter/storage'
import type {
  Brief,
  Output,
  RefinementType,
  VoiceScore,
  GenerateResponse,
  RefineResponse,
} from '@/lib/copywriter/types'

export default function CopywriterPage() {
  const [brief, setBrief] = React.useState<Brief | null>(null)
  const [outputs, setOutputs] = React.useState<Output[]>([])
  const [selectedOutputId, setSelectedOutputId] = React.useState<string | null>(null)
  const [draftId, setDraftId] = React.useState<string | null>(null)
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [isRefining, setIsRefining] = React.useState(false)
  const [refiningOutputId, setRefiningOutputId] = React.useState<string | null>(null)
  const [contextOpen, setContextOpen] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const selectedOutput = outputs.find((o) => o.id === selectedOutputId) || null

  const handleGenerate = async (newBrief: Brief) => {
    setError(null)
    setIsGenerating(true)
    setBrief(newBrief)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief: newBrief }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to generate copy')
      }

      const data: GenerateResponse = await response.json()

      setOutputs(data.outputs)
      setSelectedOutputId(data.outputs[0]?.id || null)

      // Save as draft
      const draft = createDraft(newBrief, data.outputs)
      saveDraft(draft)
      setDraftId(draft.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSaveDraft = (newBrief: Brief) => {
    setBrief(newBrief)
    const draft = createDraft(newBrief, outputs)
    saveDraft(draft)
    setDraftId(draft.id)
  }

  const handleRefine = async (outputId: string, refinementType: RefinementType) => {
    if (!brief) return

    const output = outputs.find((o) => o.id === outputId)
    if (!output) return

    setIsRefining(true)
    setRefiningOutputId(outputId)
    setError(null)

    try {
      const response = await fetch('/api/ai/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: output.content,
          refinementType,
          brief,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to refine copy')
      }

      const data: RefineResponse = await response.json()

      // Create a new output with the refined content
      const refinedOutput: Output = {
        id: crypto.randomUUID(),
        variantLabel: output.variantLabel,
        content: data.content,
        metadata: data.metadata,
        createdAt: new Date().toISOString(),
      }

      // Add the refined output after the original
      const outputIndex = outputs.findIndex((o) => o.id === outputId)
      const newOutputs = [
        ...outputs.slice(0, outputIndex + 1),
        refinedOutput,
        ...outputs.slice(outputIndex + 1),
      ]

      setOutputs(newOutputs)
      setSelectedOutputId(refinedOutput.id)

      // Update draft if exists
      if (draftId) {
        const draft = getDraft(draftId)
        if (draft) {
          saveDraft({ ...draft, outputs: newOutputs })
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsRefining(false)
      setRefiningOutputId(null)
    }
  }

  const handleScore = async (outputId: string, score: VoiceScore) => {
    // Update local state
    setOutputs((prev) =>
      prev.map((o) => (o.id === outputId ? { ...o, voiceScore: score } : o))
    )

    // Persist to storage
    if (draftId) {
      updateOutputScore(draftId, outputId, score)
    }

    // Call API (for future DB persistence)
    try {
      await fetch('/api/ai/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ outputId, score }),
      })
    } catch {
      // Silently fail - score is already saved locally
    }
  }

  return (
    <CopywriterLayout>
      <div className="flex gap-6">
        {/* Left Column - Brief Builder */}
        <div className="w-full lg:w-[400px] flex-shrink-0">
          <BriefBuilder
            onGenerate={handleGenerate}
            onSaveDraft={handleSaveDraft}
            isGenerating={isGenerating}
          />
        </div>

        {/* Right Column - Output Studio */}
        <div className="flex-1 min-w-0">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {isGenerating ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
              <div className="animate-spin w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600">
                Generating variants...
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Creating 4 unique copy variants based on your brief
              </p>
            </div>
          ) : (
            <OutputStudio
              outputs={outputs}
              brief={brief}
              selectedOutputId={selectedOutputId}
              onSelectOutput={setSelectedOutputId}
              onRefine={handleRefine}
              onScore={handleScore}
              isRefining={isRefining}
              refiningOutputId={refiningOutputId}
            />
          )}
        </div>
      </div>

      {/* Context Drawer */}
      <ContextDrawerToggle onClick={() => setContextOpen(true)} />
      <ContextDrawer
        isOpen={contextOpen}
        onClose={() => setContextOpen(false)}
        brief={brief}
        selectedOutput={selectedOutput}
      />
    </CopywriterLayout>
  )
}
