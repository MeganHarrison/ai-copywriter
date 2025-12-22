'use client'

import React from 'react'
import Link from 'next/link'
import { CopywriterLayout } from '@/components/copywriter/CopywriterLayout'
import { getDrafts, deleteDraft } from '@/lib/copywriter/storage'
import type { Draft, CopyType, Angle, Intensity } from '@/lib/copywriter/types'
import {
  COPY_TYPE_LABELS,
  ANGLE_LABELS,
  INTENSITY_LABELS,
} from '@/lib/copywriter/types'
import { Button } from '@/components/ui/button'
import { FileText, Trash2, ExternalLink, Filter, X } from 'lucide-react'

export default function HistoryPage() {
  const [drafts, setDrafts] = React.useState<Draft[]>([])
  const [filters, setFilters] = React.useState<{
    copyType?: CopyType
    angle?: Angle
    intensity?: Intensity
  }>({})
  const [showFilters, setShowFilters] = React.useState(false)

  React.useEffect(() => {
    setDrafts(getDrafts())
  }, [])

  const handleDelete = (draftId: string) => {
    if (confirm('Are you sure you want to delete this draft?')) {
      deleteDraft(draftId)
      setDrafts(getDrafts())
    }
  }

  const filteredDrafts = drafts.filter((draft) => {
    if (filters.copyType && draft.brief.copyType !== filters.copyType) return false
    if (filters.angle && draft.brief.angle !== filters.angle) return false
    if (filters.intensity && draft.brief.intensity !== filters.intensity) return false
    return true
  })

  const hasActiveFilters =
    filters.copyType || filters.angle || filters.intensity

  const clearFilters = () => {
    setFilters({})
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <CopywriterLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-gray-500">
              {filteredDrafts.length} draft{filteredDrafts.length !== 1 ? 's' : ''} saved
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={hasActiveFilters ? 'border-primary-500' : ''}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary-100 text-primary-700 rounded-full">
                {Object.values(filters).filter(Boolean).length}
              </span>
            )}
          </Button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mb-6 p-4 bg-white rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-900">Filter Drafts</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                  Copy Type
                </label>
                <select
                  value={filters.copyType || ''}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      copyType: (e.target.value as CopyType) || undefined,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All types</option>
                  {(Object.keys(COPY_TYPE_LABELS) as CopyType[]).map((type) => (
                    <option key={type} value={type}>
                      {COPY_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                  Angle
                </label>
                <select
                  value={filters.angle || ''}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      angle: (e.target.value as Angle) || undefined,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All angles</option>
                  {(Object.keys(ANGLE_LABELS) as Angle[]).map((angle) => (
                    <option key={angle} value={angle}>
                      {ANGLE_LABELS[angle]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                  Intensity
                </label>
                <select
                  value={filters.intensity || ''}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      intensity: (e.target.value as Intensity) || undefined,
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All intensities</option>
                  {(Object.keys(INTENSITY_LABELS) as Intensity[]).map((intensity) => (
                    <option key={intensity} value={intensity}>
                      {INTENSITY_LABELS[intensity]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Drafts List */}
        {filteredDrafts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600">
              {drafts.length === 0
                ? 'No drafts yet'
                : 'No drafts match your filters'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {drafts.length === 0
                ? 'Generate some copy to see your drafts here'
                : 'Try adjusting your filters'}
            </p>
            {drafts.length === 0 && (
              <Button asChild className="mt-4">
                <Link href="/copywriter">Create your first draft</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDrafts.map((draft) => (
              <div
                key={draft.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                        {COPY_TYPE_LABELS[draft.brief.copyType]}
                      </span>
                      <span className="px-2 py-0.5 text-xs font-medium bg-primary-50 text-primary-700 rounded-full">
                        {ANGLE_LABELS[draft.brief.angle]}
                      </span>
                      <span className="text-xs text-gray-500">
                        {draft.outputs.length} output{draft.outputs.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 truncate">
                      {draft.brief.offer.name || 'Untitled Draft'}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                      {draft.brief.offer.corePromise || draft.brief.audience}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      Created {formatDate(draft.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/copywriter?draft=${draft.id}`}>
                        <ExternalLink className="w-4 h-4 mr-1.5" />
                        Open
                      </Link>
                    </Button>
                    <button
                      onClick={() => handleDelete(draft.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete draft"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CopywriterLayout>
  )
}
