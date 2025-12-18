# BacklinkPilot - Chrome Extension

> 🔗 An intelligent backlink opportunity discovery and AI comment generation tool for SEO professionals

## 📋 Project Overview

BacklinkPilot is a browser-based backlink building assistant tool that connects the entire SEO workflow from research to execution:

**Backlink Research (Ahrefs) → Resource Organization (Feishu Bitable) → Backlink Exploration/Filtering → AI-Assisted Comment Publishing**

### Core Features

- 📥 **Ahrefs Data Collection**: One-click export backlink data from Ahrefs to Feishu Bitable with automatic deduplication
- 🔍 **Backlink Exploration**: Sequential exploration of collected backlinks with automatic page analysis
- 🎯 **Link Highlighting**: Smart detection and highlighting of external links (dofollow/nofollow) on any page
- 🌐 **Website Analysis**: Automatic detection of website type, language, traffic regions, and topics
- 📦 **Product Management**: Centralized management of multiple products with sync across devices
- 🤖 **AI Comment Generation**: Generate natural, human-like English comments with two modes:
  - **Content Comment**: Pure discussion without product mentions
  - **Product Comment**: Cleverly embed product links with customizable formats (HTML/Markdown/BBCode)
- ⚙️ **Multi-AI Support**: Compatible with Gemini, DeepSeek, and OpenRouter
- 📊 **Feishu Integration**: Seamless data synchronization with Feishu Bitable for team collaboration

## 🏗️ 项目结构

```
backlink-pilot/
├── extension/          # Chrome 插件 (React + TypeScript + Vite)
│   ├── public/        # 静态资源
│   ├── src/
│   │   ├── background/    # Background Service Worker
│   │   ├── content/       # Content Scripts (页面注入脚本)
│   │   ├── sidepanel/     # Side Panel UI
│   │   ├── options/       # 配置页面
│   │   ├── utils/         # 工具函数
│   │   └── types/         # TypeScript 类型定义
│   ├── manifest.json  # Chrome 插件配置
│   └── vite.config.ts # Vite 构建配置
│
├── server/            # 后端服务 (Node.js + Express)
│   └── src/
│       ├── routes/        # API 路由
│       ├── services/      # 业务逻辑 (AI 调用等)
│       └── middleware/    # 中间件
│
└── README.md          # 项目文档
```

## 🚀 Development Status & Roadmap

### Phase 1 - Core Features (Current Version - MVP)

#### Data Collection & Management
- [x] Project initialization
- [ ] Ahrefs backlink data collection (API interception)
- [ ] Feishu Bitable integration (read/write with deduplication)
- [ ] Product management system (CRUD operations)
- [ ] Chrome storage sync for cross-device product data

#### Link Analysis & Exploration
- [ ] Page link scanning and analysis (dofollow/nofollow detection)
- [ ] External link highlighting (green for dofollow, red for nofollow)
- [ ] Backlink exploration mode (sequential navigation)
- [ ] Website information analysis (SERP + AI + language detection)

#### AI Comment Generation
- [ ] AI comment generation (support Gemini/DeepSeek/OpenRouter)
- [ ] Dual comment modes (Content/Product)
- [ ] Multiple link formats (Plain text/HTML/Markdown/BBCode)
- [ ] Auto-fill comment to page input fields
- [ ] Chinese translation preview

#### UI & Configuration
- [ ] Side panel UI development
- [ ] Configuration center (Feishu/SERP/AI credentials)
- [ ] Connection testing for all services
- [ ] Visual indicator for extension status (button color changes)

### Phase 2 - Enhanced Features (Future Iterations)

#### Advanced Data Management
- [ ] CSV/Excel data import to Feishu Bitable
- [ ] Intelligent filtering system (language, region, DR range, status)
- [ ] Batch operations on filtered results
- [ ] Export filtered data to multiple formats

#### Analytics & Reporting
- [ ] Success rate tracking for backlink building
- [ ] Comment approval rate monitoring
- [ ] Monthly progress reports
- [ ] Resource status dashboard

#### Integration Expansion
- [ ] Support for additional SEO tools (Semrush, Moz, etc.)
- [ ] More AI provider integrations
- [ ] Multi-language UI support
- [ ] Additional project management platform integrations

#### Productivity Features
- [ ] Multi-tab resource management
- [ ] Automated dead link checking
- [ ] Comment template system
- [ ] Keyboard shortcuts for common actions
- [ ] Version update notifications

---

## 📚 Documentation

- **[PRD.md](./PRD.md)** - Complete Product Requirements Document (English)
- **[USER_GUIDE.md](./USER_GUIDE.md)** - Detailed User Guide (Coming Soon)
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Technical Architecture Documentation (Coming Soon)
- **[CHANGELOG.md](./CHANGELOG.md)** - Version Change History (Coming Soon)

## 🛠️ 技术栈

### 前端 (Chrome Extension)
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **UI 组件**: 待定 (可选 shadcn/ui, Ant Design 等)
- **状态管理**: React Hooks
- **Chrome API**: Manifest V3

### 后端
- **运行时**: Node.js 18+
- **框架**: Express
- **语言**: TypeScript
- **AI 集成**: Gemini API / DeepSeek API

## 📦 安装与开发

### 1. 安装依赖

```bash
# 安装 Extension 依赖
cd extension
npm install

# 安装 Server 依赖
cd ../server
npm install
```

### 2. 开发模式

```bash
# 启动 Extension 开发模式
cd extension
npm run dev

# 启动 Server 开发模式
cd server
npm run dev
```

### 3. 构建生产版本

```bash
# 构建 Extension
cd extension
npm run build

# 构建 Server
cd server
npm run build
```

### 4. 加载插件到 Chrome

1. 打开 Chrome 浏览器,访问 `chrome://extensions/`
2. 开启右上角的「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `extension/dist` 目录

## 🔑 Configuration

### Prerequisites

Before using BacklinkPilot, you need to prepare the following credentials:

#### 1. Feishu Bitable Configuration
- **App ID** and **App Secret**: Create a custom app in Feishu Open Platform
- **App Token**: Identifier of your Bitable (multi-dimensional table)
- **Table ID**: Specific table within your Bitable for storing backlink data

📖 [How to get Feishu credentials →](https://open.feishu.cn/document/home/introduction-to-custom-app-development/self-built-application-development-process)

#### 2. SERP API Key
- Register at [tuningsearch.com](https://tuningsearch.com) for website analysis
- Obtain API key from your dashboard

#### 3. AI Service (Choose One)
- **Gemini**: Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
- **DeepSeek**: Get API key from [DeepSeek Platform](https://platform.deepseek.com)
- **OpenRouter**: Get API key from [OpenRouter](https://openrouter.ai)

### Initial Setup

1. **Install Extension**: Load the extension in Chrome (see installation steps above)
2. **Open Configuration Center**: Click extension icon → Settings
3. **Configure Services**:
   - Enter Feishu credentials and click "Test Feishu Connection"
   - Enter SERP API key and click "Test Connection"
   - Select AI provider and enter credentials, then click "Test"
4. **Set Up Products**:
   - Navigate to "Product Management" section
   - Add your first product with URL, keywords, and description
5. **Test the Extension**:
   - Visit any webpage to test link highlighting
   - Try generating a comment to verify AI integration

## 💡 Usage Examples

### Workflow 1: Collecting Backlinks from Ahrefs

1. Go to [Ahrefs Backlink Checker](https://ahrefs.com/backlink-checker)
2. Enter competitor's domain and view backlink results
3. Wait for extension button to turn **green** (indicating data detected)
4. Click the green export button
5. Data is automatically saved to Feishu Bitable with domain deduplication

### Workflow 2: Exploring Collected Backlinks

1. Configure filter conditions in your Feishu Bitable
2. Open extension sidebar → "Backlink Exploration" tab
3. Click "Next" to load and open the first matching backlink
4. Review the automatic analysis:
   - External links highlighted on page (green = dofollow, red = nofollow)
   - Website type, language, and traffic regions displayed in sidebar
5. Update status/notes in sidebar, which syncs back to Feishu
6. Click "Next" to continue to the next backlink

### Workflow 3: Generating AI Comments

1. On a blog post or article page, open extension sidebar
2. Select your active product from dropdown
3. Choose comment mode:
   - **Content Comment**: Pure discussion, no product mention
   - **Product Comment**: Include product link
4. If Product Comment, select link format (HTML/Markdown/BBCode/Plain)
5. Click "Generate Comment"
6. Review the English comment and Chinese translation
7. Click "Auto-fill" to insert into page's comment box
8. Review and submit the comment manually

---

## 📝 Development Guidelines

### Code Style
- Follow ESLint + Prettier configuration
- Use strict TypeScript type checking
- Maintain component single responsibility (SOLID principles)
- Prefer functional components with hooks

### Commit Convention
- Use Conventional Commits format
- Examples:
  - `feat: add Ahrefs data collection`
  - `fix: resolve comment auto-fill issue`
  - `docs: update README with new features`
  - `refactor: improve link detection logic`

### Architecture Principles
- **KISS**: Keep it simple and stupid - prioritize simplicity in code and design
- **YAGNI**: You aren't gonna need it - implement only current requirements
- **DRY**: Don't repeat yourself - extract reusable logic and components
- **SOLID**: Follow SOLID principles for maintainable, extensible code

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Report Issues**: Found a bug? [Open an issue](https://github.com/yourusername/backlink-pilot/issues)
2. **Feature Requests**: Have an idea? Share it in the issues
3. **Pull Requests**:
   - Fork the repository
   - Create a feature branch (`git checkout -b feature/amazing-feature`)
   - Commit your changes following conventional commits
   - Push to your branch
   - Open a Pull Request

### Development Setup for Contributors

```bash
# Fork and clone the repository
git clone https://github.com/yourusername/backlink-pilot.git
cd backlink-pilot

# Install dependencies
cd extension && npm install
cd ../server && npm install

# Create a new branch
git checkout -b feature/your-feature-name

# Make your changes and test thoroughly

# Commit following conventional commits
git commit -m "feat: add your amazing feature"

# Push and create PR
git push origin feature/your-feature-name
```

---

## 🙏 Acknowledgments

- [Ahrefs](https://ahrefs.com) for powerful SEO data
- [Feishu/Lark](https://www.feishu.cn) for excellent collaboration platform
- [Google Gemini](https://deepmind.google/technologies/gemini/) for AI capabilities
- [DeepSeek](https://www.deepseek.com) for cost-effective AI services
- [OpenRouter](https://openrouter.ai) for unified AI API access

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details

---

## 🔗 Links

- **Documentation**: [PRD.md](./PRD.md) | [User Guide](./USER_GUIDE.md) (Coming Soon)
- **Support**: [GitHub Issues](https://github.com/yourusername/backlink-pilot/issues)
- **Updates**: Check [CHANGELOG.md](./CHANGELOG.md) for version history (Coming Soon)

---

**Note**: This is an MVP version with continuous iterations and improvements planned ✨

Made with ❤️ for SEO professionals who value efficiency and quality
