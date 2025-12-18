# BacklinkPilot 开发指南

> 本小姐精心准备的开发文档！按照步骤来，保证能跑起来～ (￣▽￣)ゞ

## 🌟 架构特点

**纯客户端方案 - 无需后端服务器！**

- ✅ **完全离线运行**：插件直接调用 AI 服务商 API，不需要自建后端
- ✅ **用户掌控数据**：API Key 存储在用户本地浏览器，不上传到任何服务器
- ✅ **隐私保护**：所有数据处理都在客户端完成
- ✅ **简化部署**：只需构建插件，无需部署服务器

## 📋 前置要求

- **Node.js**: 18+ (推荐使用最新 LTS 版本)
- **npm**: 9+ (或 pnpm/yarn)
- **Chrome 浏览器**: 最新版本
- **AI API Key**: Gemini / DeepSeek / OpenRouter 任选其一

## 🚀 快速开始

### 1. 安装依赖

```bash
# 安装 Extension 依赖
cd extension
npm install
```

**注意：** `server` 目录已废弃，现在是纯客户端架构！

### 2. 构建插件

```bash
cd extension
npm run build
```

生成的文件在 `extension/dist` 目录。

### 3. 加载插件到 Chrome

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角的「**开发者模式**」
4. 点击「**加载已解压的扩展程序**」
5. 选择 `extension/dist` 目录（如果没有，先运行 `npm run build`）

**注意：** Vite 开发模式下需要先 `npm run build` 生成 dist 目录，然后每次修改代码后需要手动刷新插件。

### 4. 配置插件

1. 点击 Chrome 工具栏的插件图标
2. 在弹出的侧边栏中点击「⚙️ 设置」
3. 配置以下信息：
   - **AI 提供商**: 选择你要使用的提供商（Gemini/DeepSeek/OpenRouter）
   - **API Key**: 输入你的 API Key
   - **默认评论模式**: 选择内容型或推广型
   - **首选语言**: 选择评论生成语言
4. 点击「💾 保存设置」

**如何获取 AI API Key：**

#### Gemini (推荐 - 免费额度较多)
1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 登录 Google 账号
3. 点击「Create API Key」
4. 复制 API Key

#### DeepSeek
1. 访问 [DeepSeek Platform](https://platform.deepseek.com/)
2. 注册并登录
3. 在 API Keys 页面创建新的 Key
4. 复制 API Key

#### OpenRouter
1. 访问 [OpenRouter](https://openrouter.ai/)
2. 注册并登录
3. 在设置中创建 API Key
4. 复制 API Key

## 🧪 测试功能

### 测试页面链接扫描

1. 访问任意网页（比如 GitHub、Medium、Dev.to 等）
2. 点击插件图标，打开侧边栏
3. 侧边栏应该自动显示页面所有链接
4. 外链会有 🔗 标记
5. 点击链接条目，页面会高亮对应链接

### 测试 AI 评论生成

**方式一：通过 Background Script 测试**

1. 打开 Chrome 扩展页面 `chrome://extensions/`
2. 找到 BacklinkPilot，点击「service worker」查看控制台
3. 在控制台中运行：

```javascript
// 测试评论生成
chrome.runtime.sendMessage({
  type: 'GENERATE_COMMENT',
  payload: {
    pageUrl: 'https://example.com/article',
    pageTitle: 'Example Article',
    context: 'This is a great article about web development...',
    mode: 'content',
    language: 'en'
  }
}, (response) => {
  console.log('Generated comment:', response)
})
```

**方式二：集成到侧边栏 UI（待开发）**

目前 MVP 版本侧边栏暂未集成 AI 评论生成按钮，后续可以添加。

## 📦 构建生产版本

```bash
cd extension
npm run build
```

生成的文件在 `extension/dist` 目录，可以直接打包发布到 Chrome Web Store。

**不需要部署后端服务器！** 插件是纯客户端运行的。

## 🐛 常见问题

### 1. 插件无法加载

**问题：** Chrome 提示「无法加载清单文件」

**解决：**
- 确保已运行 `npm run build`
- 检查 `extension/dist` 目录是否存在
- 确保 `manifest.json` 文件正确复制到 dist 目录

### 2. 侧边栏无法打开

**问题：** 点击插件图标没有反应

**解决：**
- 打开 Chrome DevTools 的 Console
- 检查是否有 JavaScript 错误
- 尝试重新加载插件（chrome://extensions/ → 刷新按钮）

### 3. AI API 调用失败

**问题：** 评论生成报错

**解决：**
- 检查是否已在设置中配置 API Key
- 确认 API Key 是否有效（可以在 AI 提供商控制台测试）
- 检查网络连接（插件需要访问 AI 服务商的 API）
- 查看 Background Service Worker 控制台日志
- 确认 AI 提供商的 API 配额是否用完

### 4. API Key 安全问题

**问题：** API Key 存储在客户端是否安全？

**解答：**
- API Key 使用 Chrome Storage Sync API 存储，有基本加密
- 只有用户本人可以访问自己的 API Key
- 不会上传到任何第三方服务器
- 建议使用 API Key 的限额和权限控制功能
- 如果担心安全，可以使用专门的测试 Key

### 5. 页面链接扫描不准确

**问题：** 某些链接没有被识别

**解决：**
- 检查页面是否使用了动态加载（SPA）
- Content Script 在 `document_idle` 时机注入，对于延迟加载的内容可能需要手动刷新
- 尝试点击侧边栏的「🔄 刷新分析」按钮

## 🔧 开发技巧

### 查看 Console 日志

- **Background Service Worker 日志**: `chrome://extensions/` → BacklinkPilot → 「service worker」链接
- **Content Script 日志**: 在目标页面打开 DevTools → Console
- **Side Panel 日志**: 右键点击侧边栏 → 检查

### 热更新

- **代码修改**: Vite 支持热更新，但需要手动刷新插件
- **无需后端重启**: 纯客户端架构，修改代码后只需重新构建插件

### 调试技巧

```typescript
// 在代码中添加调试日志
console.log('[BacklinkPilot Debug]', yourVariable)

// 使用 Chrome 的断点调试
debugger
```

## 📖 项目结构说明

```
backlink-pilot/
├── extension/              # Chrome 插件 (纯客户端)
│   ├── src/
│   │   ├── background/    # Background Service Worker
│   │   ├── content/       # Content Scripts
│   │   ├── sidepanel/     # 侧边栏 UI
│   │   ├── options/       # 配置页面
│   │   ├── services/      # 业务逻辑 (AI 调用等)
│   │   ├── utils/         # 工具函数
│   │   └── types/         # TypeScript 类型
│   └── dist/              # 构建输出（加载到 Chrome）
│
└── server/                # 🚫 已废弃 (旧的后端代码)
```

## 🎯 架构说明

### 为什么选择纯客户端方案？

**优点：**
1. **用户隐私**: API Key 和数据都在用户本地，不经过第三方服务器
2. **简化部署**: 不需要维护后端服务器，降低成本
3. **更好的性能**: 直接调用 AI API，减少中转延迟
4. **易于分发**: 用户只需安装插件，无需配置后端

**技术细节：**
- Chrome 插件有 `host_permissions: ["<all_urls>"]`，可以直接调用外部 API
- 使用 `chrome.storage.sync` 存储配置，数据自动同步到用户的所有设备
- AI 调用逻辑在 [extension/src/services/ai.ts](extension/src/services/ai.ts)
- Background Service Worker 处理消息路由和 AI 调用

## 🎯 下一步计划

当前是 **纯客户端 MVP 版本**，后续可以扩展的功能：

- [ ] 在侧边栏集成 AI 评论生成 UI
- [ ] 添加评论模板功能
- [ ] 支持更多 AI 提供商（Claude、ChatGPT 等）
- [ ] 添加 Ahrefs API 集成（外链价值评估）
- [ ] 添加飞书 API 集成（数据同步）
- [ ] 支持批量操作
- [ ] 多标签页管理
- [ ] 评论历史记录
- [ ] 导出数据功能

## 💡 贡献指南

如果你想贡献代码：

1. Fork 本项目
2. 创建特性分支（`git checkout -b feature/amazing-feature`）
3. 提交改动（`git commit -m 'Add amazing feature'`）
4. 推送到分支（`git push origin feature/amazing-feature`）
5. 开启 Pull Request

---

**遇到问题？** 在 GitHub Issues 提问，本小姐会尽快回复的～ (￣▽￣)ゞ
