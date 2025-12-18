/**
 * Content Script for BacklinkPilot Extension
 * Analyzes page links and provides highlighting functionality
 */

import type { LinkInfo, PageAnalysis } from '@/types'
import './styles.css'

console.log('BacklinkPilot Content Script loaded on:', window.location.href)

/**
 * Generate unique ID for a link
 */
function generateLinkId(url: string, index: number): string {
  return `backlink-pilot-link-${index}-${btoa(url).slice(0, 10)}`
}

/**
 * Check if a URL is external (different origin)
 */
function isExternalUrl(url: string): boolean {
  try {
    const linkOrigin = new URL(url, window.location.href).origin
    return linkOrigin !== window.location.origin
  } catch {
    return false
  }
}

/**
 * Extract context text around an element
 */
function extractContext(element: HTMLAnchorElement): string {
  // Try to get parent paragraph or container text
  const parent = element.closest('p, li, div')
  if (parent) {
    const text = parent.textContent || ''
    return text.slice(0, 200).trim() // Limit to 200 chars
  }
  return element.textContent?.slice(0, 100).trim() || ''
}

/**
 * Analyze all links on the current page
 */
function analyzePageLinks(): PageAnalysis {
  const links: LinkInfo[] = []
  const anchorElements = document.querySelectorAll('a[href]')

  anchorElements.forEach((anchor, index) => {
    const element = anchor as HTMLAnchorElement
    const href = element.href

    // Skip invalid or empty hrefs
    if (!href || href.startsWith('javascript:') || href.startsWith('#')) {
      return
    }

    // Extract rel attributes
    const relAttr = element.getAttribute('rel') || ''
    const relArray = relAttr
      .split(' ')
      .map(r => r.trim())
      .filter(Boolean)

    const linkInfo: LinkInfo = {
      id: generateLinkId(href, index),
      url: href,
      text: element.textContent?.trim() || '',
      isExternal: isExternalUrl(href),
      rel: relArray,
      context: extractContext(element)
    }

    links.push(linkInfo)

    // Add data attribute for highlighting
    element.setAttribute('data-backlink-pilot-id', linkInfo.id)

    // Add external link marker
    if (linkInfo.isExternal) {
      element.classList.add('backlink-pilot-external-link')
    }
  })

  return {
    url: window.location.href,
    title: document.title,
    links,
    timestamp: Date.now()
  }
}

/**
 * Highlight a specific link on the page
 */
function highlightLink(linkId: string, shouldHighlight: boolean): void {
  const element = document.querySelector(`[data-backlink-pilot-id="${linkId}"]`)

  if (element) {
    if (shouldHighlight) {
      element.classList.add('backlink-pilot-highlight')
      // Scroll into view smoothly
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else {
      element.classList.remove('backlink-pilot-highlight')
    }
  }
}

/**
 * Remove all highlights
 */
function clearAllHighlights(): void {
  document.querySelectorAll('.backlink-pilot-highlight').forEach(element => {
    element.classList.remove('backlink-pilot-highlight')
  })
}

/**
 * Listen for messages from background script or side panel
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('Content script received message:', message.type)

  switch (message.type) {
    case 'ANALYZE_PAGE': {
      const analysis = analyzePageLinks()
      sendResponse({ success: true, data: analysis })
      break
    }

    case 'HIGHLIGHT_LINK': {
      const { linkId, highlight } = message.payload
      highlightLink(linkId, highlight)
      sendResponse({ success: true })
      break
    }

    case 'CLEAR_HIGHLIGHTS': {
      clearAllHighlights()
      sendResponse({ success: true })
      break
    }

    default:
      sendResponse({ error: 'Unknown message type' })
  }

  return true
})

/**
 * Auto-analyze page when loaded
 */
if (document.readyState === 'complete') {
  console.log('Page already loaded, analyzing links...')
  analyzePageLinks()
} else {
  window.addEventListener('load', () => {
    console.log('Page loaded, analyzing links...')
    analyzePageLinks()
  })
}
