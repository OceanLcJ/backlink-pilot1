# BacklinkPilot – Product Requirements Document (PRD)

**Version:** 1.0
**Last Updated:** 2025-12-10
**Status:** In Development

---

## 📑 Table of Contents

1. [Project Background](#1-project-background)
2. [Product Objectives](#2-product-objectives)
3. [User Roles](#3-user-roles)
4. [Environment & Dependencies](#4-environment--dependencies)
5. [Functional Requirements](#5-functional-requirements)
   - [5.1 Backlink Data Collection](#51-backlink-data-collection-ahrefs--feishu)
   - [5.2 Backlink Exploration](#52-backlink-exploration)
   - [5.3 Page Link Analysis & Highlighting](#53-page-link-analysis--highlighting)
   - [5.4 Website Information Analysis](#54-website-information-analysis)
   - [5.5 Product Management](#55-product-management)
   - [5.6 AI Comment Generation](#56-ai-comment-generation)
   - [5.7 Configuration Center](#57-configuration-center)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Future Roadmap](#7-future-roadmap)

---

## 1. Project Background

### 1.1 Pain Points in SEO Link Building

When conducting SEO backlink building, the main pain points include:

* **Data Silos**: Backlink data from tools like Ahrefs can only be viewed temporarily and is difficult to accumulate as reusable asset library
* **Manual Analysis**: Quality websites require opening, analyzing, and annotating one by one, which is tedious and prone to omissions
* **Comment Writing**: Writing English comments for blogs/forums is time-consuming and styles tend to be "mechanical"
* **Scattered Information**: Backlink resources, product information, and operation records are scattered across various spreadsheets and tools

### 1.2 Solution Overview

BacklinkPilot is a self-use Chrome extension designed to connect this entire workflow:

> **Backlink Research (Ahrefs) → Resource Organization (Feishu Bitable) → Backlink Exploration/Filtering → AI-Assisted Comment Publishing**

---

## 2. Product Objectives

1. **Automatically accumulate backlink research data** into Feishu Bitable to avoid repetitive work
2. **Quickly assess website value**: website type, traffic regions, language, link opportunities on page
3. **Use AI to reduce comment writing costs** while maintaining natural, human-like appearance
4. **Unified management** of backlink resources and product information for future batch operations

---

## 3. User Roles

### 3.1 Primary User (Owner)
- Small to medium-sized teams or individual webmasters responsible for SEO/backlink building
- Need to configure API keys and manage overall strategy

### 3.2 Secondary User (Collaborator)
- Operations, assistants, etc., who only need to use Feishu Bitable and extension for execution
- No participation in configuration

---

## 4. Environment & Dependencies

### 4.1 Browser Environment
- **Primary**: Chrome (Manifest V3)
- **Compatible**: Chromium-based browsers (Edge, Brave, etc.)

### 4.2 External Services

#### Ahrefs
- Current support: `https://ahrefs.com/backlink-checker`
- Future expansion: Other report pages

#### Feishu Bitable (Multi-dimensional Table)
- Required configuration:
  - App ID
  - App Secret
  - App Token (Bitable identifier)
  - Table ID

#### SERP API Service
- Provider: `tuningsearch.com`
- Purpose: Website type/topic analysis

#### AI Service Providers (Choose One)
- **Gemini** (Google)
- **DeepSeek**
- **OpenRouter**

---

## 5. Functional Requirements

---

## 5.1 Backlink Data Collection (Ahrefs → Feishu)

### 5.1.1 Use Case
Users query competitor or new keyword website backlinks in Ahrefs Backlink Checker and want to import results with one click into Feishu Bitable to create a filterable, annotatable backlink asset library.

### 5.1.2 User Flow
1. Open `https://ahrefs.com/backlink-checker`
2. Enter target domain/URL and view backlink list
3. Extension automatically detects Ahrefs API data on the page, **button turns green when data is available**
4. User clicks green export button in top-right corner
5. Extension writes current page backlink data to specified Feishu Bitable table
6. Extension performs domain deduplication: if Domain already exists in table, skip duplicate entry

### 5.1.3 Data Fields Example
(Actual fields follow Feishu template, extension performs field mapping)

| Field | Description |
|-------|-------------|
| Domain | Source domain |
| Referring Page URL | Page containing the backlink |
| Anchor & Target URL | Anchor text and destination |
| DR | Domain Rating |
| Traffic Estimate | Estimated traffic/metrics |
| First Seen / Export Time | Timestamps |
| Source | "Ahrefs backlink-checker" |

### 5.1.4 Requirements
- Correctly identify Ahrefs API response data (intercept API, not DOM scraping)
- Support batch import (single or multiple pages per export, iterative)
- Display error messages in extension UI for issues (auth failure, network errors, etc.)
- **Deduplication Logic**:
  - Must support at least **Domain-level deduplication**
  - Future: Add URL-level deduplication configuration

---

## 5.2 Backlink Exploration

This feature is used to explore and annotate target websites one by one after backlink data collection.

### 5.2.1 Use Case
Users want to filter truly valuable, actionable websites from backlink resources accumulated in Feishu Bitable.

### 5.2.2 User Flow
1. Configure filter conditions in Feishu Bitable (e.g., specific project, DR range)
2. Open "Backlink Exploration" tab in BacklinkPilot sidebar
3. Click "Next" button:
   - Extension reads next record matching conditions from Feishu Bitable
   - Automatically opens corresponding URL in new tab
4. If record URL is invalid (404/redirects to error page), user can mark it in extension and correct it in table
5. After page loads, extension automatically executes:
   - **Link highlighting analysis** (see 5.3)
   - **Website information analysis** (language, type, main traffic countries, etc.)
6. User updates resource status in extension sidebar based on page condition (e.g., Save / Not Suitable / Watch)

### 5.2.3 Requirements
- Support "sequential one-by-one access" based on Feishu Bitable records with progress tracking
- Support tagging/updating notes for current record and sync back to Feishu
- Provide user-friendly error messages for issues (cannot open page, abnormal URL redirect, etc.) and allow skipping current record

---

## 5.3 Page Link Analysis & Highlighting

This feature works with backlink exploration and can also be used independently.

### 5.3.1 Use Case
When users open any target page, they want to quickly know:
- Which external links are on the page
- Which are dofollow/nofollow
- Quick navigation to corresponding positions

### 5.3.2 Feature Description
- Extension injects content script to traverse all `<a>` tags on current page
- **Detection Logic**:
  - Is external link: Compare `href` domain with current domain
  - Is nofollow: Check `rel="nofollow"` attribute
- **Page Marking**:
  - **Green highlight**: dofollow external links
  - **Red highlight**: nofollow external links
- **Extension Sidebar**:
  - Link statistics: dofollow count, nofollow count, total external links
  - List view: Display anchor text and target URL for each external link, click to scroll to position on page
  - Support clicking "follow/nofollow" text to quickly jump to corresponding type of external link position on page

---

## 5.4 Website Information Analysis

### 5.4.1 Use Case
During backlink exploration, quickly determine if a website matches the target audience for current product.

### 5.4.2 Feature Description

#### SERP + AI Analysis
- Obtain SERP information related to domain through `tuningsearch.com`
- Pass SERP results + current page text summary to AI
- **Output includes**:
  - Website type (blog/media/forum/corporate site, etc.)
  - Content theme preferences (e.g., AI tools, travel, finance, health, etc.)

#### SimilarWeb Data
- Obtain main traffic regions and percentages (if available)
- Display in English and Chinese, e.g.: USA 40%, UK 20%, Germany 10%...

#### Language Detection
- Automatically analyze main language of current page
- If multiple languages detected, provide "main language + other languages" prompt

Analysis results should be displayed in backlink exploration sidebar and can be written back to corresponding Feishu Bitable fields.

---

## 5.5 Product Management

### 5.5.1 Use Case
Users have one or more products (goods/websites/services) to promote, need to cleverly include links in comments, and want unified management of product information.

### 5.5.2 Feature Description
- Provide "Product Management" area in extension with functions:
  - Add/Edit/Delete products
  - Select current active product in dropdown list

#### Product Fields
(Following current UI standards)

| Field | Description | Required |
|-------|-------------|----------|
| Name | For dropdown selection | Yes |
| URL | E.g., `https://example.com` | Yes |
| Keywords (Anchor) | Keywords for linking | Yes |
| Email | Optional, for filling email in comments | No |
| Description | Context for AI content generation | Yes |

#### Storage Method
- Use `chrome.storage.sync`
- Support syncing product information across different devices logged into same account

#### AI Integration
AI comment generation reads currently selected product information as context.

---

## 5.6 AI Comment Generation

This is one of the core features, divided into **Content Comment** and **Product Comment** modes.

### 5.6.1 Use Case
Users on blog/forum/article pages want to quickly write a comment that:
- Either only discusses content
- Or cleverly includes product link
- Looks like written by real human in English

### 5.6.2 Comment Modes

#### 1. Content Comment Mode
- Generate comment only about article content
- **Do not mention user's product or website** in comment
- Suitable for pure discussion participation, soft exposure

#### 2. Product Comment Mode
- Cleverly embed product link in comment
- **Support multiple link formats**:
  - Plain text URL
  - HTML link (`<a>` tag)
  - Markdown
  - BBCode
- When selecting HTML link, allow specifying link attributes:
  - Open in new tab (`target="_blank"`)
  - `rel` attribute: dofollow / nofollow / sponsored / ugc (actual effect depends on website settings)

### 5.6.3 Workflow

1. **User Input**:
   - Select current product (configured in "Product Management")
   - Select comment mode (Content Comment / Product Comment)
   - Select link format & attributes

2. **Extension Processing**:
   - Automatically obtain:
     - Page title
     - Article body summary (extract via DOM)
   - Call configured AI service (Gemini/DeepSeek/OpenRouter) to generate comment content

3. **Result Display**:
   - **Final comment preview** (English)
   - **Chinese translation** for user to judge tone and content appropriateness

4. **Auto-fill**:
   - User clicks "Auto-fill" button
   - Extension locates comment input box on page (`textarea` or common comment editor)
   - Automatically fills English comment into comment box
   - User only needs to manually click "Submit/POST" button on page

### 5.6.4 Additional Requirements
- Display error messages when generation fails (e.g., quota exceeded, network issues)
- Fallback logic for long pages/complex sites (prompt "Auto-fill failed, please copy and paste manually" when comment box not found)

---

## 5.7 Configuration Center

### 5.7.1 Configuration Items

#### 1. Feishu Credentials
| Field | Description |
|-------|-------------|
| App ID | Feishu application ID |
| App Secret | Feishu application secret |
| App Token | Bitable identifier |
| Table ID | Specific table ID |

- Provide "Test Feishu Connection" button to verify successful test data write

#### 2. SERP API Key
- Used for website theme analysis
- Provide "Test Connection" button

#### 3. AI Configuration
- **Select AI Provider**: Gemini / DeepSeek / OpenRouter
- **Fill corresponding credentials**:
  - API Key / Base URL / Model Name (handle differences by provider)
- Provide test button, return success/failure status

### 5.7.2 Storage & Security
- All keys saved in `chrome.storage.local` or `sync`, visible locally to user
- Provide "Clear Configuration" function for user reset

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Ahrefs data export single operation should complete within acceptable time (e.g., thousands of links <10s, for reference, adjust based on API limits)
- Page external link highlighting should ensure no noticeable lag on regular content pages

### 6.2 Compatibility
- Prioritize ensuring recognition of common blog/WordPress/news site comment boxes
- Provide error messages and manual copy solution for sites where comment boxes cannot be automatically recognized

### 6.3 Usability
- All key operations should have clear buttons and status prompts (Not Configured / Configuring / Success / Failure)
- For new users, try to "guide step by step" to reduce configuration costs

### 6.4 Privacy & Compliance
- Do not upload user configuration, product information to any additional servers unless future features explicitly require
- Third-party service calls (Feishu, TuningSearch, AI providers) limited to implementing current features only

---

## 7. Future Roadmap

> The following are optional future version features, priority can be adjusted based on actual usage

### 7.1 Data Import Feature
- Support importing backlink resources from other tools:
  - E.g., manually organized backlink tables, data exported from other SEO tools
- Support batch import of CSV, Excel, and other formats into Feishu Bitable

### 7.2 Intelligent Filtering System
- On product page, support filtering marked resources based on multi-dimensional conditions:
  - Language
  - Region
  - Website type
  - DR range
  - Cooperation status (Submitted / Not Submitted / Rejected / Watch)
- Support one-click initiate backlink exploration from filter results, convenient for editors/operations colleagues to quickly build backlinks for a product

### 7.3 Version Management & Updates
- Display current version number and brief update log in extension
- Support guiding users to view update documentation (e.g., point to Feishu/Notion explanation page)

### 7.4 Batch Operations
- Support batch operations on filtered resources
- Export filtered results to different formats
- Batch status updates

### 7.5 Analytics & Reporting
- Track success rate of backlink building efforts
- Monitor comment approval rates
- Generate monthly reports on link building progress

### 7.6 Integration Enhancements
- Support more SEO tools (Semrush, Moz, etc.)
- Integration with more AI providers
- Support for more project management platforms beyond Feishu

---

## 📝 Document Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-12-10 | BacklinkPilot Team | Initial PRD created |

---

**Note**: This is a living document that will be updated as product development progresses and user feedback is received.
