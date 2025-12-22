'use client'

import React from 'react'
import {
  Copy,
  Check,
  Star,
  RefreshCw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type {
  Output,
  Brief,
  RefinementType,
  VoiceScore,
  VoiceScoreReason,
} from '@/lib/copywriter/types'
import {
  VARIANT_LABELS,
  REFINEMENT_LABELS,
  VOICE_SCORE_REASON_LABELS,
} from '@/lib/copywriter/types'

interface OutputStudioProps {
  outputs: Output[]
  brief: Brief | null
  selectedOutputId: string | null
  onSelectOutput: (id: string) => void
  onRefine: (outputId: string, refinementType: RefinementType) => void
  onScore: (outputId: string, score: VoiceScore) => void
  isRefining: boolean
  refiningOutputId: string | null
}

function VariantCard({
  output,
  isSelected,
  onSelect,
  onRefine,
  onScore,
  isRefining,
  refiningOutputId,
}: {
  output: Output
  isSelected: boolean
  onSelect: () => void
  onRefine: (refinementType: RefinementType) => void
  onScore: (score: VoiceScore) => void
  isRefining: boolean
  refiningOutputId: string | null
}) {
  const [copied, setCopied] = React.useState(false)
  const [showRefinements, setShowRefinements] = React.useState(false)
  const [showScoring, setShowScoring] = React.useState(false)
  const [scoreValue, setScoreValue] = React.useState<number>(output.voiceScore?.score || 0)
  const [selectedReasons, setSelectedReasons] = React.useState<VoiceScoreReason[]>(
    output.voiceScore?.reasons || []
  )
  const [scoreNotes, setScoreNotes] = React.useState(output.voiceScore?.notes || '')

  const isThisRefining = isRefining && refiningOutputId === output.id

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleScoreSubmit = () => {
    onScore({
      score: scoreValue,
      reasons: selectedReasons.length > 0 ? selectedReasons : undefined,
      notes: scoreNotes || undefined,
    })
    setShowScoring(false)
  }

  const toggleReason = (reason: VoiceScoreReason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    )
  }

  const refinementTypes: RefinementType[] = [
    'tighten',
    'add_punch',
    'make_safer',
    'add_proof',
    'add_micro_cta',
  ]

  return (
    <div
      className={`bg-white rounded-xl border-2 transition-colors ${
        isSelected
          ? 'border-primary-500 ring-2 ring-primary-100'
          : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span
            className={`px-2.5 py-1 text-xs font-medium rounded-full ${
              isSelected
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {VARIANT_LABELS[output.variantLabel]}
          </span>
          {output.voiceScore && (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= output.voiceScore!.score
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Copy to clipboard"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
          {!isSelected && (
            <Button size="sm" variant="outline" onClick={onSelect}>
              Select
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-700">
          {output.content}
        </div>
      </div>

      {/* Metadata */}
      <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 flex gap-4">
        <span>Model: {output.metadata.model}</span>
        <span>Tokens: {output.metadata.tokens}</span>
        <span>Latency: {output.metadata.latency}ms</span>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-gray-100 space-y-3">
        {/* Refinement toolbar */}
        <div>
          <button
            onClick={() => setShowRefinements(!showRefinements)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <RefreshCw className="w-4 h-4" />
            Refine
            {showRefinements ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showRefinements && (
            <div className="mt-3 flex flex-wrap gap-2">
              {refinementTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => onRefine(type)}
                  disabled={isThisRefining}
                  className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isThisRefining ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    REFINEMENT_LABELS[type]
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scoring */}
        <div>
          <button
            onClick={() => setShowScoring(!showScoring)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <Star className="w-4 h-4" />
            Score Brand Voice
            {showScoring ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showScoring && (
            <div className="mt-3 space-y-3 p-3 bg-gray-50 rounded-lg">
              {/* Star rating */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Rating
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setScoreValue(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= scoreValue
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300 hover:text-yellow-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Reason tags */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Reason tags (optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(VOICE_SCORE_REASON_LABELS) as VoiceScoreReason[]).map(
                    (reason) => (
                      <button
                        key={reason}
                        onClick={() => toggleReason(reason)}
                        className={`px-2 py-1 text-xs rounded-full transition-colors ${
                          selectedReasons.includes(reason)
                            ? 'bg-primary-100 text-primary-700'
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {VOICE_SCORE_REASON_LABELS[reason]}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">
                  Notes (optional)
                </label>
                <textarea
                  value={scoreNotes}
                  onChange={(e) => setScoreNotes(e.target.value)}
                  placeholder="Any additional feedback..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows={2}
                />
              </div>

              <Button
                size="sm"
                onClick={handleScoreSubmit}
                disabled={scoreValue === 0}
                className="w-full"
              >
                Save Score
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function OutputStudio({
  outputs,
  brief,
  selectedOutputId,
  onSelectOutput,
  onRefine,
  onScore,
  isRefining,
  refiningOutputId,
}: OutputStudioProps) {
  if (outputs.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Output Studio</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Generated variants will appear here
          </p>
        </div>
        <div className="p-12 text-center">
          <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600">No outputs yet</h3>
          <p className="text-sm text-gray-500 mt-1">
            Fill out the brief and click &quot;Generate Variants&quot; to create copy
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Output Studio</h2>
          <p className="text-sm text-gray-500">
            {outputs.length} variant{outputs.length !== 1 ? 's' : ''} generated
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {outputs.map((output) => (
          <VariantCard
            key={output.id}
            output={output}
            isSelected={selectedOutputId === output.id}
            onSelect={() => onSelectOutput(output.id)}
            onRefine={(type) => onRefine(output.id, type)}
            onScore={(score) => onScore(output.id, score)}
            isRefining={isRefining}
            refiningOutputId={refiningOutputId}
          />
        ))}
      </div>
    </div>
  )
}
