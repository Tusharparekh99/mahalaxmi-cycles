import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { cleanText, formatINRCompact, roundMoney } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export function ProductsListPage() {
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [page, setPage] = useState(1);

  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="products"><div className="card card-body">Loading products...</div></AdminLayout>;

  const q = search.trim().toLowerCase();
  const list = adminData.products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q) && !(p.brand || '').toLowerCase().includes(q)) return false;
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
    return true;
  });

  const pageSize = 8;
  const maxP = Math.max(1, Math.ceil(list.length / pageSize));
  const safeP = Math.min(page, maxP);
  const slice = list.slice((safeP - 1) * pageSize, safeP * pageSize);

  const toggleProd = async (id) => {
    try {
      await api.toggleProduct(id);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast('Product status updated.', 'info');
    } catch (err) {
      toast(err.message, 'danger');
    }
  };

  return (
    <AdminLayout activeSection="products">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Management</h1>
          <p className="page-sub">Manage Bicycles, Tricycles, Gas Stoves, Accessories &amp; Spare Parts</p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link to="/admin/pricing" className="btn btn-outline">Manage Pricing</Link>
          <Link to="/admin/product-new" className="btn btn-primary">+ Add Product</Link>
        </div>
      </div>

      <div className="card adm-filter-bar" style={{ marginBottom: 14, padding: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search SKU, name or brand..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <CustomSelect
          style={{ width: 220 }}
          value={catFilter}
          options={[{ value: 'all', label: 'All Categories' }, ...adminData.categories.map((c) => ({ value: c.id, label: c.name }))]}
          onChange={(v) => { setCatFilter(v); setPage(1); }}
        />
      </div>

      <div className="card table-wrap">
        <table className="table table-responsive-cards">
          <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Sell Price</th><th>Stock</th><th>Public Web</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {slice.length === 0 ? (
              <tr><td colSpan={8} className="muted" style={{ textAlign: 'center', padding: 24 }}>No matching products found.</td></tr>
            ) : slice.map((p) => {
              const cat = adminData.categories.find((c) => c.id === p.categoryId);
              const stockCls = p.stock <= 0 ? 'badge-danger' : (p.stock <= p.minStock ? 'badge-warning' : 'badge-success');
              const shownPublic = p.active && p.arrived && Number(p.stock) > 0;
              return (
                <tr key={p.id}>
                  <td data-label="SKU"><strong>{p.code}</strong></td>
                  <td data-label="Product"><strong>{p.name}</strong><div className="muted" style={{ fontSize: 12 }}>{p.brand}</div></td>
                  <td data-label="Category">{cat?.name || 'Uncategorized'}</td>
                  <td data-label="Sell Price" className="num">{formatINRCompact(p.sellingPrice)}</td>
                  <td data-label="Stock"><span className={`badge ${stockCls}`}>{p.stock} {p.unit}</span></td>
                  <td data-label="Public Web">{shownPublic ? <span className="badge badge-success">Visible</span> : <span className="badge badge-neutral">Hidden</span>}</td>
                  <td data-label="Status"><span className={`badge ${p.active ? 'badge-info' : 'badge-danger'}`}>{p.active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <Link to={`/admin/product-edit/${encodeURIComponent(p.id)}`} className="btn btn-outline btn-sm">Edit</Link>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleProd(p.id)}>{p.active ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination totalItems={list.length} pageSize={pageSize} currentPage={safeP} onPageChange={setPage} />
    </AdminLayout>
  );
}

export function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { adminData, refreshAdmin, refreshPublic, toast } = useApp();

  const existing = isEdit ? adminData?.products.find((x) => x.id === id) : null;
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!adminData) return;
    if (isEdit && existing) {
      setForm({ ...existing, imageUrl: existing.imageUrls?.[0] || '' });
    } else if (!isEdit) {
      const nextNum = adminData.products.length + 1;
      setForm({
        code: `${adminData.settings.skuPrefix || 'SKU-'}${String(nextNum).padStart(4, '0')}`,
        barcode: '',
        name: '',
        categoryId: adminData.categories[0]?.id || '',
        subcategoryId: '',
        brand: '',
        description: '',
        specs: '',
        artType: 'bicycle',
        imageUrl: '',
        supplierPrice: 0,
        minSellingPrice: 0,
        sellingPrice: 0,
        stock: 0,
        minStock: 2,
        unit: 'Piece',
        arrived: true
      });
    }
  }, [adminData, isEdit, existing]);

  if (!adminData || !form) return <AdminLayout activeSection="products"><div className="card card-body">Loading product form...</div></AdminLayout>;

  const curCat = adminData.categories.find((c) => c.id === form.categoryId);
  const subcats = curCat?.subcategories || [];

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadProductImage(file);
      setForm((f) => ({ ...f, imageUrl: res.data.url }));
      toast('Product image uploaded.', 'success');
    } catch (err) {
      toast(err.message, 'danger');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = cleanText(form.name);
    const code = cleanText(form.code);
    const brand = cleanText(form.brand);
    if (!name || !code || !brand) {
      toast('Product Name, Code/SKU, and Brand cannot be blank.', 'danger');
      return;
    }
    const sup = roundMoney(form.supplierPrice);
    const minP = roundMoney(form.minSellingPrice);
    const sell = roundMoney(form.sellingPrice);
    if (sup < 0 || minP < 0 || sell < 0) { toast('Prices cannot be negative.', 'danger'); return; }
    if (minP < sup) { toast('Min Selling Price cannot be less than Supplier Price.', 'warning'); return; }
    if (sell < minP) { toast('Listed Selling Price cannot be less than Min Selling Price.', 'warning'); return; }

    const payload = {
      name,
      code,
      barcode: cleanText(form.barcode),
      brand,
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId || '',
      supplierPrice: sup,
      minSellingPrice: minP,
      sellingPrice: sell,
      stock: Math.max(0, Number(form.stock) || 0),
      minStock: Math.max(0, Math.floor(Number(form.minStock) || 0)),
      unit: form.unit,
      artType: form.artType,
      imageUrls: form.imageUrl ? [form.imageUrl] : [],
      arrived: Boolean(form.arrived),
      specs: cleanText(form.specs),
      description: cleanText(form.description)
    };

    setSaving(true);
    try {
      if (isEdit) await api.updateProduct(id, payload);
      else await api.createProduct(payload);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      toast(isEdit ? 'Product updated.' : 'Product added!', 'success');
      navigate('/admin/products');
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout activeSection="products">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="page-sub">SKU codes must be unique across MahaLaxmi Cycles</p>
        </div>
        <Link to="/admin/products" className="btn btn-outline">← Back to Products</Link>
      </div>
      <form className="card" onSubmit={handleSubmit}>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Product Name *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Product Code / SKU *</label><input className="input" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Barcode (Optional)</label><input className="input" value={form.barcode || ''} onChange={(e) => setForm({ ...form, barcode: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Brand *</label><input className="input" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
            <div className="form-group">
              <label className="form-label">Main Category *</label>
              <CustomSelect
                value={form.categoryId}
                options={adminData.categories.map((c) => ({ value: c.id, label: c.name }))}
                onChange={(val) => setForm({ ...form, categoryId: val, subcategoryId: '' })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <CustomSelect
                value={form.subcategoryId || ''}
                options={[{ value: '', label: '-- Select --' }, ...subcats.map((sc) => ({ value: sc.id, label: sc.name }))]}
                onChange={(val) => setForm({ ...form, subcategoryId: val })}
              />
            </div>
            <div className="form-group"><label className="form-label">Actual Supplier Price (₹) *</label><input className="input" type="number" step="0.01" min="0" required value={form.supplierPrice} onChange={(e) => setForm({ ...form, supplierPrice: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Min Selling Price (₹) *</label><input className="input" type="number" step="0.01" min="0" required value={form.minSellingPrice} onChange={(e) => setForm({ ...form, minSellingPrice: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Listed Selling Price (₹) *</label><input className="input" type="number" step="0.01" min="0" required value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} /></div>
            <div className="form-group">
              <label className="form-label">{isEdit ? 'Current Stock' : 'Opening Stock'}</label>
              <input className="input" type="number" min="0" readOnly={isEdit} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="form-group"><label className="form-label">Minimum Stock Alert Level</label><input className="input" type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></div>
            <div className="form-group">
              <label className="form-label">Unit of Measurement</label>
              <CustomSelect
                value={form.unit}
                options={['Piece', 'Set', 'Pair', 'Meter'].map((u) => ({ value: u, label: u }))}
                onChange={(val) => setForm({ ...form, unit: val })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Product Illustration Icon</label>
              <CustomSelect
                value={form.artType}
                options={['bicycle', 'mtb', 'kids-bike', 'tricycle', 'gas-glass', 'gas-stove', 'accessory', 'spare'].map((t) => ({ value: t, label: t }))}
                onChange={(val) => setForm({ ...form, artType: val })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Upload Product Image (Optional PNG/JPG/WEBP ≤ 2MB)</label>
              <input className="input" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImageUpload} />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 26 }}>
                <input type="checkbox" checked={Boolean(form.arrived)} onChange={(e) => setForm({ ...form, arrived: e.target.checked })} />
                Item Has Arrived (Show on Public Website)
              </label>
            </div>
            <div className="form-group full"><label className="form-label">Specifications</label><input className="input" value={form.specs || ''} onChange={(e) => setForm({ ...form, specs: e.target.value })} placeholder="Wheel size, burners, material..." /></div>
            <div className="form-group full"><label className="form-label">Product Description</label><textarea className="textarea" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button type="submit" disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : (isEdit ? 'Save Changes' : 'Save Product')}</button>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}
