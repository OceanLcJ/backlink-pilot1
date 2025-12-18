# Contributing to BacklinkPilot

Thank you for your interest in contributing to BacklinkPilot! We welcome contributions from the community to make this tool even better for SEO professionals worldwide.

---

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Commit Convention](#commit-convention)
6. [Pull Request Process](#pull-request-process)
7. [Reporting Bugs](#reporting-bugs)
8. [Suggesting Features](#suggesting-features)
9. [Community](#community)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for everyone. Please be respectful and considerate in all interactions.

### Expected Behavior

- ✅ Use welcoming and inclusive language
- ✅ Respect differing viewpoints and experiences
- ✅ Accept constructive criticism gracefully
- ✅ Focus on what's best for the community
- ✅ Show empathy towards other community members

### Unacceptable Behavior

- ❌ Harassment, trolling, or insulting comments
- ❌ Personal or political attacks
- ❌ Publishing others' private information without permission
- ❌ Any conduct that could be considered inappropriate in a professional setting

---

## Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher
- **Git**: For version control
- **Chrome Browser**: For testing the extension
- **Code Editor**: VS Code recommended with TypeScript extension

### Fork and Clone

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/backlink-pilot.git
   cd backlink-pilot
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/backlink-pilot.git
   ```

### Install Dependencies

```bash
# Install extension dependencies
cd extension
npm install

# Install server dependencies
cd ../server
npm install
```

### Run Development Environment

```bash
# Terminal 1: Run extension in dev mode
cd extension
npm run dev

# Terminal 2: Run server (if needed)
cd server
npm run dev
```

### Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `extension/dist` directory

---

## Development Workflow

### Branch Strategy

We use a simplified Git Flow:

- **main**: Stable production-ready code
- **develop**: Integration branch for features (coming soon)
- **feature/xyz**: Feature branches
- **fix/xyz**: Bug fix branches
- **docs/xyz**: Documentation updates

### Creating a Feature Branch

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create and checkout a new feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. **Write code** following our [coding standards](#coding-standards)
2. **Test thoroughly** - ensure nothing breaks
3. **Update documentation** if needed
4. **Run linter**:
   ```bash
   npm run lint
   ```
5. **Run type check**:
   ```bash
   npm run type-check
   ```

### Committing Changes

Follow our [commit convention](#commit-convention):

```bash
git add .
git commit -m "feat: add AI comment translation feature"
```

### Pushing Changes

```bash
git push origin feature/your-feature-name
```

---

## Coding Standards

### Architecture Principles

We follow these principles strictly (see [ARCHITECTURE.md](./ARCHITECTURE.md) for details):

#### KISS (Keep It Simple, Stupid)
- Prioritize simplicity in all implementations
- Choose the most straightforward solution
- Avoid over-engineering

#### YAGNI (You Aren't Gonna Need It)
- Implement only current requirements
- Don't build for hypothetical future needs
- Remove unused code and dependencies

#### DRY (Don't Repeat Yourself)
- Extract reusable logic into utilities/components
- Create abstractions for repeated patterns
- Maintain single source of truth

#### SOLID Principles
- **S**ingle Responsibility: One component, one purpose
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Subtypes must be substitutable
- **I**nterface Segregation: Many specific interfaces over one general
- **D**ependency Inversion: Depend on abstractions, not implementations

### TypeScript Style

#### Type Annotations
```typescript
// ✅ Good: Explicit types for function parameters and return
function calculateDR(backlinks: number, domains: number): number {
  return Math.round((backlinks / domains) * 100);
}

// ❌ Bad: Implicit any types
function calculateDR(backlinks, domains) {
  return Math.round((backlinks / domains) * 100);
}
```

#### Interfaces Over Types (when possible)
```typescript
// ✅ Good: Use interface for object shapes
interface Product {
  id: string;
  name: string;
  url: string;
  keywords: string[];
}

// ⚠️ Acceptable: Use type for unions/intersections
type CommentMode = 'content' | 'product';
type LinkFormat = 'plain' | 'html' | 'markdown' | 'bbcode';
```

#### Null Safety
```typescript
// ✅ Good: Handle null/undefined explicitly
function getProductName(product: Product | null): string {
  return product?.name ?? 'Unknown Product';
}

// ❌ Bad: Potential runtime errors
function getProductName(product: Product): string {
  return product.name; // What if product is null?
}
```

### React Style

#### Functional Components with Hooks
```typescript
// ✅ Good: Functional component with proper types
interface CommentGeneratorProps {
  productId: string;
  mode: CommentMode;
}

export function CommentGenerator({ productId, mode }: CommentGeneratorProps) {
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // ... component logic

  return (
    // JSX
  );
}

// ❌ Bad: Class component (avoid in new code)
class CommentGenerator extends React.Component {
  // ...
}
```

#### Custom Hooks for Reusable Logic
```typescript
// ✅ Good: Extract reusable logic into custom hook
function useFeishuClient() {
  const [client, setClient] = useState<FeishuClient | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initClient() {
      const config = await getConfig();
      setClient(new FeishuClient(config.feishu));
      setLoading(false);
    }
    initClient();
  }, []);

  return { client, loading };
}
```

#### Props Destructuring
```typescript
// ✅ Good: Destructure props for readability
function LinkItem({ url, anchor, isNofollow }: LinkItemProps) {
  return <div>...</div>;
}

// ❌ Bad: Using props object directly
function LinkItem(props: LinkItemProps) {
  return <div>{props.anchor}</div>;
}
```

### File Organization

```
component/
├── ComponentName.tsx          # Main component
├── ComponentName.module.css   # Component styles (if needed)
├── ComponentName.test.tsx     # Unit tests
├── hooks/                     # Component-specific hooks
│   └── useComponentLogic.ts
└── utils/                     # Component-specific utilities
    └── helpers.ts
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Files | PascalCase for components, camelCase for utilities | `CommentGenerator.tsx`, `storage.ts` |
| Components | PascalCase | `CommentGenerator` |
| Functions | camelCase | `generateComment` |
| Variables | camelCase | `currentProduct` |
| Constants | UPPER_SNAKE_CASE | `MAX_COMMENT_LENGTH` |
| Interfaces | PascalCase with `I` prefix optional | `Product` or `IProduct` |
| Enums | PascalCase | `CommentMode` |

### Code Comments

```typescript
// ✅ Good: Explain WHY, not WHAT
// Use debouncing to prevent excessive API calls during rapid user input
const debouncedSearch = debounce(searchBacklinks, 300);

// ❌ Bad: Stating the obvious
// This function debounces the search
const debouncedSearch = debounce(searchBacklinks, 300);

// ✅ Good: Document complex logic
/**
 * Calculates Domain Rating based on backlink quality and quantity.
 * Algorithm considers:
 * - Number of referring domains
 * - Quality score of each domain (DR)
 * - Backlink position on page (higher = better)
 * - Anchor text relevance
 */
function calculateDomainRating(backlinks: Backlink[]): number {
  // ... implementation
}
```

---

## Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, no logic change)
- **refactor**: Code refactoring
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Maintenance tasks (dependencies, build, etc.)
- **ci**: CI/CD configuration changes

### Examples

```bash
# Feature
feat: add Ahrefs data collection with API interception

# Bug fix
fix: resolve comment auto-fill issue on WordPress sites

# Documentation
docs: update USER_GUIDE with troubleshooting section

# Refactoring
refactor: extract link analysis logic into separate utility

# Performance
perf: optimize DOM traversal in link highlighter

# Breaking change
feat!: change product management API interface

BREAKING CHANGE: Product interface now requires 'description' field
```

### Scope (Optional)

Add scope for clarity:

```bash
feat(ai): add DeepSeek provider support
fix(feishu): handle rate limiting errors
docs(readme): update installation instructions
```

---

## Pull Request Process

### Before Submitting

1. ✅ **Update your branch** with latest main:
   ```bash
   git checkout main
   git pull upstream main
   git checkout feature/your-feature
   git rebase main
   ```

2. ✅ **Run all checks**:
   ```bash
   npm run lint
   npm run type-check
   npm run test (if tests exist)
   npm run build
   ```

3. ✅ **Test manually** in Chrome browser

4. ✅ **Update documentation** if you changed:
   - User-facing features → Update USER_GUIDE.md
   - API/architecture → Update ARCHITECTURE.md
   - Configuration → Update README.md

### Creating Pull Request

1. **Push your branch** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Open Pull Request** on GitHub

3. **Fill PR template** with:
   - Clear description of changes
   - Screenshots/GIFs for UI changes
   - Testing steps
   - Related issue numbers

### PR Title Format

Follow same convention as commits:

```
feat: add website language detection
fix: resolve Feishu authentication timeout
docs: improve setup instructions
```

### PR Description Template

```markdown
## Description
Brief description of what this PR does

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested this change:
1. Step 1
2. Step 2
3. Expected result

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-reviewed the code
- [ ] Commented complex logic
- [ ] Updated documentation
- [ ] No new warnings or errors
- [ ] Tested in Chrome browser

## Related Issues
Closes #123
```

### Review Process

1. **Automated checks** must pass (linting, type-check, build)
2. **Maintainer review** - at least one approval required
3. **Address feedback** - make requested changes
4. **Final approval** - maintainer approves
5. **Merge** - maintainer will merge your PR

### After Merge

1. **Delete your feature branch**:
   ```bash
   git branch -d feature/your-feature-name
   git push origin --delete feature/your-feature-name
   ```

2. **Update your main branch**:
   ```bash
   git checkout main
   git pull upstream main
   ```

---

## Reporting Bugs

### Before Reporting

1. ✅ Search [existing issues](https://github.com/yourusername/backlink-pilot/issues)
2. ✅ Try latest version from main branch
3. ✅ Check [USER_GUIDE.md](./USER_GUIDE.md) troubleshooting section
4. ✅ Verify it's not a configuration issue

### Bug Report Template

Use this template when creating a bug report:

```markdown
**Describe the bug**
Clear description of what the bug is

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '....'
3. See error

**Expected behavior**
What you expected to happen

**Screenshots**
If applicable, add screenshots

**Environment:**
- Extension Version: [e.g., 0.1.0]
- Chrome Version: [e.g., 120.0.6099.109]
- OS: [e.g., Windows 11, macOS 14]

**Console Errors:**
```
Paste any errors from browser console (F12 → Console)
```

**Additional context**
Any other relevant information
```

---

## Suggesting Features

### Before Suggesting

1. ✅ Check [PRD.md](./PRD.md) to see if it's already planned
2. ✅ Search [existing feature requests](https://github.com/yourusername/backlink-pilot/issues?q=is%3Aissue+label%3Aenhancement)
3. ✅ Consider if it aligns with project goals

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
Clear description of the problem

**Describe the solution you'd like**
Clear description of what you want to happen

**Describe alternatives you've considered**
Alternative solutions or features you've considered

**Use Case**
Who would benefit and how?
- As a [user type]
- I want to [do something]
- So that [benefit]

**Additional context**
Mockups, examples, or any other context
```

---

## Community

### Getting Help

- **GitHub Discussions**: For questions and general discussion
- **GitHub Issues**: For bugs and feature requests
- **Email**: [your-email@example.com] for security concerns

### Recognition

We value all contributions! Contributors will be:
- Listed in project README
- Mentioned in release notes
- Acknowledged in CHANGELOG

### License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

## Development Resources

### Useful Links

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)

### Project Documentation

- [README.md](./README.md) - Project overview
- [PRD.md](./PRD.md) - Product requirements
- [USER_GUIDE.md](./USER_GUIDE.md) - User documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical architecture
- [CHANGELOG.md](./CHANGELOG.md) - Version history

---

## Questions?

If you have questions about contributing, feel free to:
- Open a [GitHub Discussion](https://github.com/yourusername/backlink-pilot/discussions)
- Comment on an existing issue
- Reach out to maintainers

Thank you for contributing to BacklinkPilot! Together we're making SEO link building more efficient for everyone. 🚀

---

**Last Updated**: 2025-12-10
