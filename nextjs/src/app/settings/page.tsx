'use client'

import React from 'react'
import { CopywriterLayout } from '@/components/copywriter/CopywriterLayout'
import { getSettings, saveSettings, CopywriterSettings } from '@/lib/copywriter/storage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Save, Check } from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = React.useState<CopywriterSettings>({})
  const [saved, setSaved] = React.useState(false)

  React.useEffect(() => {
    setSettings(getSettings())
  }, [])

  const handleSave = () => {
    saveSettings(settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <CopywriterLayout>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Default Settings</h2>
            <p className="text-sm text-gray-500 mt-1">
              Configure default values for the copywriter tool
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Default Model */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Default Model
              </label>
              <Input
                value={settings.defaultModel || ''}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultModel: e.target.value || undefined,
                  }))
                }
                placeholder="gpt-4o (leave empty for default)"
              />
              <p className="text-xs text-gray-500">
                The OpenAI model to use for generation. Leave empty for default (gpt-4o).
              </p>
            </div>

            {/* Default Temperature */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Default Temperature
              </label>
              <Input
                type="number"
                min={0}
                max={2}
                step={0.1}
                value={settings.defaultTemperature ?? ''}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultTemperature: e.target.value
                      ? parseFloat(e.target.value)
                      : undefined,
                  }))
                }
                placeholder="0.7 (leave empty for default)"
              />
              <p className="text-xs text-gray-500">
                Controls creativity. Lower = more focused, Higher = more creative (0-2).
              </p>
            </div>

            {/* Default Allow Emojis */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="defaultAllowEmojis"
                checked={settings.defaultAllowEmojis !== false}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    defaultAllowEmojis: e.target.checked,
                  }))
                }
                className="mt-1 w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <div>
                <label
                  htmlFor="defaultAllowEmojis"
                  className="text-sm font-medium text-gray-700"
                >
                  Allow emojis by default
                </label>
                <p className="text-xs text-gray-500 mt-0.5">
                  When enabled, AI can include emojis in generated copy.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
            <Button onClick={handleSave} disabled={saved}>
              {saved ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Future Settings */}
        <div className="mt-6 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Coming Soon</h3>
          <ul className="text-sm text-gray-500 space-y-1">
            <li>• Custom voice rule presets</li>
            <li>• Swipe file integration</li>
            <li>• Team sharing and permissions</li>
            <li>• Usage analytics</li>
          </ul>
        </div>
      </div>
    </CopywriterLayout>
  )
}
