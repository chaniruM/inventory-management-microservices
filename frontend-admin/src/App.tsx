import { useState, useEffect } from 'react';
import './index.css';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stockLevel: number;
  category: Category;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/inventory/products');
      if (!res.ok) throw new Error('Failed to fetch data');
      const data = await res.json();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/inventory/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  const [showForm, setShowForm] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stockLevel: '', categoryId: '' });

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const res = await fetch('/api/inventory/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName })
      });
      if (!res.ok) throw new Error('Failed to add category');
      setNewCategoryName('');
      setShowCategoryForm(false);
      fetchCategories();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddProduct = async () => {
    try {
      const res = await fetch('/api/inventory/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProduct.name,
          description: 'Added via UI',
          price: parseFloat(newProduct.price),
          stockLevel: parseInt(newProduct.stockLevel),
          category: { id: parseInt(newProduct.categoryId) || categories[0]?.id || 1 }
        })
      });
      if (!res.ok) throw new Error('Failed to add product');
      setNewProduct({ name: '', price: '', stockLevel: '', categoryId: '' });
      setShowForm(false);
      fetchProducts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSellProduct = async (id: number) => {
    try {
      const res = await fetch(`/api/inventory/products/${id}/sell`, { method: 'PUT' });
      if (!res.ok) throw new Error('Failed to sell product or out of stock');
      fetchProducts();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stockLevel), 0);
  const lowStockCount = products.filter(p => p.stockLevel > 0 && p.stockLevel <= 10).length;
  const outOfStockCount = products.filter(p => p.stockLevel === 0).length;

  return (
    <>
      <header className="dashboard-header">
        <h1>Inventory Management System</h1>
        <p>Enterprise Dashboard</p>
      </header>

      <main className="container">
        {error && (
          <div className="glass-panel" style={{ padding: '1rem', color: '#f87171', marginBottom: '2rem', borderColor: '#f87171' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        <div className="stats-grid">
          <div className="glass-panel stat-card">
            <span className="stat-title">Total Products</span>
            <span className="stat-value">{products.length}</span>
          </div>
          <div className="glass-panel stat-card">
            <span className="stat-title">Inventory Value</span>
            <span className="stat-value">${totalValue.toFixed(2)}</span>
          </div>
          <div className="glass-panel stat-card">
            <span className="stat-title">Low Stock Alerts</span>
            <span className="stat-value" style={{ color: lowStockCount > 0 ? '#fbbf24' : 'inherit' }}>
              {lowStockCount}
            </span>
          </div>
        </div>

        <div className="glass-panel" style={{ marginBottom: '3rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Category Management</h2>
            <button onClick={() => setShowCategoryForm(!showCategoryForm)} className="btn-small">
              {showCategoryForm ? 'Cancel' : '+ Add Category'}
            </button>
          </div>

          {showCategoryForm && (
            <div className="form-container" style={{ marginBottom: '1.5rem', borderRadius: '8px' }}>
              <div className="form-group">
                <label>Category Name</label>
                <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="e.g. Accessories" />
              </div>
              <button onClick={handleAddCategory}>Save Category</button>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {categories.length === 0 ? (
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No categories found.</span>
            ) : (
              categories.map(c => (
                <span key={c.id} className="badge in-stock" style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' }}>
                  {c.name}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel table-container">
          <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Product Catalog</h2>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancel' : '+ Add Product'}
              </button>
              <button onClick={fetchProducts} disabled={loading} style={{ background: 'transparent', border: '1px solid var(--border-color)' }}>
                {loading ? 'Refreshing...' : 'Refresh Data'}
              </button>
            </div>
          </div>

          {showForm && (
            <div className="form-container">
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="e.g. Wireless Mouse" />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newProduct.categoryId}
                  onChange={e => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                  style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-primary)', fontFamily: 'inherit' }}
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Price ($)</label>
                <input type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="29.99" />
              </div>
              <div className="form-group">
                <label>Initial Stock</label>
                <input type="number" value={newProduct.stockLevel} onChange={e => setNewProduct({ ...newProduct, stockLevel: e.target.value })} placeholder="50" />
              </div>
              <button onClick={handleAddProduct}>Save Product</button>
            </div>
          )}

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && !loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>
                    No products found. Please add some via the API!
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td style={{ color: 'var(--text-secondary)' }}>#{product.id}</td>
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td>
                      <span className="badge" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                        {categories.find(c => c.id === product.category?.id)?.name || 'None'}
                      </span>
                    </td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>{product.stockLevel}</td>
                    <td>
                      <span className={`badge ${product.stockLevel === 0 ? 'out-of-stock' : product.stockLevel <= 10 ? 'low-stock' : 'in-stock'}`}>
                        {product.stockLevel === 0 ? 'Out of Stock' : product.stockLevel <= 10 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-small"
                        onClick={() => handleSellProduct(product.id)}
                        disabled={product.stockLevel === 0}
                      >
                        Sell 1 Unit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}

export default App;
