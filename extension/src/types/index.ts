/**
 * Link information extracted from webpage
 */
export interface LinkInfo {
  /** Full URL of the link */
  url: string
  /** Anchor text */
  text: string
  /** Whether it's an external link */
  isExternal: boolean
  /** Link attributes (nofollow, sponsored, ugc, etc.) */
  rel: string[]
  /** Context text around the link */
  context: string
  /** Unique identifier for the link */
  id: string
}

/**
 * Page analysis result
 */
export interface PageAnalysis {
  /** Page URL */
  url: string
  /** Page title */
  title: string
  /** All links found on the page */
  links: LinkInfo[]
  /** Timestamp of analysis */
  timestamp: number
}

/**
 * AI comment generation request
 */
export interface CommentGenerationRequest {
  /** Target page URL */
  pageUrl: string
  /** Page title */
  pageTitle: string
  /** Context text for comment generation */
  context: string
  /** Comment mode: content-focused or promotional */
  mode: 'content' | 'promotional'
  /** Target language */
  language?: string
}

/**
 * AI comment generation response
 */
export interface CommentGenerationResponse {
  /** Generated comment text */
  comment: string
  /** Detected language */
  language: string
  /** Generation timestamp */
  timestamp: number
}

/**
 * Extension settings
 */
export interface ExtensionSettings {
  /** Selected AI provider */
  aiProvider: 'gemini' | 'deepseek' | 'openrouter'
  /** API key for the selected provider */
  apiKey: string
  /** Default comment mode */
  defaultMode: 'content' | 'promotional'
  /** Preferred language */
  preferredLanguage: string
  /** Feishu App ID */
  feishuAppId?: string
  /** Feishu App Secret */
  feishuAppSecret?: string
  /** Feishu App Token (Bitable ID) */
  feishuAppToken?: string
  /** Feishu Table ID */
  feishuTableId?: string
  /** SERP API Key (tuningsearch.com) */
  serpApiKey?: string
}

/**
 * Product information for link building
 */
export interface Product {
  /** Unique ID */
  id: string
  /** Product name */
  name: string
  /** Product URL */
  url: string
  /** Keywords/Anchor text */
  keywords: string
  /** Email (optional) */
  email?: string
  /** Product description for AI context */
  description: string
  /** Creation timestamp */
  createdAt: number
  /** Last updated timestamp */
  updatedAt: number
}

/**
 * Backlink resource from Feishu Bitable
 */
export interface BacklinkResource {
  /** Record ID in Feishu */
  recordId?: string
  /** Source domain */
  domain: string
  /** Referring page URL */
  referringPageUrl: string
  /** Anchor text */
  anchor?: string
  /** Target URL */
  targetUrl?: string
  /** Domain Rating */
  dr?: number
  /** Traffic estimate */
  trafficEstimate?: string
  /** First seen date */
  firstSeen?: string
  /** Export timestamp */
  exportTime?: number
  /** Data source (e.g., "Ahrefs backlink-checker") */
  source?: string
  /** Website type (blog/media/forum, etc.) */
  websiteType?: string
  /** Content topics */
  contentTopics?: string[]
  /** Main traffic countries */
  trafficCountries?: string
  /** Detected language */
  language?: string
  /** Status (pending/contacted/approved/rejected) */
  status?: string
  /** Notes */
  notes?: string
}

/**
 * Feishu authentication response
 */
export interface FeishuAuthResponse {
  /** Tenant access token */
  tenant_access_token: string
  /** Expires in seconds */
  expire: number
}

/**
 * Feishu Bitable record
 */
export interface FeishuRecord {
  /** Record ID */
  record_id?: string
  /** Field values (key-value pairs) */
  fields: Record<string, any>
}

/**
 * Message types for communication between extension components
 */
export type MessageType =
  | 'ANALYZE_PAGE'
  | 'PAGE_ANALYSIS_RESULT'
  | 'HIGHLIGHT_LINK'
  | 'GENERATE_COMMENT'
  | 'COMMENT_GENERATED'
  | 'ERROR'

/**
 * Message structure for extension communication
 */
export interface ExtensionMessage<T = any> {
  type: MessageType
  payload: T
}
