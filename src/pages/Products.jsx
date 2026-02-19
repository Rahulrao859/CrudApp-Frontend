import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../services/api';

const CATEGORIES = ['crypto', 'stocks', 'forex', 'commodities', 'etf', 'other'];

const emptyForm = { name: '', description: '', price: '', category: 'crypto', stock: '' };

const Products = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [filterCategory, setFilterCategory] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = filterCategory ? { category: filterCategory } : {};
            const { data } = await api.get('/products', { params });
            setProducts(data.data);
        } catch (err) {
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProducts(); }, [filterCategory]);

    const openCreate = () => {
        setEditProduct(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEdit = (product) => {
        setEditProduct(product);
        setForm({
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category,
            stock: product.stock,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            await api.delete(`/products/${id}`);
            setSuccess('Product deleted successfully');
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Delete failed');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
            if (editProduct) {
                await api.put(`/products/${editProduct._id}`, payload);
                setSuccess('Product updated successfully');
            } else {
                await api.post('/products', payload);
                setSuccess('Product created successfully');
            }
            setShowModal(false);
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            const msg = err.response?.data?.error;
            setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Operation failed');
            setTimeout(() => setError(''), 4000);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Navbar />
            <div className="page-container">
                <div className="page-header">
                    <div>
                        <h1>Products</h1>
                        <p className="subtitle">Trading instruments & financial products</p>
                    </div>
                    {isAdmin && (
                        <button className="btn-primary" onClick={openCreate}>+ Add Product</button>
                    )}
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {/* Category Filter */}
                <div className="filter-bar">
                    <button
                        className={`filter-btn ${filterCategory === '' ? 'active' : ''}`}
                        onClick={() => setFilterCategory('')}
                    >All</button>
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            className={`filter-btn ${filterCategory === cat ? 'active' : ''}`}
                            onClick={() => setFilterCategory(cat)}
                        >{cat}</button>
                    ))}
                </div>

                {loading ? (
                    <div className="loading-spinner">Loading products...</div>
                ) : products.length === 0 ? (
                    <div className="empty-state">
                        <span>📦</span>
                        <p>No products found{filterCategory ? ` in "${filterCategory}"` : ''}.</p>
                        {isAdmin && <button className="btn-primary" onClick={openCreate}>Create First Product</button>}
                    </div>
                ) : (
                    <div className="products-grid">
                        {products.map((p) => (
                            <div key={p._id} className="product-card">
                                <div className="product-header">
                                    <span className={`category-badge ${p.category}`}>{p.category}</span>
                                    <span className="product-stock">Stock: {p.stock}</span>
                                </div>
                                <h3 className="product-name">{p.name}</h3>
                                <p className="product-desc">{p.description}</p>
                                <div className="product-footer">
                                    <span className="product-price">${Number(p.price).toLocaleString()}</span>
                                    {isAdmin && (
                                        <div className="product-actions">
                                            <button className="btn-edit" onClick={() => openEdit(p)}>Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(p._id)}>Delete</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editProduct ? 'Edit Product' : 'Create Product'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-group">
                                <label>Product Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Bitcoin ETF"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    placeholder="Product description..."
                                    required
                                    rows={3}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Price ($)</label>
                                    <input
                                        type="number"
                                        value={form.price}
                                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Stock</label>
                                    <input
                                        type="number"
                                        value={form.stock}
                                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                                        placeholder="100"
                                        min="0"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={submitting}>
                                    {submitting ? 'Saving...' : editProduct ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Products;
