# BacklinkPilot User Guide

> 📖 Complete guide to using BacklinkPilot for efficient backlink building

---

## Table of Contents

1. [Getting Started](#getting-started)
2. [Initial Configuration](#initial-configuration)
3. [Feature Guides](#feature-guides)
   - [Ahrefs Data Collection](#ahrefs-data-collection)
   - [Backlink Exploration](#backlink-exploration)
   - [Link Highlighting](#link-highlighting)
   - [Product Management](#product-management)
   - [AI Comment Generation](#ai-comment-generation)
4. [Tips & Best Practices](#tips--best-practices)
5. [Troubleshooting](#troubleshooting)
6. [FAQ](#faq)

---

## Getting Started

### What is BacklinkPilot?

BacklinkPilot is a Chrome extension designed to streamline your SEO backlink building workflow by:

1. **Collecting** backlink opportunities from Ahrefs
2. **Organizing** them in Feishu Bitable for team collaboration
3. **Exploring** each opportunity with automatic page analysis
4. **Generating** natural-looking AI comments to secure backlinks

### Who Should Use BacklinkPilot?

- **SEO Professionals** managing backlink campaigns
- **Content Marketers** building authority through guest comments
- **Agency Teams** coordinating link building across multiple clients
- **Solo Entrepreneurs** optimizing their link building efficiency

---

## Initial Configuration

### Step 1: Install the Extension

1. Download the extension package or build from source
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked" and select the `extension/dist` folder
5. Pin the extension to your toolbar for easy access

### Step 2: Configure Feishu Bitable

#### Create Your Bitable

1. Log in to [Feishu/Lark](https://www.feishu.cn)
2. Create a new Bitable (multi-dimensional table)
3. Create a table with the following columns:

| Column Name | Type | Description |
|-------------|------|-------------|
| Domain | Text | Source domain |
| Referring Page URL | URL | Page with backlink |
| Anchor | Text | Anchor text |
| Target URL | URL | Destination URL |
| DR | Number | Domain Rating |
| Traffic | Number | Estimated traffic |
| First Seen | Date | Discovery date |
| Export Time | DateTime | When exported from Ahrefs |
| Source | Text | "Ahrefs backlink-checker" |
| Status | Select | Not Started/In Progress/Completed/Rejected |
| Notes | Text | Your annotations |
| Language | Text | Page language |
| Website Type | Text | Blog/Forum/News/etc |
| Traffic Region | Text | Main traffic countries |

#### Get Feishu Credentials

1. Visit [Feishu Open Platform](https://open.feishu.cn/app)
2. Create a new custom app
3. Note down your **App ID** and **App Secret**
4. Grant necessary permissions:
   - `bitable:app` (read app info)
   - `bitable:record` (read/write records)
5. From your Bitable URL, extract:
   - **App Token**: The part after `/base/` in URL
   - **Table ID**: The part after `/tbl` in URL

   Example URL: `https://example.feishu.cn/base/ABC123/tblDEF456`
   - App Token: `ABC123`
   - Table ID: `tblDEF456`

### Step 3: Configure SERP API

1. Register at [tuningsearch.com](https://tuningsearch.com)
2. Navigate to your dashboard
3. Generate an API key
4. Keep the key safe for configuration

### Step 4: Configure AI Service

Choose **one** of the following providers:

#### Option A: Google Gemini (Recommended for Quality)

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key
4. Model name: `gemini-1.5-flash` or `gemini-1.5-pro`

#### Option B: DeepSeek (Recommended for Cost-Effectiveness)

1. Register at [DeepSeek Platform](https://platform.deepseek.com)
2. Go to API Keys section
3. Create a new key
4. Model name: `deepseek-chat`

#### Option C: OpenRouter (Access to Multiple Models)

1. Register at [OpenRouter](https://openrouter.ai)
2. Create an API key
3. Choose your preferred model (e.g., `openai/gpt-4`, `anthropic/claude-3-sonnet`)

### Step 5: Enter Configuration in Extension

1. Click the BacklinkPilot icon in Chrome toolbar
2. Navigate to "Settings" or "Configuration"
3. Enter credentials for each service:

   **Feishu Section:**
   - App ID: `cli_xxxxxxxxxxxxx`
   - App Secret: `xxxxxxxxxxxxxxxxxxxxx`
   - App Token: `ABC123`
   - Table ID: `tblDEF456`
   - Click "Test Feishu Connection" (should show ✅ Success)

   **SERP API Section:**
   - API Key: `xxxxxxxxxxxxxxxxxxxxx`
   - Click "Test Connection" (should show ✅ Success)

   **AI Configuration Section:**
   - Select Provider: Gemini / DeepSeek / OpenRouter
   - API Key: `xxxxxxxxxxxxxxxxxxxxx`
   - Base URL: (auto-filled, modify if needed)
   - Model Name: (select from dropdown or enter custom)
   - Click "Test AI Connection" (should show ✅ Success)

4. Save configuration

---

## Feature Guides

### Ahrefs Data Collection

#### Purpose
Automatically export backlink data from Ahrefs Backlink Checker to your Feishu Bitable for persistent storage and team collaboration.

#### How to Use

1. **Navigate to Ahrefs:**
   - Go to [Ahrefs Backlink Checker](https://ahrefs.com/backlink-checker)
   - Log in with your Ahrefs account

2. **Search for Backlinks:**
   - Enter a competitor's domain (e.g., `competitor.com`)
   - Or enter a specific page URL
   - Click search to load backlink results

3. **Wait for Detection:**
   - The BacklinkPilot extension button will **turn green** when data is detected
   - This indicates the extension successfully intercepted Ahrefs API data

4. **Export Data:**
   - Click the green BacklinkPilot icon
   - Click "Export to Feishu" button
   - Wait for success notification

5. **Verify in Feishu:**
   - Open your Feishu Bitable
   - New records should appear in your table
   - Domain deduplication is automatic (existing domains won't be added twice)

#### Tips

- **Pagination**: Currently exports visible page only. Refresh and export again for more pages
- **Large Datasets**: For 100+ backlinks, export in batches to avoid timeouts
- **Data Quality**: Ahrefs provides the most accurate data when you have a paid subscription

---

### Backlink Exploration

#### Purpose
Systematically explore collected backlinks one by one with automatic page analysis to identify the best opportunities.

#### How to Use

1. **Prepare Your Feishu Table:**
   - Open your Feishu Bitable
   - Create a view with filters for the backlinks you want to explore
   - Example filters:
     - Status = "Not Started"
     - DR > 30
     - Language = "English"

2. **Start Exploration:**
   - Open BacklinkPilot sidebar
   - Navigate to "Backlink Exploration" tab
   - Click "Next" button

3. **Review Automatic Analysis:**
   - Extension opens the backlink URL in a new tab
   - Automatic analysis includes:
     - ✅ External links highlighted (green = dofollow, red = nofollow)
     - ✅ Website type detected (Blog, Forum, News, etc.)
     - ✅ Main language identified
     - ✅ Traffic regions displayed
     - ✅ Content topics summarized

4. **Make Decision:**
   - Review the page and analysis
   - In sidebar, update:
     - **Status**: Change to "In Progress", "Completed", or "Rejected"
     - **Notes**: Add your observations (e.g., "Comment section open", "Requires approval")
     - **Priority**: Add tags like "High Priority" or "Follow Up"

5. **Continue to Next:**
   - Click "Next" to load the next backlink
   - Your changes sync automatically to Feishu

#### Tips

- **Batch Exploration**: Set aside dedicated time slots for systematic exploration
- **Team Collaboration**: Multiple team members can work on different filtered views simultaneously
- **Quality Over Quantity**: Focus on high-DR, relevant sites rather than exploring everything

---

### Link Highlighting

#### Purpose
Instantly visualize all external links on any webpage with color-coded highlighting based on link attributes.

#### How to Use

1. **Automatic Activation:**
   - Visit any webpage
   - Extension automatically scans and highlights external links
   - No manual action needed

2. **Color Code:**
   - 🟢 **Green**: dofollow external links (pass SEO value)
   - 🔴 **Red**: nofollow external links (don't pass SEO value)
   - No highlight: internal links

3. **Sidebar Information:**
   - Open BacklinkPilot sidebar
   - View statistics:
     - Total external links
     - Dofollow count
     - Nofollow count
   - See complete list with anchor text and URLs

4. **Navigate to Links:**
   - Click any link in the sidebar list
   - Page automatically scrolls to that link
   - Link briefly flashes for easy identification

#### Use Cases

- **Opportunity Assessment**: Quickly see if a page has many external links (may reduce your link's value)
- **Link Type Verification**: Check if existing backlinks are dofollow or nofollow
- **Competitor Analysis**: See which sites competitors link to

---

### Product Management

#### Purpose
Centrally manage information about your products/websites that you want to promote through backlink building.

#### How to Use

1. **Access Product Management:**
   - Open BacklinkPilot sidebar
   - Navigate to "Products" or "Product Management" tab

2. **Add New Product:**
   - Click "Add Product" button
   - Fill in product information:
     - **Name**: Display name (e.g., "My SEO Tool")
     - **URL**: Full product URL (e.g., `https://myseotool.com`)
     - **Keywords**: Anchor text variations (e.g., "SEO tool, SEO software, backlink tool")
     - **Email**: (Optional) Email for comment forms
     - **Description**: Brief description for AI context (e.g., "An all-in-one SEO tool for backlink analysis and competitor research")
   - Click "Save"

3. **Edit Product:**
   - Click edit icon next to any product
   - Update information
   - Click "Save"

4. **Delete Product:**
   - Click delete icon next to product
   - Confirm deletion

5. **Select Active Product:**
   - Use dropdown to select which product is currently active
   - Active product is used for AI comment generation

#### Tips

- **Detailed Descriptions**: Better product descriptions lead to more contextually relevant AI comments
- **Multiple Keywords**: Provide 3-5 keyword variations for natural anchor text diversity
- **Sync Across Devices**: Product data syncs via Chrome account, accessible on all your devices
- **Regular Updates**: Keep product descriptions current as your offerings evolve

---

### AI Comment Generation

#### Purpose
Generate natural, human-like English comments for blogs and forums that either discuss content or cleverly promote your product.

#### How to Use

##### Content Comment Mode (No Product Promotion)

1. **Open Target Page:**
   - Navigate to a blog post or article where you want to comment

2. **Open Extension:**
   - Click BacklinkPilot icon to open sidebar
   - Navigate to "Comment Generator" tab

3. **Select Mode:**
   - Choose "Content Comment" mode
   - This generates pure discussion comments without product mentions

4. **Generate:**
   - Click "Generate Comment" button
   - Wait for AI to analyze page and generate comment

5. **Review:**
   - Read the generated English comment
   - Check Chinese translation to verify tone and meaning
   - Ensure comment is relevant and natural-sounding

6. **Auto-Fill:**
   - Click "Auto-Fill" button
   - Extension locates comment input box and fills in the comment
   - **Manually review** before clicking site's submit button

##### Product Comment Mode (With Product Promotion)

1. **Select Product:**
   - Ensure correct product is selected in dropdown
   - Verify product information is current

2. **Choose Link Format:**
   - **Plain Text URL**: `https://example.com`
   - **HTML Link**: `<a href="https://example.com">anchor text</a>`
   - **Markdown**: `[anchor text](https://example.com)`
   - **BBCode**: `[url=https://example.com]anchor text[/url]`

3. **Configure Link Attributes (HTML Only):**
   - Open in new tab: ☑️ `target="_blank"`
   - Rel attribute:
     - Dofollow (default)
     - Nofollow (`rel="nofollow"`)
     - Sponsored (`rel="sponsored"`)
     - UGC (`rel="ugc"`)

4. **Generate:**
   - Click "Generate Comment"
   - AI creates comment that naturally mentions your product
   - Comment includes link in chosen format

5. **Review & Edit:**
   - Read English comment
   - Check Chinese translation
   - **Important**: Ensure the promotion feels natural, not spammy
   - Edit if necessary (click "Edit" button)

6. **Auto-Fill:**
   - Click "Auto-Fill" button
   - Extension fills comment into input box
   - Manually review and submit

#### Comment Quality Tips

- ✅ **Be Specific**: Comments referencing specific points in the article get better reception
- ✅ **Add Value**: Share insights, ask questions, or provide additional perspective
- ✅ **Stay Relevant**: Ensure product mention is contextually appropriate
- ✅ **Vary Your Style**: Don't use the same comment pattern on every site
- ❌ **Avoid Over-Promotion**: Blatant advertising gets deleted and harms reputation
- ❌ **Don't Spam**: Quality over quantity - 5 great comments > 50 mediocre ones

#### Comment Examples

**Good Content Comment:**
> "Great insights on mobile-first indexing! I've noticed the same trend in my recent audits - pages optimized for mobile are ranking significantly better even in desktop searches. One thing I'd add is the importance of Core Web Vitals, especially LCP on mobile connections. Have you found any particular tools especially helpful for mobile optimization testing?"

**Good Product Comment:**
> "This is a comprehensive guide to competitor backlink analysis. I've been using similar strategies with [My SEO Tool](https://myseotool.com) and found that focusing on broken backlink opportunities often yields the fastest wins. The section on analyzing anchor text distribution is spot-on - it's amazing how many sites overlook this aspect. Thanks for sharing!"

**Bad Comment (Too Promotional):**
> "Nice post. Check out My SEO Tool at https://myseotool.com - it's the best backlink analysis tool ever! We have amazing features and great pricing. Sign up now!"

---

## Tips & Best Practices

### Data Collection Best Practices

1. **Regular Collection**: Export Ahrefs data weekly to catch new backlink opportunities early
2. **Diversify Sources**: Analyze multiple competitors to build a comprehensive opportunity list
3. **Clean Your Data**: Regularly review and remove low-quality or irrelevant domains from Feishu
4. **Use Filters**: Create multiple Feishu views for different campaigns or priorities

### Exploration Efficiency

1. **Set Daily Goals**: Aim to explore 10-20 quality sites per day rather than rushing through 100
2. **Take Notes**: Document site requirements (e.g., "approval required", "accepts HTML links")
3. **Prioritize**: Focus on high-DR sites in your niche first
4. **Follow Up**: Set reminders in Feishu for sites requiring approval or contact

### Comment Strategy

1. **Warm Up**: Start with pure content comments to build credibility before adding product links
2. **Personalize**: Mention the author by name or reference specific points in their article
3. **Timing**: Comment on recent articles (within 1-2 weeks of publication) for best visibility
4. **Engage**: Return to respond if others reply to your comment - builds authority
5. **Track Results**: Note which comments get approved/rejected to refine your approach

### Team Collaboration

1. **Assign Territories**: Give team members specific niches or DR ranges
2. **Share Insights**: Use Feishu notes to share successful comment strategies
3. **Weekly Reviews**: Hold brief meetings to discuss best performing sites
4. **Quality Control**: Have experienced team member spot-check AI-generated comments

---

## Troubleshooting

### Extension Button Stays Gray on Ahrefs

**Problem**: Extension doesn't detect Ahrefs data

**Solutions**:
- ✅ Ensure you're on the correct page: `https://ahrefs.com/backlink-checker`
- ✅ Wait for page to fully load (progress bar completes)
- ✅ Try refreshing the page
- ✅ Check browser console for errors (F12 → Console tab)
- ✅ Verify extension has necessary permissions in `chrome://extensions/`

### Feishu Connection Test Fails

**Problem**: "Test Feishu Connection" shows error

**Solutions**:
- ✅ Verify App ID and App Secret are correct (no extra spaces)
- ✅ Ensure App Token and Table ID match your Bitable URL
- ✅ Check app permissions in Feishu Open Platform include:
  - `bitable:app`
  - `bitable:record`
- ✅ Try regenerating App Secret in Feishu Open Platform
- ✅ Verify your Feishu account has access to the Bitable

### AI Comment Generation Fails

**Problem**: Error message when generating comments

**Solutions**:
- ✅ Verify API key is valid and not expired
- ✅ Check API quota/credits remaining with your AI provider
- ✅ Ensure correct model name is specified
- ✅ Try switching to a different AI provider
- ✅ Check network connection
- ✅ Review browser console for detailed error message

### Auto-Fill Not Working

**Problem**: Comment doesn't fill into input box

**Solutions**:
- ✅ Look for comment input box manually - it might be in an unexpected location
- ✅ Some sites use complex editors (TinyMCE, CKEditor) - manual paste may be required
- ✅ Try clicking into comment box first, then retry auto-fill
- ✅ As fallback, use "Copy to Clipboard" and paste manually
- ✅ Check if site requires login before showing comment box

### Link Highlighting Not Appearing

**Problem**: External links aren't highlighted on page

**Solutions**:
- ✅ Refresh the page with extension enabled
- ✅ Some sites use JavaScript to load links - wait a few seconds after page load
- ✅ Ensure extension has access to the site (not blocked in chrome://extensions/)
- ✅ Try opening BacklinkPilot sidebar to trigger analysis
- ✅ Check browser console for errors

---

## FAQ

### General Questions

**Q: Is BacklinkPilot free?**
A: The extension itself is free and open-source. However, you need accounts with:
- Ahrefs (paid service for backlink data)
- Feishu/Lark (free tier available)
- AI service provider (Gemini/DeepSeek/OpenRouter - various pricing)
- SERP API (tuningsearch.com - various pricing)

**Q: Can I use BacklinkPilot without Ahrefs?**
A: The Ahrefs data collection feature requires Ahrefs, but you can manually add backlink opportunities to your Feishu Bitable and use all other features (exploration, link highlighting, AI comments).

**Q: Does BacklinkPilot work on Firefox or Safari?**
A: Currently Chrome-only (Manifest V3). Chromium-based browsers (Edge, Brave) should work. Firefox/Safari support may come in future versions.

### Data & Privacy

**Q: Where is my data stored?**
A:
- Configuration and product data: Locally in Chrome storage (synced via Chrome account)
- Backlink data: Your Feishu Bitable (you control this)
- No data is sent to BacklinkPilot servers (we don't have any!)

**Q: Is my API key secure?**
A: API keys are stored locally in Chrome storage. Never share your keys publicly. The extension only sends keys to the respective service APIs (Feishu, AI provider, SERP API).

**Q: Can my team see my products?**
A: Product data syncs via your Chrome account, not Feishu. If you want to share product configs with team, you'll need to export/import (future feature) or manually recreate.

### Features

**Q: Can I generate comments in languages other than English?**
A: Currently, AI generates English comments only. Multi-language support is planned for future versions.

**Q: How does domain deduplication work?**
A: When exporting from Ahrefs, the extension checks if a domain already exists in your Feishu table. If yes, it skips that record. This is based on the "Domain" column.

**Q: Can I customize the AI comment tone/style?**
A: Not yet in UI, but this is a planned feature. Currently, you can edit the generated comment before posting.

**Q: What's the difference between Content and Product comment modes?**
A:
- **Content Comment**: Pure discussion, no product mention - great for building credibility
- **Product Comment**: Naturally weaves in product link - for actual backlink building

**Q: Which AI provider should I choose?**
A:
- **Gemini**: Best quality, moderate cost, good for high-value sites
- **DeepSeek**: Most cost-effective, good quality, great for bulk operations
- **OpenRouter**: Access to multiple models, flexible, good for experimentation

### Workflow

**Q: What's the recommended workflow?**
A:
1. **Weekly**: Collect backlink opportunities from Ahrefs → Feishu
2. **Daily**: Explore 10-20 opportunities, update status in Feishu
3. **As Needed**: Generate and post comments on qualified sites
4. **Monthly**: Review success rates, adjust strategy

**Q: How many backlinks can I build per week?**
A: Quality matters more than quantity. Realistically:
- **Solo**: 5-15 quality backlinks per week
- **Small Team**: 20-50 per week
- Focus on high-DR, relevant sites rather than mass posting

**Q: Should I use Product Comment mode on every site?**
A: No! Mix strategies:
- First comment on a site: Content Comment (build trust)
- Follow-up comments: Product Comment (when contextually appropriate)
- High-authority sites: Be more subtle
- Niche communities: Pure discussion, occasional subtle mention

### Technical

**Q: Can I use multiple Feishu tables?**
A: Currently one table per configuration. To switch tables, update Table ID in settings. Multi-table support planned for future.

**Q: Does the extension slow down my browsing?**
A: Minimal impact. Link highlighting uses efficient DOM traversal. AI calls are async. Most users report no noticeable slowdown.

**Q: Can I contribute to the project?**
A: Yes! BacklinkPilot is open-source. Check [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## Getting Help

### Support Channels

- **GitHub Issues**: [Report bugs or request features](https://github.com/yourusername/backlink-pilot/issues)
- **Documentation**: [Read the PRD](./PRD.md) for technical details
- **Community**: [Join discussions](https://github.com/yourusername/backlink-pilot/discussions)

### Before Asking for Help

1. ✅ Check this User Guide thoroughly
2. ✅ Review [Troubleshooting](#troubleshooting) section
3. ✅ Search [existing GitHub issues](https://github.com/yourusername/backlink-pilot/issues)
4. ✅ Check browser console for error messages (F12 → Console)

### When Reporting Issues

Please include:
- Extension version (from chrome://extensions/)
- Browser version (e.g., Chrome 120)
- Steps to reproduce the issue
- Error messages (from browser console if applicable)
- Screenshots if relevant

---

## Appendix: Keyboard Shortcuts

Coming in future version! Planned shortcuts:

- `Alt+N`: Next backlink in exploration
- `Alt+G`: Generate comment
- `Alt+F`: Auto-fill comment
- `Alt+C`: Copy comment to clipboard

---

**Last Updated**: 2025-12-10
**Version**: 1.0

Made with ❤️ for efficient SEO professionals
