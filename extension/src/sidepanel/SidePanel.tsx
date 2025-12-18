import { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  Settings,
  ChevronDown,
  Edit,
  Copy,
  X,
  Filter,
  ChevronRight,
} from 'lucide-react';
import type { Product } from '@/types';
import {
  getAllProducts,
  getActiveProduct,
  setActiveProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/utils/products';

export default function SidePanel() {
  const [activeTab, setActiveTab] = useState('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'view' | 'edit' | 'new'>('view');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    url: '',
    keywords: [] as string[],
    email: '',
    description: '',
  });

  const [newKeyword, setNewKeyword] = useState('');

  // New form state
  const [newForm, setNewForm] = useState({
    name: '',
    url: '',
    keywords: [] as string[],
    email: '',
    description: '',
  });

  const [newFormKeyword, setNewFormKeyword] = useState('');

  // Load products on mount
  useEffect(() => {
    loadProducts();
  }, []);

  // Listen for storage changes to sync products across Options page and SidePanel (DRY principle - centralized data sync)
  useEffect(() => {
    const handleStorageChange = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      // Only react to sync storage changes
      if (areaName !== 'sync') return;

      // Check if products or activeProductId changed
      if (changes['products'] || changes['activeProductId']) {
        console.log('[SidePanel] Storage changed, reloading products...');
        loadProducts();
      }
    };

    // Add storage change listener
    chrome.storage.onChanged.addListener(handleStorageChange);

    // Cleanup listener on unmount
    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const allProducts = await getAllProducts();
      setProducts(allProducts);

      const active = await getActiveProduct();
      if (active) {
        setSelectedProduct(active);
      } else if (allProducts.length > 0) {
        const firstProduct = allProducts[0];
        if (firstProduct) {
          setSelectedProduct(firstProduct);
          await setActiveProduct(firstProduct.id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载产品失败');
      console.error('[SidePanel] Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelect = async (product: Product) => {
    setSelectedProduct(product);
    setIsDropdownOpen(false);
    setViewMode('view');
    await setActiveProduct(product.id);
  };

  const handleEditClick = () => {
    if (!selectedProduct) return;

    setEditForm({
      name: selectedProduct.name,
      url: selectedProduct.url,
      keywords: selectedProduct.keywords.split(',').map(k => k.trim()).filter(k => k),
      email: selectedProduct.email || '',
      description: selectedProduct.description,
    });
    setViewMode('edit');
  };

  const handleNewProduct = () => {
    setNewForm({
      name: '',
      url: '',
      keywords: [],
      email: '',
      description: '',
    });
    setViewMode('new');
    setIsDropdownOpen(false);
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim()) {
      setEditForm({
        ...editForm,
        keywords: [...editForm.keywords, newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setEditForm({
      ...editForm,
      keywords: editForm.keywords.filter((_, i) => i !== index),
    });
  };

  const handleAddNewKeyword = () => {
    if (newFormKeyword.trim()) {
      setNewForm({
        ...newForm,
        keywords: [...newForm.keywords, newFormKeyword.trim()],
      });
      setNewFormKeyword('');
    }
  };

  const handleRemoveNewKeyword = (index: number) => {
    setNewForm({
      ...newForm,
      keywords: newForm.keywords.filter((_, i) => i !== index),
    });
  };

  const handleSaveEdit = async () => {
    if (!selectedProduct) return;

    setLoading(true);
    setError(null);

    try {
      // Validate form
      if (!editForm.url.trim()) {
        setError('网址不能为空');
        return;
      }

      if (editForm.keywords.length === 0) {
        setError('至少需要一个关键词');
        return;
      }

      // Use first keyword as name if name is empty
      const productName = editForm.name.trim() || editForm.keywords[0] || '';

      const updated = await updateProduct(selectedProduct.id, {
        name: productName,
        url: editForm.url.trim(),
        keywords: editForm.keywords.join(', '),
        email: editForm.email.trim(),
        description: editForm.description.trim(),
      });

      setSelectedProduct(updated);
      await loadProducts();
      setViewMode('view');
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
      console.error('[SidePanel] Failed to save product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setViewMode('view');
    setError(null);
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    if (!confirm(`确定要删除产品 "${selectedProduct.name}" 吗？`)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteProduct(selectedProduct.id);
      await loadProducts();

      // Select first product if available
      const allProducts = await getAllProducts();
      if (allProducts.length > 0) {
        const firstProduct = allProducts[0];
        if (firstProduct) {
          setSelectedProduct(firstProduct);
          await setActiveProduct(firstProduct.id);
        }
      } else {
        setSelectedProduct(null);
      }

      setViewMode('view');
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
      console.error('[SidePanel] Failed to delete product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    setLoading(true);
    setError(null);

    try {
      // Validate form
      if (!newForm.url.trim()) {
        setError('网址不能为空');
        return;
      }

      if (newForm.keywords.length === 0) {
        setError('至少需要一个关键词');
        return;
      }

      // Use first keyword as name if name is empty
      const productName = newForm.name.trim() || newForm.keywords[0] || '';

      const newProduct = await createProduct({
        name: productName,
        url: newForm.url.trim(),
        keywords: newForm.keywords.join(', '),
        email: newForm.email.trim(),
        description: newForm.description.trim(),
      });

      setSelectedProduct(newProduct);
      await loadProducts();
      setViewMode('view');
    } catch (err) {
      setError(err instanceof Error ? err.message : '添加失败');
      console.error('[SidePanel] Failed to add product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelNew = () => {
    setViewMode('view');
    setError(null);
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You can add a toast notification here
  };

  const handleRefresh = () => {
    loadProducts();
  };

  const handleOpenSettings = () => {
    chrome.runtime.openOptionsPage();
  };

  // Check if we have a valid product selected (KISS principle - simple boolean for state management)
  const hasProduct = products.length > 0 && selectedProduct != null;

  return (
    <div className="w-[360px] h-screen bg-white flex flex-col">
      {/* Top Navigation Tabs */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('home')}
            className={`pb-2 text-sm font-medium transition-colors relative ${
              activeTab === 'home'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            主页
            {activeTab === 'home' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('explore')}
            className={`pb-2 text-sm font-medium transition-colors relative ${
              activeTab === 'explore'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            链接勘探
            {activeTab === 'explore' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleNewProduct}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
            title="新增产品"
          >
            <Plus size={18} />
          </button>
          <button
            onClick={handleRefresh}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
            title="刷新"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={handleOpenSettings}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
            title="设置"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Error Message */}
        {error && (
          <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 text-sm">加载中...</div>
          </div>
        )}

        {/* Empty State - No Products */}
        {!loading && products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="text-4xl mb-4">😊</div>
            <p className="text-gray-600 text-base mb-2">请先选择一个产品</p>
            <p className="text-gray-400 text-sm mb-6">
              选择产品后可以筛选相关的外链资源
            </p>
            <button
              onClick={handleNewProduct}
              className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors"
            >
              添加第一个产品
            </button>
          </div>
        ) : !loading && (
          <>
            {/* Product Selection Dropdown */}
            <div className="mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full px-3 py-2 text-left text-sm border border-gray-300 rounded-lg hover:border-gray-400 transition-colors flex items-center justify-between bg-white"
                  >
                    <span className="text-gray-900 truncate">
                      {selectedProduct?.name || '点击选择一个产品'}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-gray-500 transition-transform flex-shrink-0 ml-2 ${
                        isDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                      {products.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => handleProductSelect(product)}
                          className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                            product.id === selectedProduct?.id
                              ? 'bg-blue-50 text-blue-600'
                              : 'text-gray-900'
                          }`}
                        >
                          {product.name}
                        </button>
                      ))}
                      <button
                        onClick={handleNewProduct}
                        className="w-full px-3 py-2 text-left text-sm text-blue-600 hover:bg-gray-50 transition-colors border-t border-gray-100 flex items-center gap-2"
                      >
                        <Plus size={16} />
                        <span>新增产品</span>
                      </button>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleEditClick}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selectedProduct}
                  title="编辑产品"
                >
                  <Edit size={18} />
                </button>
              </div>
            </div>

            {/* Product Information / Edit Form */}
            {viewMode === 'view' && selectedProduct && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-4">
                <div className="space-y-3">
                  {[
                    { label: '名称', value: selectedProduct.name },
                    { label: '邮箱', value: selectedProduct.email },
                    { label: '网站', value: selectedProduct.url },
                    { label: '关键词', value: selectedProduct.keywords },
                  ].map((item, index) => (
                    <div key={index} className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-gray-500 mb-1">
                          {item.label}
                        </div>
                        <div className="text-sm text-gray-900 break-all">
                          {item.value || '-'}
                        </div>
                      </div>
                      <button
                        className="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                        onClick={() => handleCopyToClipboard(item.value || '')}
                        title="复制"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewMode === 'edit' && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-4">
                <h3 className="text-base font-semibold text-gray-900 mb-4">
                  编辑产品
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      产品名称(可选)
                    </label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, name: e.target.value })
                      }
                      placeholder="留空将使用第一个关键词"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      网址(例如: https://example.com)
                    </label>
                    <input
                      type="text"
                      value={editForm.url}
                      onChange={(e) =>
                        setEditForm({ ...editForm, url: e.target.value })
                      }
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      关键词管理(锚文本)
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddKeyword();
                          }
                        }}
                        placeholder="添加新关键词"
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={handleAddKeyword}
                        className="w-9 h-9 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex-shrink-0"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    {editForm.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {editForm.keywords.map((keyword, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 text-sm text-gray-700 rounded-md"
                          >
                            <span>{keyword}</span>
                            <button
                              onClick={() => handleRemoveKeyword(index)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      邮箱(可选)
                    </label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm({ ...editForm, email: e.target.value })
                      }
                      placeholder="contact@example.com"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      描述(AI生成内容的上下文)
                    </label>
                    <textarea
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({ ...editForm, description: e.target.value })
                      }
                      placeholder="简短描述,用于评论生成的上下文参考。"
                      rows={4}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSaveEdit}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? '保存中...' : '保存更改'}
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleDeleteProduct}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 active:bg-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'new' && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-4">
                <h3 className="text-base font-semibold text-gray-900 mb-4">
                  添加新产品
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      产品名称(可选)
                    </label>
                    <input
                      type="text"
                      value={newForm.name}
                      onChange={(e) =>
                        setNewForm({ ...newForm, name: e.target.value })
                      }
                      placeholder="产品显示名称"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      留空时将使用第一个关键词作为显示名称
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      网址(例如: https://example.com)
                    </label>
                    <input
                      type="text"
                      value={newForm.url}
                      onChange={(e) =>
                        setNewForm({ ...newForm, url: e.target.value })
                      }
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      关键词管理(锚文本)
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newFormKeyword}
                        onChange={(e) => setNewFormKeyword(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddNewKeyword();
                          }
                        }}
                        placeholder="添加新关键词"
                        className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={handleAddNewKeyword}
                        className="w-9 h-9 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors flex-shrink-0"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    {newForm.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {newForm.keywords.map((keyword, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 text-sm text-gray-700 rounded-md"
                          >
                            <span>{keyword}</span>
                            <button
                              onClick={() => handleRemoveNewKeyword(index)}
                              className="text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      邮箱(可选)
                    </label>
                    <input
                      type="email"
                      value={newForm.email}
                      onChange={(e) =>
                        setNewForm({ ...newForm, email: e.target.value })
                      }
                      placeholder="contact@example.com"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1.5">
                      描述(AI生成内容的上下文)
                    </label>
                    <textarea
                      value={newForm.description}
                      onChange={(e) =>
                        setNewForm({ ...newForm, description: e.target.value })
                      }
                      placeholder="简短描述,用于评论生成的上下文参考。"
                      rows={4}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleAddProduct}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? '添加中...' : '添加产品'}
                    </button>
                    <button
                      onClick={handleCancelNew}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      取消
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Filter Status Section */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-4">
              <div className="text-center text-sm text-gray-600 mb-3">
                <span className="font-medium">0/0</span>{' '}
                <span className="inline-block">↑</span>
              </div>

              <button
                onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                className="w-full flex items-center justify-between text-left hover:bg-gray-50 rounded-lg p-2 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-700">
                    点击筛选开始查找外链机会
                  </span>
                </div>
                <ChevronRight
                  size={16}
                  className={`text-gray-400 transition-transform ${
                    isFilterExpanded ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isFilterExpanded && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    设置筛选条件来发现合适的外链资源
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Bottom Action Buttons */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex gap-2">
          <button
            disabled={!hasProduct}
            className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              hasProduct
                ? 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                : 'bg-blue-200 text-blue-300 cursor-not-allowed'
            }`}
          >
            内容评论
          </button>
          <button
            disabled={!hasProduct}
            className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              hasProduct
                ? 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
                : 'bg-blue-200 text-blue-300 cursor-not-allowed'
            }`}
          >
            产品评论
          </button>
          <button
            disabled={!hasProduct}
            className={`flex-1 px-4 py-2.5 text-sm font-medium border rounded-lg transition-colors ${
              hasProduct
                ? 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 active:bg-gray-100'
                : 'bg-gray-50 text-gray-300 border-gray-200 cursor-not-allowed'
            }`}
          >
            自动填充
          </button>
        </div>
      </div>
    </div>
  );
}
