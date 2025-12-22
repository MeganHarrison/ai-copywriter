'use client'

import React from 'react'
import { X, ChevronRight, BookOpen, Lightbulb, Settings, FileText } from 'lucide-react'
import { getVoiceRulesForBrief } from '@/lib/ai/voice'
import type { Brief, Output } from '@/lib/copywriter/types'

interface ContextDrawerProps {
  isOpen: boolean
  onClose: () => void
  brief: Brief | null
  selectedOutput: Output | null
}

type Tab = 'voice' | 'proof' | 'settings' | 'why'

export function ContextDrawer({
  isOpen,
  onClose,
  brief,
  selectedOutput,
}: ContextDrawerProps) {
  const [activeTab, setActiveTab] = React.useState<Tab>('voice')

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'voice', label: 'Voice Rules', icon: BookOpen },
    { id: 'proof', label: 'Proof Used', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'why', label: 'Why This Works', icon: Lightbulb },
  ]

  const voiceRules = brief ? getVoiceRulesForBrief(brief) : []

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-80 bg-white border-l border-gray-200 shadow-xl transform transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Context</h3>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-3 py-3 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4 mx-auto mb-1" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'voice' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Voice rules applied to this generation:
                </p>
                {voiceRules.length > 0 ? (
                  <ul className="space-y-2">
                    {voiceRules.map((rule, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-gray-700"
                      >
                        <ChevronRight className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                        {rule}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    No brief loaded. Fill out the brief to see voice rules.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'proof' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Proof and swipe content used:
                </p>
                {brief?.proof ? (
                  <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                    {brief.proof}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    No proof provided in the brief.
                  </p>
                )}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Swipe file integration coming in v2
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                    Generation Settings
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Model</span>
                      <span className="font-medium text-gray-900">
                        {selectedOutput?.metadata.model || brief?.advanced?.modelOverride || 'gpt-4o'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Temperature</span>
                      <span className="font-medium text-gray-900">
                        {selectedOutput?.metadata.temperature || brief?.advanced?.temperatureOverride || '0.7'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tokens Used</span>
                      <span className="font-medium text-gray-900">
                        {selectedOutput?.metadata.tokens || '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Allow Emojis</span>
                      <span className="font-medium text-gray-900">
                        {brief?.advanced?.allowEmojis !== false ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
                {brief?.advanced?.bannedWords && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                      Banned Words
                    </p>
                    <p className="text-sm text-gray-700">{brief.advanced.bannedWords}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'why' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  AI analysis of why this copy works:
                </p>
                {selectedOutput ? (
                  <div className="p-3 bg-primary-50 rounded-lg text-sm text-gray-700">
                    <p className="font-medium text-primary-900 mb-2">Analysis</p>
                    <p>
                      This copy uses a {brief?.angle} angle with {brief?.intensity} intensity,
                      targeting {brief?.goal} as the primary goal. The {brief?.ctaStyle} CTA style
                      creates clear direction for the reader.
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      Full AI explanation coming in v2
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 italic">
                    Select an output to see why it works.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

// Toggle button for opening the drawer
export function ContextDrawerToggle({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed right-0 top-1/2 -translate-y-1/2 z-30 px-2 py-4 bg-white border border-r-0 border-gray-200 rounded-l-lg shadow-sm hover:bg-gray-50 transition-colors"
    >
      <span className="text-xs font-medium text-gray-600 writing-mode-vertical">
        Context
      </span>
    </button>
  )
}
