'use client'

import React from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, ChevronUp, RotateCcw, Save, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  BriefSchema,
  Brief,
  COPY_TYPE_LABELS,
  ANGLE_LABELS,
  INTENSITY_LABELS,
  GOAL_LABELS,
  CTA_STYLE_LABELS,
  LENGTH_LABELS,
  COPY_TYPES_WITH_LENGTH,
  CopyType,
  Angle,
  Intensity,
  Goal,
  CTAStyle,
  Length,
} from '@/lib/copywriter/types'
import { saveCurrentBrief, getCurrentBrief, clearCurrentBrief } from '@/lib/copywriter/storage'

interface BriefBuilderProps {
  onGenerate: (brief: Brief) => void
  onSaveDraft: (brief: Brief) => void
  isGenerating: boolean
  initialBrief?: Partial<Brief>
}

const DEFAULT_BRIEF: Partial<Brief> = {
  copyType: 'email',
  angle: 'hard_truth',
  intensity: 'direct',
  goal: 'convert',
  audience: '',
  offer: {
    name: '',
    price: '',
    deadline: '',
    corePromise: '',
  },
  proof: '',
  ctaStyle: 'directive',
  length: 'medium',
  advanced: {
    allowEmojis: true,
    bannedWords: '',
  },
}

function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  labels,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly T[]
  labels: Record<T, string>
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
    </div>
  )
}

export function BriefBuilder({
  onGenerate,
  onSaveDraft,
  isGenerating,
  initialBrief,
}: BriefBuilderProps) {
  const [showAdvanced, setShowAdvanced] = React.useState(false)

  const savedBrief = React.useMemo(() => {
    if (typeof window !== 'undefined') {
      return getCurrentBrief()
    }
    return null
  }, [])

  const form = useForm<Brief>({
    resolver: zodResolver(BriefSchema),
    defaultValues: {
      ...DEFAULT_BRIEF,
      ...savedBrief,
      ...initialBrief,
    } as Brief,
  })

  const { watch, control, handleSubmit, reset, formState } = form
  const copyType = watch('copyType')
  const showLength = COPY_TYPES_WITH_LENGTH.includes(copyType)

  // Autosave to localStorage
  React.useEffect(() => {
    const subscription = watch((value) => {
      saveCurrentBrief(value as Partial<Brief>)
    })
    return () => subscription.unsubscribe()
  }, [watch])

  const handleReset = () => {
    reset(DEFAULT_BRIEF as Brief)
    clearCurrentBrief()
  }

  const handleGenerateSubmit = handleSubmit((data) => {
    onGenerate(data)
  })

  const handleSaveSubmit = handleSubmit((data) => {
    onSaveDraft(data)
  })

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Brief Builder</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Define your copy requirements
        </p>
      </div>

      <form className="p-4 space-y-5">
        {/* Copy Type */}
        <Controller
          name="copyType"
          control={control}
          render={({ field }) => (
            <SelectField
              label="Copy Type"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(COPY_TYPE_LABELS) as CopyType[]}
              labels={COPY_TYPE_LABELS}
            />
          )}
        />

        {/* Angle */}
        <Controller
          name="angle"
          control={control}
          render={({ field }) => (
            <SelectField
              label="Angle / Persona Lens"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(ANGLE_LABELS) as Angle[]}
              labels={ANGLE_LABELS}
            />
          )}
        />

        {/* Intensity */}
        <Controller
          name="intensity"
          control={control}
          render={({ field }) => (
            <SelectField
              label="Intensity"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(INTENSITY_LABELS) as Intensity[]}
              labels={INTENSITY_LABELS}
            />
          )}
        />

        {/* Goal */}
        <Controller
          name="goal"
          control={control}
          render={({ field }) => (
            <SelectField
              label="Primary Goal"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(GOAL_LABELS) as Goal[]}
              labels={GOAL_LABELS}
            />
          )}
        />

        {/* Audience */}
        <Controller
          name="audience"
          control={control}
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Target Audience
              </label>
              <Input
                {...field}
                placeholder="e.g., Overwhelmed business owners aged 35-50..."
              />
              {formState.errors.audience && (
                <p className="text-sm text-red-500">
                  {formState.errors.audience.message}
                </p>
              )}
            </div>
          )}
        />

        {/* Offer Section */}
        <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-900">Offer Details</h3>

          <Controller
            name="offer.name"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm text-gray-600">Offer Name</label>
                <Input {...field} placeholder="e.g., 90-Day Business Accelerator" />
              </div>
            )}
          />

          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="offer.price"
              control={control}
              render={({ field }) => (
                <div className="space-y-1.5">
                  <label className="text-sm text-gray-600">Price</label>
                  <Input {...field} placeholder="e.g., $2,997" />
                </div>
              )}
            />

            <Controller
              name="offer.deadline"
              control={control}
              render={({ field }) => (
                <div className="space-y-1.5">
                  <label className="text-sm text-gray-600">Deadline</label>
                  <Input {...field} placeholder="e.g., Friday at midnight" />
                </div>
              )}
            />
          </div>

          <Controller
            name="offer.corePromise"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm text-gray-600">Core Promise</label>
                <Textarea
                  {...field}
                  placeholder="What transformation or outcome will they get?"
                  rows={2}
                />
              </div>
            )}
          />
        </div>

        {/* Proof */}
        <Controller
          name="proof"
          control={control}
          render={({ field }) => (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Proof / Results
              </label>
              <Textarea
                {...field}
                placeholder="Client results, stats, testimonials, case studies..."
                rows={3}
              />
            </div>
          )}
        />

        {/* CTA Style */}
        <Controller
          name="ctaStyle"
          control={control}
          render={({ field }) => (
            <SelectField
              label="CTA Style"
              value={field.value}
              onChange={field.onChange}
              options={Object.keys(CTA_STYLE_LABELS) as CTAStyle[]}
              labels={CTA_STYLE_LABELS}
            />
          )}
        />

        {/* Length (conditional) */}
        {showLength && (
          <Controller
            name="length"
            control={control}
            render={({ field }) => (
              <SelectField
                label="Length"
                value={field.value || 'medium'}
                onChange={field.onChange}
                options={Object.keys(LENGTH_LABELS) as Length[]}
                labels={LENGTH_LABELS}
              />
            )}
          />
        )}

        {/* Advanced Settings */}
        <div className="border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
            Advanced Settings
          </button>

          {showAdvanced && (
            <div className="mt-4 space-y-4 p-4 bg-gray-50 rounded-lg">
              <Controller
                name="advanced.modelOverride"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <label className="text-sm text-gray-600">Model Override</label>
                    <Input
                      {...field}
                      placeholder="e.g., gpt-4o-mini (leave empty for default)"
                    />
                  </div>
                )}
              />

              <Controller
                name="advanced.temperatureOverride"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <label className="text-sm text-gray-600">
                      Temperature Override (0-2)
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={2}
                      step={0.1}
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseFloat(e.target.value) : undefined
                        )
                      }
                      placeholder="0.7"
                    />
                  </div>
                )}
              />

              <Controller
                name="advanced.allowEmojis"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="allowEmojis"
                      checked={field.value}
                      onChange={field.onChange}
                      className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <label htmlFor="allowEmojis" className="text-sm text-gray-600">
                      Allow Emojis
                    </label>
                  </div>
                )}
              />

              <Controller
                name="advanced.bannedWords"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1.5">
                    <label className="text-sm text-gray-600">Banned Words</label>
                    <Input
                      {...field}
                      placeholder="comma, separated, words"
                    />
                  </div>
                )}
              />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-4 border-t border-gray-200">
          <Button
            type="button"
            onClick={handleGenerateSubmit}
            disabled={isGenerating}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Generate Variants'}
          </Button>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveSubmit}
              className="flex-1"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="flex-1"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
