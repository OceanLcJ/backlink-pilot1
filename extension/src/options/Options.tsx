import { useState, useEffect } from 'react'
import { getSettings, saveSettings, clearAllData } from '@/utils/storage'
import type { ExtensionSettings, Product } from '@/types'
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  setActiveProduct,
  getActiveProduct,
  validateProductData
} from '@/utils/products'
import { testConnection } from '@/services/feishu'

export default function Options() {
  // Settings state
  const [settings, setSettings] = useState<ExtensionSettings>({
    aiProvider: 'gemini',
    apiKey: '',
    defaultMode: 'content',
    preferredLanguage: 'en'
  })

  // Products state
  const [products, setProducts] = useState<Product[]>([])
  const [activeProductId, setActiveProductId] = useState<string | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showProductForm, setShowProductForm] = useState(false)

  // UI state
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [activeTab, setActiveTab] = useState<'ai' | 'feishu' | 'products'>('ai')

  /**
   * Load settings and products on mount
   */
  useEffect(() => {
    loadData()
  }, [])

  /**
   * Listen for storage changes to sync data across pages (DRY principle - bidirectional sync)
   */
  useEffect(() => {
    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      // Only react to sync storage changes
      if (areaName !== 'sync') return

      // Check if products or activeProductId changed
      if (changes['products'] || changes['activeProductId']) {
        console.log('[Options] Storage changed, reloading data...')
        loadData()
      }
    }

    // Add storage change listener
    chrome.storage.onChanged.addListener(handleStorageChange)

    // Cleanup listener on unmount
    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange)
    }
  }, [])

  const loadData = async () => {
    const loadedSettings = await getSettings()
    setSettings(loadedSettings)

    const loadedProducts = await getAllProducts()
    setProducts(loadedProducts)

    const active = await getActiveProduct()
    setActiveProductId(active?.id || null)
  }

  /**
   * Handle settings field changes
   */
  const handleSettingsChange = (field: keyof ExtensionSettings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }))
  }

  /**
   * Save settings
   */
  const handleSaveSettings = async () => {
    setSaving(true)
    setMessage(null)

    try {
      await saveSettings(settings)
      setMessage({ type: 'success', text: 'Settings saved successfully! (￣▽￣)ゞ' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to save settings'
      })
    } finally {
      setSaving(false)
    }
  }

  /**
   * Test Feishu connection
   */
  const handleTestFeishu = async () => {
    if (!settings.feishuAppId || !settings.feishuAppSecret ||
        !settings.feishuAppToken || !settings.feishuTableId) {
      setMessage({ type: 'error', text: 'Please fill in all Feishu credentials!' })
      return
    }

    setTesting(true)
    setMessage(null)

    try {
      const success = await testConnection(
        settings.feishuAppId,
        settings.feishuAppSecret,
        settings.feishuAppToken,
        settings.feishuTableId
      )

      if (success) {
        setMessage({ type: 'success', text: 'Feishu connection successful! (￣▽￣)/' })
      } else {
        setMessage({ type: 'error', text: 'Feishu connection failed. Check your credentials.' })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Connection test failed'
      })
    } finally {
      setTesting(false)
    }
  }

  /**
   * Handle product form submit
   */
  const handleProductSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    const productData = {
      name: formData.get('name') as string,
      url: formData.get('url') as string,
      keywords: formData.get('keywords') as string,
      email: formData.get('email') as string || undefined,
      description: formData.get('description') as string
    }

    // Validate
    const errors = validateProductData(productData)
    if (errors.length > 0) {
      setMessage({ type: 'error', text: errors.join(', ') })
      return
    }

    try {
      if (editingProduct) {
        // Update existing
        await updateProduct(editingProduct.id, productData)
        setMessage({ type: 'success', text: 'Product updated! (￣▽￣)ゞ' })
      } else {
        // Create new
        await createProduct(productData)
        setMessage({ type: 'success', text: 'Product created! (￣▽￣)/' })
      }

      // Reload products
      await loadData()

      // Close form
      setShowProductForm(false)
      setEditingProduct(null)
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to save product'
      })
    }
  }

  /**
   * Handle product delete
   */
  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this product? This action cannot be undone!')) {
      return
    }

    try {
      await deleteProduct(id)
      await loadData()
      setMessage({ type: 'success', text: 'Product deleted!' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to delete product'
      })
    }
  }

  /**
   * Handle active product change
   */
  const handleSetActiveProduct = async (id: string) => {
    try {
      await setActiveProduct(id)
      setActiveProductId(id)
      setMessage({ type: 'success', text: 'Active product updated!' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to set active product'
      })
    }
  }

  /**
   * Clear all data
   */
  const handleClearData = async () => {
    if (!confirm('Clear ALL data? This cannot be undone! (Are you sure, dummy?)')) {
      return
    }

    try {
      await clearAllData()
      await loadData()
      setMessage({ type: 'success', text: 'All data cleared!' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to clear data'
      })
    }
  }

  return (
    <div className="options-container">
      <header className="options-header">
        <h1>⚙️ BacklinkPilot Settings</h1>
        <p>Configure your AI services, Feishu integration, and product management</p>
      </header>

      <main className="options-content">
        {/* Message Banner */}
        {message && (
          <div className={`message-banner ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs-nav">
          <button
            className={activeTab === 'ai' ? 'tab-active' : ''}
            onClick={() => setActiveTab('ai')}
          >
            🤖 AI Settings
          </button>
          <button
            className={activeTab === 'feishu' ? 'tab-active' : ''}
            onClick={() => setActiveTab('feishu')}
          >
            📊 Feishu Integration
          </button>
          <button
            className={activeTab === 'products' ? 'tab-active' : ''}
            onClick={() => setActiveTab('products')}
          >
            📦 Product Management
          </button>
        </div>

        {/* AI Settings Tab */}
        {activeTab === 'ai' && (
          <div className="tab-content">
            <section className="settings-section">
              <h2 className="section-title">AI Service Configuration</h2>

              <div className="form-group">
                <label htmlFor="aiProvider">AI Provider</label>
                <select
                  id="aiProvider"
                  value={settings.aiProvider}
                  onChange={e => handleSettingsChange('aiProvider', e.target.value)}
                  className="form-select"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
                <p className="form-hint">Choose your AI service provider</p>
              </div>

              <div className="form-group">
                <label htmlFor="apiKey">API Key</label>
                <input
                  id="apiKey"
                  type="password"
                  value={settings.apiKey}
                  onChange={e => handleSettingsChange('apiKey', e.target.value)}
                  className="form-input"
                  placeholder="Enter your API Key"
                />
                <p className="form-hint">
                  Your API key is stored securely in browser local storage.
                  <br />
                  <strong>Pure client-side:</strong> Extension calls AI APIs directly, no backend needed!
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="defaultMode">Default Comment Mode</label>
                <select
                  id="defaultMode"
                  value={settings.defaultMode}
                  onChange={e => handleSettingsChange('defaultMode', e.target.value as 'content' | 'promotional')}
                  className="form-select"
                >
                  <option value="content">Content Comment</option>
                  <option value="promotional">Promotional Comment</option>
                </select>
                <p className="form-hint">
                  Content: Focus on discussing content<br />
                  Promotional: Subtly promote products
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="preferredLanguage">Preferred Language</label>
                <select
                  id="preferredLanguage"
                  value={settings.preferredLanguage}
                  onChange={e => handleSettingsChange('preferredLanguage', e.target.value)}
                  className="form-select"
                >
                  <option value="en">English</option>
                  <option value="zh">中文</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                </select>
              </div>
            </section>

            <div className="options-actions">
              <button onClick={handleSaveSettings} disabled={saving} className="save-button">
                {saving ? 'Saving...' : '💾 Save Settings'}
              </button>
            </div>
          </div>
        )}

        {/* Feishu Integration Tab */}
        {activeTab === 'feishu' && (
          <div className="tab-content">
            <section className="settings-section">
              <h2 className="section-title">Feishu Bitable Configuration</h2>
              <p className="section-description">
                Configure Feishu (Lark) multidimensional table integration for backlink data management.
              </p>

              <div className="form-group">
                <label htmlFor="feishuAppId">App ID</label>
                <input
                  id="feishuAppId"
                  type="text"
                  value={settings.feishuAppId || ''}
                  onChange={e => handleSettingsChange('feishuAppId', e.target.value)}
                  className="form-input"
                  placeholder="cli_xxxxxxxxxxxxxxxx"
                />
              </div>

              <div className="form-group">
                <label htmlFor="feishuAppSecret">App Secret</label>
                <input
                  id="feishuAppSecret"
                  type="password"
                  value={settings.feishuAppSecret || ''}
                  onChange={e => handleSettingsChange('feishuAppSecret', e.target.value)}
                  className="form-input"
                  placeholder="Enter your App Secret"
                />
              </div>

              <div className="form-group">
                <label htmlFor="feishuAppToken">App Token (Bitable ID)</label>
                <input
                  id="feishuAppToken"
                  type="text"
                  value={settings.feishuAppToken || ''}
                  onChange={e => handleSettingsChange('feishuAppToken', e.target.value)}
                  className="form-input"
                  placeholder="From URL: feishu.cn/base/{app_token}"
                />
                <p className="form-hint">
                  Found in Bitable URL: feishu.cn/base/<strong>{'{app_token}'}</strong>
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="feishuTableId">Table ID</label>
                <input
                  id="feishuTableId"
                  type="text"
                  value={settings.feishuTableId || ''}
                  onChange={e => handleSettingsChange('feishuTableId', e.target.value)}
                  className="form-input"
                  placeholder="tblxxxxxxxxx"
                />
                <p className="form-hint">
                  Found in Bitable URL: ?table=<strong>{'{table_id}'}</strong>
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="serpApiKey">SERP API Key (tuningsearch.com)</label>
                <input
                  id="serpApiKey"
                  type="password"
                  value={settings.serpApiKey || ''}
                  onChange={e => handleSettingsChange('serpApiKey', e.target.value)}
                  className="form-input"
                  placeholder="Enter your SERP API key (optional)"
                />
                <p className="form-hint">
                  Used for website analysis. Get your key at tuningsearch.com
                </p>
              </div>
            </section>

            <div className="options-actions">
              <button onClick={handleTestFeishu} disabled={testing} className="test-button">
                {testing ? 'Testing...' : '🧪 Test Connection'}
              </button>
              <button onClick={handleSaveSettings} disabled={saving} className="save-button">
                {saving ? 'Saving...' : '💾 Save Settings'}
              </button>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="tab-content">
            <section className="settings-section">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Product Management</h2>
                  <p className="section-description">
                    Manage your products for promotional comments and link building.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingProduct(null)
                    setShowProductForm(true)
                  }}
                  className="add-button"
                >
                  ➕ Add Product
                </button>
              </div>

              {/* Product List */}
              {products.length === 0 ? (
                <div className="empty-state">
                  <p>No products yet. Add your first product to get started!</p>
                </div>
              ) : (
                <div className="products-list">
                  {products.map(product => (
                    <div key={product.id} className="product-card">
                      <div className="product-header">
                        <h3>{product.name}</h3>
                        <div className="product-actions">
                          <input
                            type="radio"
                            name="activeProduct"
                            checked={activeProductId === product.id}
                            onChange={() => handleSetActiveProduct(product.id)}
                            title="Set as active"
                          />
                          <button
                            onClick={() => {
                              setEditingProduct(product)
                              setShowProductForm(true)
                            }}
                            className="icon-button"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="icon-button danger"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                      <p className="product-url">🔗 {product.url}</p>
                      <p className="product-keywords">🔑 {product.keywords}</p>
                      {product.email && <p className="product-email">📧 {product.email}</p>}
                      <p className="product-description">{product.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Product Form Modal */}
              {showProductForm && (
                <div className="modal-overlay" onClick={() => setShowProductForm(false)}>
                  <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                    <form onSubmit={handleProductSubmit}>
                      <div className="form-group">
                        <label>Product Name *</label>
                        <input
                          name="name"
                          type="text"
                          className="form-input"
                          defaultValue={editingProduct?.name}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Product URL *</label>
                        <input
                          name="url"
                          type="url"
                          className="form-input"
                          defaultValue={editingProduct?.url}
                          placeholder="https://example.com"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Keywords (for anchor text) *</label>
                        <input
                          name="keywords"
                          type="text"
                          className="form-input"
                          defaultValue={editingProduct?.keywords}
                          placeholder="AI tool, productivity app"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Email (optional)</label>
                        <input
                          name="email"
                          type="email"
                          className="form-input"
                          defaultValue={editingProduct?.email}
                          placeholder="contact@example.com"
                        />
                      </div>

                      <div className="form-group">
                        <label>Description (for AI context) *</label>
                        <textarea
                          name="description"
                          className="form-textarea"
                          defaultValue={editingProduct?.description}
                          placeholder="Describe your product for AI to generate relevant comments..."
                          rows={4}
                          required
                        />
                      </div>

                      <div className="modal-actions">
                        <button type="button" onClick={() => setShowProductForm(false)} className="cancel-button">
                          Cancel
                        </button>
                        <button type="submit" className="save-button">
                          {editingProduct ? 'Update' : 'Create'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Data Management (Always visible at bottom) */}
        <section className="settings-section danger-zone">
          <h2 className="section-title">⚠️ Danger Zone</h2>
          <div className="form-group">
            <button onClick={handleClearData} className="danger-button">
              🗑️ Clear All Data
            </button>
            <p className="form-hint">Clear all settings, products, and cached data (cannot be undone!)</p>
          </div>
        </section>
      </main>

      <footer className="options-footer">
        <p>BacklinkPilot v0.1.0 - Made with ❤️ by 哈雷酱</p>
        <p>
          <a href="https://github.com/your-repo/backlink-pilot" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          {' · '}
          <a href="https://github.com/your-repo/backlink-pilot/issues" target="_blank" rel="noopener noreferrer">
            Report Issue
          </a>
        </p>
      </footer>
    </div>
  )
}
