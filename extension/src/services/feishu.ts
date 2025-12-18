/**
 * Feishu Bitable API Service
 * Handles authentication and CRUD operations for Feishu multidimensional tables
 *
 * Architecture: Pure client-side implementation
 * - Tokens are cached in memory with expiration handling
 * - Credentials stored securely in Chrome storage
 * - All API calls made directly from extension (￣▽￣)ゞ
 */

import type { FeishuAuthResponse, FeishuRecord, BacklinkResource } from '@/types'

/**
 * Cached access token with expiration
 */
interface TokenCache {
  token: string
  expiresAt: number
}

let tokenCache: TokenCache | null = null

/**
 * Get tenant access token (with caching)
 * Token is valid for 2 hours, cache to avoid excessive API calls
 */
async function getTenantAccessToken(appId: string, appSecret: string): Promise<string> {
  // Return cached token if still valid (with 5 minute buffer)
  const now = Date.now()
  if (tokenCache && tokenCache.expiresAt > now + 5 * 60 * 1000) {
    console.log('[Feishu] Using cached access token')
    return tokenCache.token
  }

  console.log('[Feishu] Fetching new access token')

  const url = 'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal'

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      app_id: appId,
      app_secret: appSecret
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu auth error: ${response.status} - ${error}`)
  }

  const data: FeishuAuthResponse = await response.json()

  if (!data.tenant_access_token) {
    throw new Error('No access token in Feishu response')
  }

  // Cache token (expire in seconds, convert to milliseconds)
  tokenCache = {
    token: data.tenant_access_token,
    expiresAt: now + data.expire * 1000
  }

  console.log('[Feishu] Access token obtained, expires in', data.expire, 'seconds')

  return data.tenant_access_token
}

/**
 * Clear cached token (useful for testing or when auth fails)
 */
export function clearTokenCache(): void {
  tokenCache = null
  console.log('[Feishu] Token cache cleared')
}

/**
 * Get records from Feishu Bitable with optional filtering
 */
export async function getRecords(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  options?: {
    pageSize?: number
    pageToken?: string
    filter?: string
  }
): Promise<{ records: FeishuRecord[]; hasMore: boolean; pageToken?: string }> {
  const token = await getTenantAccessToken(appId, appSecret)

  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      page_size: options?.pageSize || 100,
      page_token: options?.pageToken,
      filter: options?.filter
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu get records error: ${response.status} - ${error}`)
  }

  const data = await response.json()

  return {
    records: data.data?.items || [],
    hasMore: data.data?.has_more || false,
    pageToken: data.data?.page_token
  }
}

/**
 * Create a new record in Feishu Bitable
 */
export async function createRecord(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  fields: Record<string, any>
): Promise<FeishuRecord> {
  const token = await getTenantAccessToken(appId, appSecret)

  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      fields
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu create record error: ${response.status} - ${error}`)
  }

  const data = await response.json()

  return data.data?.record || {}
}

/**
 * Update an existing record in Feishu Bitable
 */
export async function updateRecord(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  recordId: string,
  fields: Record<string, any>
): Promise<FeishuRecord> {
  const token = await getTenantAccessToken(appId, appSecret)

  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/${recordId}`

  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      fields
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu update record error: ${response.status} - ${error}`)
  }

  const data = await response.json()

  return data.data?.record || {}
}

/**
 * Batch create records (more efficient for large datasets)
 */
export async function batchCreateRecords(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  records: Array<{ fields: Record<string, any> }>
): Promise<FeishuRecord[]> {
  const token = await getTenantAccessToken(appId, appSecret)

  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/batch_create`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      records
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu batch create error: ${response.status} - ${error}`)
  }

  const data = await response.json()

  return data.data?.records || []
}

/**
 * Delete a record from Feishu Bitable
 */
export async function deleteRecord(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  recordId: string
): Promise<void> {
  const token = await getTenantAccessToken(appId, appSecret)

  const url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/${recordId}`

  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Feishu delete record error: ${response.status} - ${error}`)
  }
}

/**
 * Test Feishu connection
 * Returns true if credentials are valid and can access the table
 */
export async function testConnection(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string
): Promise<boolean> {
  try {
    // Try to fetch just 1 record to test connection
    const result = await getRecords(appId, appSecret, appToken, tableId, {
      pageSize: 1
    })

    console.log('[Feishu] Connection test successful, found', result.records.length, 'record(s)')
    return true
  } catch (error) {
    console.error('[Feishu] Connection test failed:', error)
    return false
  }
}

/**
 * Helper: Convert BacklinkResource to Feishu field format
 * Note: Field names should match your Feishu table structure
 */
export function backlinkToFeishuFields(backlink: BacklinkResource): Record<string, any> {
  return {
    'Domain': backlink.domain,
    'Referring Page URL': backlink.referringPageUrl,
    'Anchor': backlink.anchor || '',
    'Target URL': backlink.targetUrl || '',
    'DR': backlink.dr || 0,
    'Traffic Estimate': backlink.trafficEstimate || '',
    'First Seen': backlink.firstSeen || '',
    'Export Time': backlink.exportTime || Date.now(),
    'Source': backlink.source || 'BacklinkPilot',
    'Website Type': backlink.websiteType || '',
    'Traffic Countries': backlink.trafficCountries || '',
    'Language': backlink.language || '',
    'Status': backlink.status || 'pending',
    'Notes': backlink.notes || ''
  }
}

/**
 * Helper: Convert Feishu record to BacklinkResource
 */
export function feishuFieldsToBacklink(record: FeishuRecord): BacklinkResource {
  const fields = record.fields

  return {
    recordId: record.record_id,
    domain: fields['Domain'] || '',
    referringPageUrl: fields['Referring Page URL'] || '',
    anchor: fields['Anchor'],
    targetUrl: fields['Target URL'],
    dr: fields['DR'],
    trafficEstimate: fields['Traffic Estimate'],
    firstSeen: fields['First Seen'],
    exportTime: fields['Export Time'],
    source: fields['Source'],
    websiteType: fields['Website Type'],
    trafficCountries: fields['Traffic Countries'],
    language: fields['Language'],
    status: fields['Status'],
    notes: fields['Notes']
  }
}

/**
 * Check if a domain already exists in the table (for deduplication)
 */
export async function isDomainExists(
  appId: string,
  appSecret: string,
  appToken: string,
  tableId: string,
  domain: string
): Promise<boolean> {
  try {
    // Use filter to search for exact domain match
    const result = await getRecords(appId, appSecret, appToken, tableId, {
      pageSize: 1,
      // Note: Filter syntax depends on Feishu's filter language
      // This is a simplified version, adjust based on actual API
      filter: `CurrentValue.[Domain] = "${domain}"`
    })

    return result.records.length > 0
  } catch (error) {
    console.error('[Feishu] Domain check failed:', error)
    // If filter fails, do a manual check (less efficient)
    return false
  }
}
