# BacklinkPilot Technical Architecture

> 🏗️ Comprehensive technical architecture and implementation guide

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [System Components](#system-components)
4. [Data Flow](#data-flow)
5. [API Integration](#api-integration)
6. [Storage Strategy](#storage-strategy)
7. [Security Considerations](#security-considerations)
8. [Performance Optimization](#performance-optimization)
9. [Development Guidelines](#development-guidelines)
10. [Deployment](#deployment)

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Chrome Browser                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │   Side Panel  │  │   Content    │  │    Background      │  │
│  │      UI       │  │   Scripts    │  │  Service Worker    │  │
│  │   (React)     │  │              │  │                    │  │
│  └───────┬───────┘  └──────┬───────┘  └─────────┬──────────┘  │
│          │                 │                     │             │
│          │                 │                     │             │
│          └─────────────────┴─────────────────────┘             │
│                            │                                   │
│                  ┌─────────┴──────────┐                       │
│                  │  Chrome Storage     │                       │
│                  │  (sync + local)     │                       │
│                  └─────────────────────┘                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                             │
                             │ HTTPS
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐    ┌──────────────┐    ┌──────────────┐
│ Feishu Bitable│    │   AI APIs    │    │  SERP API    │
│     API       │    │  (Gemini/    │    │ (Tuning      │
│               │    │  DeepSeek/   │    │  Search)     │
│               │    │  OpenRouter) │    │              │
└───────────────┘    └──────────────┘    └──────────────┘
```

### Component Interaction Flow

```
User Action → Side Panel → Background SW → External API → Chrome Storage
                  ↑                ↓
                  └────────────────┘
            State Management (React)

Content Script → DOM Analysis → Background SW → Side Panel
     ↓
  Page Highlight
```

---

## Technology Stack

### Frontend (Chrome Extension)

#### Core Framework
- **React 18.3.1**: UI component library with hooks-based architecture
- **TypeScript 5.7.2**: Static type checking for enhanced code quality
- **Vite 6.0.3**: Fast build tool and development server

#### UI Components & Styling
- **TailwindCSS** (Recommended): Utility-first CSS framework
- **shadcn/ui** (Optional): Pre-built accessible components
- **Lucide React**: Icon library for consistent iconography

#### State Management
- **React Context API**: For global state (configuration, active product)
- **React Hooks**: useState, useEffect, useReducer for local state
- **Chrome Storage API**: Persistent storage with sync capabilities

#### Chrome APIs (Manifest V3)
- `chrome.sidePanel`: Side panel UI
- `chrome.storage.sync`: Cross-device synced storage
- `chrome.storage.local`: Local persistent storage
- `chrome.tabs`: Tab management and navigation
- `chrome.runtime`: Background script communication
- `chrome.webRequest`: (Optional) Network request interception

### Backend (Node.js Server)

**Note**: Backend is optional for MVP. Most functionality runs client-side in the extension.

#### Runtime & Framework
- **Node.js 18+**: JavaScript runtime
- **Express 4.x**: Web application framework
- **TypeScript**: Typed superset of JavaScript

#### Future Enhancements
- Proxy server for API calls (avoid exposing API keys)
- Rate limiting and request caching
- Analytics and usage tracking
- Webhook handlers for Feishu callbacks

---

## System Components

### 1. Background Service Worker

**File**: `extension/src/background/index.ts`

**Responsibilities**:
- Listen for Ahrefs page navigation and API interception
- Handle communication between content scripts and side panel
- Manage authentication tokens and API calls
- Coordinate data synchronization with Feishu
- Handle chrome extension lifecycle events

**Key Functions**:
```typescript
// API Interception
chrome.webRequest.onBeforeRequest.addListener(
  interceptAhrefsAPI,
  { urls: ["https://ahrefs.com/api/*"] },
  ["requestBody"]
);

// Message passing
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case "EXPORT_TO_FEISHU":
      handleFeishuExport(message.data);
      break;
    case "GENERATE_COMMENT":
      handleCommentGeneration(message.data);
      break;
    // ... more handlers
  }
});
```

### 2. Content Scripts

**Files**:
- `extension/src/content/linkAnalyzer.ts`
- `extension/src/content/highlighter.ts`
- `extension/src/content/commentFiller.ts`

**Responsibilities**:
- Inject into web pages to analyze DOM
- Detect and highlight external links
- Extract page content (title, body text)
- Auto-fill comments into input fields

**Key Functions**:
```typescript
// Link Analysis
function analyzePage(): LinkAnalysis {
  const links = document.querySelectorAll('a[href]');
  const externalLinks = {
    dofollow: [],
    nofollow: []
  };

  links.forEach(link => {
    if (isExternalLink(link)) {
      const isNofollow = link.getAttribute('rel')?.includes('nofollow');
      if (isNofollow) {
        externalLinks.nofollow.push(extractLinkInfo(link));
        highlightLink(link, 'red');
      } else {
        externalLinks.dofollow.push(extractLinkInfo(link));
        highlightLink(link, 'green');
      }
    }
  });

  return externalLinks;
}

// Comment Auto-fill
function fillComment(commentText: string): boolean {
  const selectors = [
    'textarea[name*="comment"]',
    'textarea#comment',
    'div[contenteditable="true"]',
    // ... more selectors
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      // Fill logic
      return true;
    }
  }
  return false;
}
```

### 3. Side Panel UI

**Files**:
- `extension/src/sidepanel/App.tsx`
- `extension/src/sidepanel/components/*`

**Responsibilities**:
- Display link analysis results
- Product management interface
- AI comment generation UI
- Configuration settings
- Backlink exploration controls

**Component Structure**:
```
App.tsx
├── ConfigurationPanel.tsx
│   ├── FeishuConfig.tsx
│   ├── AIConfig.tsx
│   └── SERPConfig.tsx
├── ProductManagement.tsx
│   ├── ProductList.tsx
│   └── ProductForm.tsx
├── LinkAnalysis.tsx
│   ├── LinkStats.tsx
│   └── LinkList.tsx
├── CommentGenerator.tsx
│   ├── ModeSelector.tsx
│   ├── LinkFormatSelector.tsx
│   └── CommentPreview.tsx
└── BacklinkExplorer.tsx
    ├── ExplorationControls.tsx
    └── SiteAnalysis.tsx
```

### 4. Options Page

**File**: `extension/src/options/Options.tsx`

**Responsibilities**:
- Full-screen configuration interface
- Advanced settings
- API key management
- Data export/import (future)

---

## Data Flow

### Flow 1: Ahrefs Data Collection

```
1. User navigates to Ahrefs Backlink Checker
   ↓
2. Background SW detects page and intercepts API calls
   ↓
3. Ahrefs API response captured
   ↓
4. Extension button turns green (data available)
   ↓
5. User clicks "Export to Feishu"
   ↓
6. Background SW processes data:
   - Parse API response
   - Transform to Feishu format
   - Check for duplicates (domain-level)
   ↓
7. Call Feishu API to write records
   ↓
8. Show success/error notification
```

### Flow 2: Backlink Exploration

```
1. User clicks "Next" in Backlink Explorer
   ↓
2. Side Panel → Background SW: "GET_NEXT_BACKLINK"
   ↓
3. Background SW → Feishu API: Query next unprocessed record
   ↓
4. Feishu returns record data
   ↓
5. Background SW → Chrome Tabs: Open URL in new tab
   ↓
6. Content Script auto-injects and analyzes page:
   - Highlight external links
   - Extract page metadata
   - Detect language
   ↓
7. Content Script → Background SW: Analysis results
   ↓
8. Background SW → SERP API: Get website info
   ↓
9. Background SW → AI API: Analyze website type/topics
   ↓
10. All results → Side Panel: Display analysis
   ↓
11. User updates status/notes
   ↓
12. Side Panel → Background SW → Feishu API: Update record
```

### Flow 3: AI Comment Generation

```
1. User selects product and comment mode
   ↓
2. User clicks "Generate Comment"
   ↓
3. Side Panel gathers context:
   - Page title (from content script)
   - Page excerpt (from content script)
   - Product info (from storage)
   - Comment mode settings
   ↓
4. Side Panel → Background SW: "GENERATE_COMMENT"
   ↓
5. Background SW constructs prompt:
   - System instruction
   - Page context
   - Product context (if Product Comment mode)
   - Link format requirements
   ↓
6. Background SW → AI API: Send prompt
   ↓
7. AI API returns generated comment
   ↓
8. Background SW → Translation API: Get Chinese translation
   ↓
9. Both versions → Side Panel: Display preview
   ↓
10. User clicks "Auto-fill"
   ↓
11. Side Panel → Content Script: "FILL_COMMENT"
   ↓
12. Content Script locates input and fills comment
   ↓
13. Content Script → Side Panel: Success/failure status
```

---

## API Integration

### Feishu Bitable API

**Authentication**: OAuth 2.0 with tenant access token

**Endpoints Used**:

#### 1. Get Tenant Access Token
```typescript
POST https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal
Content-Type: application/json

{
  "app_id": "cli_xxxxx",
  "app_secret": "xxxxx"
}

Response: {
  "code": 0,
  "tenant_access_token": "t-xxxxx",
  "expire": 7200
}
```

#### 2. Create Records (Batch)
```typescript
POST https://open.feishu.cn/open-apis/bitable/v1/apps/{app_token}/tables/{table_id}/records/batch_create
Authorization: Bearer {tenant_access_token}
Content-Type: application/json

{
  "records": [
    {
      "fields": {
        "Domain": "example.com",
        "Referring Page URL": "https://example.com/page",
        "DR": 45,
        // ... more fields
      }
    }
  ]
}
```

#### 3. Query Records
```typescript
POST https://open.feishu.cn/open-apis/bitable/v1/apps/{app_token}/tables/{table_id}/records/search
Authorization: Bearer {tenant_access_token}
Content-Type: application/json

{
  "filter": {
    "conjunction": "and",
    "conditions": [
      {
        "field_name": "Status",
        "operator": "is",
        "value": ["Not Started"]
      }
    ]
  },
  "sort": [
    {
      "field_name": "DR",
      "desc": true
    }
  ],
  "page_size": 1
}
```

#### 4. Update Record
```typescript
PUT https://open.feishu.cn/open-apis/bitable/v1/apps/{app_token}/tables/{table_id}/records/{record_id}
Authorization: Bearer {tenant_access_token}
Content-Type: application/json

{
  "fields": {
    "Status": "Completed",
    "Notes": "Comment posted successfully"
  }
}
```

**Implementation**:
```typescript
// extension/src/utils/feishu.ts

class FeishuClient {
  private appId: string;
  private appSecret: string;
  private tenantToken: string;
  private tokenExpiry: number;

  async getTenantAccessToken(): Promise<string> {
    if (this.tenantToken && Date.now() < this.tokenExpiry) {
      return this.tenantToken;
    }

    const response = await fetch(
      'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_id: this.appId,
          app_secret: this.appSecret
        })
      }
    );

    const data = await response.json();
    this.tenantToken = data.tenant_access_token;
    this.tokenExpiry = Date.now() + (data.expire - 300) * 1000; // 5min buffer
    return this.tenantToken;
  }

  async createRecords(appToken: string, tableId: string, records: any[]) {
    const token = await this.getTenantAccessToken();
    // Implementation...
  }

  // ... more methods
}
```

---

### AI Provider APIs

#### Gemini API

**Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`

**Request**:
```typescript
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={API_KEY}
Content-Type: application/json

{
  "contents": [
    {
      "parts": [
        {
          "text": "Generate a natural comment for this article..."
        }
      ]
    }
  ],
  "generationConfig": {
    "temperature": 0.8,
    "maxOutputTokens": 500
  }
}
```

**Implementation**:
```typescript
// extension/src/utils/ai/gemini.ts

export async function generateComment(
  pageContext: PageContext,
  productInfo: Product | null,
  mode: 'content' | 'product'
): Promise<string> {
  const prompt = constructPrompt(pageContext, productInfo, mode);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 500
        }
      })
    }
  );

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}
```

#### DeepSeek API

**Endpoint**: `https://api.deepseek.com/v1/chat/completions`

**Request**:
```typescript
POST https://api.deepseek.com/v1/chat/completions
Authorization: Bearer {API_KEY}
Content-Type: application/json

{
  "model": "deepseek-chat",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant that generates natural blog comments."
    },
    {
      "role": "user",
      "content": "Generate a comment for this article..."
    }
  ],
  "temperature": 0.8,
  "max_tokens": 500
}
```

#### OpenRouter API

**Endpoint**: `https://openrouter.ai/api/v1/chat/completions`

**Request**: Similar to OpenAI API format

**Unified Interface**:
```typescript
// extension/src/utils/ai/index.ts

export interface AIProvider {
  generateComment(
    pageContext: PageContext,
    productInfo: Product | null,
    mode: CommentMode
  ): Promise<string>;
}

export class AIService {
  private provider: AIProvider;

  constructor(config: AIConfig) {
    switch (config.provider) {
      case 'gemini':
        this.provider = new GeminiProvider(config);
        break;
      case 'deepseek':
        this.provider = new DeepSeekProvider(config);
        break;
      case 'openrouter':
        this.provider = new OpenRouterProvider(config);
        break;
    }
  }

  async generateComment(...args): Promise<string> {
    return this.provider.generateComment(...args);
  }
}
```

---

### SERP API (TuningSearch)

**Endpoint**: `https://api.tuningsearch.com/search`

**Request**:
```typescript
GET https://api.tuningsearch.com/search?q={domain}&key={API_KEY}

Response: {
  "results": [
    {
      "title": "Example Site - Homepage",
      "snippet": "Description of the site...",
      "url": "https://example.com"
    }
    // ... more results
  ]
}
```

**Usage**: Feed SERP results to AI to determine website type and topics.

---

## Storage Strategy

### Chrome Storage Sync (Cross-device)

**Purpose**: User preferences and product data that should sync across devices

**Data Stored**:
```typescript
interface SyncStorage {
  products: Product[];
  activeProductId: string;
  uiPreferences: {
    theme: 'light' | 'dark';
    sidebarWidth: number;
  };
}
```

**Storage Limits**: 100KB total, 8KB per item

### Chrome Storage Local (Device-specific)

**Purpose**: API credentials and cached data

**Data Stored**:
```typescript
interface LocalStorage {
  config: {
    feishu: {
      appId: string;
      appSecret: string;
      appToken: string;
      tableId: string;
    };
    serp: {
      apiKey: string;
    };
    ai: {
      provider: 'gemini' | 'deepseek' | 'openrouter';
      apiKey: string;
      baseUrl?: string;
      modelName: string;
    };
  };
  cache: {
    feishuToken: string;
    feishuTokenExpiry: number;
    // ... other cached data
  };
  explorationProgress: {
    currentRecordId: string;
    lastUpdated: number;
  };
}
```

**Storage Limits**: Unlimited (within reason)

### Implementation

```typescript
// extension/src/utils/storage.ts

export class StorageService {
  async getConfig(): Promise<Config> {
    return new Promise((resolve) => {
      chrome.storage.local.get(['config'], (result) => {
        resolve(result.config || {});
      });
    });
  }

  async setConfig(config: Config): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ config }, resolve);
    });
  }

  async getProducts(): Promise<Product[]> {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['products'], (result) => {
        resolve(result.products || []);
      });
    });
  }

  async setProducts(products: Product[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ products }, resolve);
    });
  }

  // Listen for changes
  onConfigChange(callback: (config: Config) => void) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes.config) {
        callback(changes.config.newValue);
      }
    });
  }
}
```

---

## Security Considerations

### 1. API Key Protection

**Best Practices**:
- ✅ Store API keys in `chrome.storage.local` (never sync)
- ✅ Never expose keys in content scripts
- ✅ All API calls go through background service worker
- ✅ Validate and sanitize all user inputs before API calls

**Avoid**:
- ❌ Storing keys in code or public repositories
- ❌ Logging API keys in console
- ❌ Sending keys via content script messages

### 2. Content Security Policy (CSP)

**manifest.json**:
```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

### 3. Permissions Minimization

**Request only necessary permissions**:
```json
{
  "permissions": [
    "storage",
    "sidePanel",
    "activeTab"
  ],
  "host_permissions": [
    "https://ahrefs.com/*",
    "https://open.feishu.cn/*"
  ]
}
```

### 4. Data Validation

**Always validate external data**:
```typescript
function validateAhrefsData(data: any): BacklinkData[] {
  const schema = z.array(z.object({
    domain: z.string().url(),
    dr: z.number().min(0).max(100),
    // ... more fields
  }));

  return schema.parse(data);
}
```

### 5. Rate Limiting

**Implement rate limiting for API calls**:
```typescript
class RateLimiter {
  private requests: number[] = [];
  private limit: number;
  private window: number; // in ms

  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.window = windowMs;
  }

  async checkLimit(): Promise<void> {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.window);

    if (this.requests.length >= this.limit) {
      const oldestRequest = this.requests[0];
      const waitTime = this.window - (now - oldestRequest);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.requests.push(now);
  }
}
```

---

## Performance Optimization

### 1. Code Splitting

**Vite configuration**:
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        background: 'src/background/index.ts',
        content: 'src/content/index.ts',
        sidepanel: 'src/sidepanel/index.html',
        options: 'src/options/index.html'
      },
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-components': ['./src/components']
        }
      }
    }
  }
});
```

### 2. Lazy Loading

**React components**:
```typescript
const CommentGenerator = lazy(() => import('./components/CommentGenerator'));
const BacklinkExplorer = lazy(() => import('./components/BacklinkExplorer'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/comment" element={<CommentGenerator />} />
        <Route path="/explore" element={<BacklinkExplorer />} />
      </Routes>
    </Suspense>
  );
}
```

### 3. Debouncing & Throttling

**For expensive operations**:
```typescript
import { debounce } from 'lodash-es';

const searchBacklinks = debounce(async (query: string) => {
  const results = await feishuClient.searchRecords(query);
  setSearchResults(results);
}, 300);
```

### 4. Efficient DOM Queries

**Content script optimization**:
```typescript
// ❌ Bad: Query every time
function highlightLinks() {
  document.querySelectorAll('a').forEach(link => {
    if (isExternal(link)) {
      link.classList.add('highlight');
    }
  });
}

// ✅ Good: Query once, cache results
function highlightLinks() {
  const links = Array.from(document.querySelectorAll('a[href]'));
  const externalLinks = links.filter(isExternal);

  // Batch DOM updates
  requestAnimationFrame(() => {
    externalLinks.forEach(link => {
      link.classList.add('highlight');
    });
  });
}
```

### 5. Caching Strategy

**Implement intelligent caching**:
```typescript
class CacheManager {
  private cache = new Map<string, CacheEntry>();

  async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 3600000 // 1 hour
  ): Promise<T> {
    const cached = this.cache.get(key);

    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data as T;
    }

    const data = await fetcher();
    this.cache.set(key, { data, timestamp: Date.now() });
    return data;
  }
}
```

---

## Development Guidelines

### Project Structure

```
extension/
├── public/
│   ├── icons/                 # Extension icons
│   └── manifest.json          # Extension manifest
├── src/
│   ├── background/            # Background service worker
│   │   ├── index.ts
│   │   ├── ahrefsInterceptor.ts
│   │   └── messageHandler.ts
│   ├── content/               # Content scripts
│   │   ├── index.ts
│   │   ├── linkAnalyzer.ts
│   │   ├── highlighter.ts
│   │   └── commentFiller.ts
│   ├── sidepanel/             # Side panel UI
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── components/
│   │       ├── Configuration/
│   │       ├── ProductManagement/
│   │       ├── LinkAnalysis/
│   │       ├── CommentGenerator/
│   │       └── BacklinkExplorer/
│   ├── options/               # Options page
│   │   ├── Options.tsx
│   │   └── main.tsx
│   ├── utils/                 # Shared utilities
│   │   ├── feishu.ts
│   │   ├── ai/
│   │   │   ├── index.ts
│   │   │   ├── gemini.ts
│   │   │   ├── deepseek.ts
│   │   │   └── openrouter.ts
│   │   ├── storage.ts
│   │   ├── serp.ts
│   │   └── validation.ts
│   └── types/                 # TypeScript type definitions
│       ├── storage.ts
│       ├── api.ts
│       └── index.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### Code Style Guidelines

#### TypeScript Best Practices

1. **Use strict type checking**:
```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

2. **Define explicit interfaces**:
```typescript
interface BacklinkRecord {
  domain: string;
  referringPageUrl: string;
  anchor: string;
  targetUrl: string;
  dr: number;
  traffic: number;
  firstSeen: Date;
  source: string;
}
```

3. **Use enums for constants**:
```typescript
enum CommentMode {
  Content = 'content',
  Product = 'product'
}

enum LinkFormat {
  PlainText = 'plain',
  HTML = 'html',
  Markdown = 'markdown',
  BBCode = 'bbcode'
}
```

#### React Best Practices

1. **Functional components with hooks**:
```typescript
function CommentGenerator() {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    try {
      const result = await generateComment();
      setComment(result);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    // JSX
  );
}
```

2. **Custom hooks for reusable logic**:
```typescript
function useFeishu() {
  const [client, setClient] = useState<FeishuClient | null>(null);

  useEffect(() => {
    async function init() {
      const config = await getConfig();
      setClient(new FeishuClient(config.feishu));
    }
    init();
  }, []);

  return client;
}
```

3. **Context for global state**:
```typescript
const ConfigContext = createContext<ConfigContextType | null>(null);

export function ConfigProvider({ children }) {
  const [config, setConfig] = useState<Config | null>(null);

  return (
    <ConfigContext.Provider value={{ config, setConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}
```

### Error Handling

**Implement comprehensive error handling**:

```typescript
class APIError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public response?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

async function callAPI<T>(url: string, options: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new APIError(
        `API call failed: ${response.statusText}`,
        response.status,
        await response.json()
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new APIError('Network error', 0, error);
  }
}
```

### Testing Strategy

#### Unit Tests
```typescript
// tests/utils/linkAnalyzer.test.ts
describe('Link Analyzer', () => {
  test('correctly identifies external links', () => {
    const link = document.createElement('a');
    link.href = 'https://external.com';
    expect(isExternalLink(link)).toBe(true);
  });

  test('correctly identifies nofollow links', () => {
    const link = document.createElement('a');
    link.rel = 'nofollow';
    expect(isNofollow(link)).toBe(true);
  });
});
```

#### Integration Tests
```typescript
// tests/integration/feishu.test.ts
describe('Feishu Integration', () => {
  test('successfully creates records', async () => {
    const client = new FeishuClient(testConfig);
    const records = [/* test data */];
    const result = await client.createRecords(appToken, tableId, records);
    expect(result.success).toBe(true);
  });
});
```

---

## Deployment

### Building for Production

```bash
# Install dependencies
cd extension
npm install

# Build
npm run build

# Output: extension/dist/
```

### Publishing to Chrome Web Store

1. **Prepare assets**:
   - Icon: 128x128px PNG
   - Screenshots: 1280x800px or 640x400px
   - Promotional images (optional)

2. **Create ZIP package**:
   ```bash
   cd extension/dist
   zip -r ../backlink-pilot.zip *
   ```

3. **Upload to Chrome Web Store**:
   - Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   - Click "New Item"
   - Upload ZIP file
   - Fill in store listing details
   - Submit for review

### Versioning Strategy

Follow Semantic Versioning (SemVer):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

Example: `1.2.3`
- 1: Major version
- 2: Minor version
- 3: Patch version

---

## Future Enhancements

### Planned Technical Improvements

1. **Offline Support**: Use IndexedDB for offline data storage
2. **WebAssembly**: Performance-critical link analysis in WASM
3. **Service Worker Optimization**: Implement advanced caching strategies
4. **Real-time Sync**: WebSocket connection to Feishu for real-time updates
5. **Analytics**: Built-in usage analytics and success tracking
6. **Automated Testing**: Comprehensive E2E test suite with Playwright

---

**Last Updated**: 2025-12-10
**Version**: 1.0

This architecture document will evolve as the project grows.
