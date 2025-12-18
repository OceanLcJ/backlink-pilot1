/**
 * Background Service Worker for BacklinkPilot Extension
 * Handles extension lifecycle, side panel management, and message routing
 */

import { generateComment } from '@/services/ai'
import type { ExtensionSettings } from '@/types'

console.log('BacklinkPilot Background Service Worker initialized')

/**
 * Install event - setup initial state
 */
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('BacklinkPilot Extension installed successfully!')
  } else if (details.reason === 'update') {
    console.log('BacklinkPilot Extension updated to version', chrome.runtime.getManifest().version)
  }
})

/**
 * Handle extension icon click - open side panel
 */
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return

  try {
    // Open side panel for the current tab
    await chrome.sidePanel.open({ tabId: tab.id })
    console.log('Side panel opened for tab:', tab.id)
  } catch (error) {
    console.error('Failed to open side panel:', error)
  }
})

/**
 * Handle messages from content scripts and side panel
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message.type, 'from', sender.tab?.id || 'popup/options')

  // Handle different message types
  switch (message.type) {
    case 'ANALYZE_PAGE':
      handlePageAnalysis(message.payload, sender, sendResponse)
      return true // Keep message channel open for async response

    case 'GENERATE_COMMENT':
      handleCommentGeneration(message.payload, sender, sendResponse)
      return true

    default:
      console.warn('Unknown message type:', message.type)
      sendResponse({ error: 'Unknown message type' })
      return false
  }
})

/**
 * Handle page analysis request
 */
async function handlePageAnalysis(
  payload: any,
  sender: chrome.runtime.MessageSender,
  sendResponse: (response: any) => void
) {
  try {
    // Forward analysis request to content script if needed
    if (sender.tab?.id) {
      const response = await chrome.tabs.sendMessage(sender.tab.id, {
        type: 'ANALYZE_PAGE',
        payload
      })
      sendResponse(response)
    } else {
      sendResponse({ error: 'No active tab found' })
    }
  } catch (error) {
    console.error('Page analysis error:', error)
    sendResponse({ error: String(error) })
  }
}

/**
 * Handle comment generation request
 * Pure client-side implementation - calls AI provider directly!
 */
async function handleCommentGeneration(
  payload: any,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: any) => void
) {
  try {
    // Get settings from storage
    const result = await chrome.storage.sync.get('settings')
    const settings: ExtensionSettings = result.settings

    if (!settings || !settings.apiKey) {
      throw new Error('请先在设置中配置 AI 提供商和 API Key')
    }

    // Call AI service directly from client
    const comment = await generateComment({
      pageUrl: payload.pageUrl,
      pageTitle: payload.pageTitle,
      context: payload.context,
      mode: payload.mode || settings.defaultMode,
      language: payload.language || settings.preferredLanguage,
      aiProvider: settings.aiProvider,
      apiKey: settings.apiKey
    })

    sendResponse({
      success: true,
      data: {
        comment,
        language: payload.language || settings.preferredLanguage,
        timestamp: Date.now()
      }
    })
  } catch (error) {
    console.error('Comment generation error:', error)
    sendResponse({
      success: false,
      error: error instanceof Error ? error.message : String(error)
    })
  }
}
