import type { ExtensionSettings } from '@/types'

/**
 * Default extension settings
 */
const DEFAULT_SETTINGS: ExtensionSettings = {
  aiProvider: 'gemini',
  apiKey: '',
  defaultMode: 'content',
  preferredLanguage: 'en'
}

/**
 * Get extension settings from Chrome storage
 */
export async function getSettings(): Promise<ExtensionSettings> {
  try {
    const result = await chrome.storage.sync.get('settings')
    return { ...DEFAULT_SETTINGS, ...result.settings }
  } catch (error) {
    console.error('Failed to get settings:', error)
    return DEFAULT_SETTINGS
  }
}

/**
 * Save extension settings to Chrome storage
 */
export async function saveSettings(settings: Partial<ExtensionSettings>): Promise<void> {
  try {
    const currentSettings = await getSettings()
    const updatedSettings = { ...currentSettings, ...settings }
    await chrome.storage.sync.set({ settings: updatedSettings })
  } catch (error) {
    console.error('Failed to save settings:', error)
    throw error
  }
}

/**
 * Clear all extension data
 */
export async function clearAllData(): Promise<void> {
  try {
    await chrome.storage.sync.clear()
    await chrome.storage.local.clear()
  } catch (error) {
    console.error('Failed to clear data:', error)
    throw error
  }
}
