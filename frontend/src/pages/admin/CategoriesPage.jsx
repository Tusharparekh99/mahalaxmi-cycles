import React, { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { cleanText } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';

export default function CategoriesPage() {
  const { adminData, refreshAdmin, refreshPublic, openModal, toast } = useApp();
  useScrollReveal([Boolean(adminData)]);
  if (!adminData) return <AdminLayout activeSection="categories"><div className="card card-body">Loading categories...</div></AdminLayout>;

  const sorted = [...adminData.categories].sort((a, b) => a.order - b.order);

  const openNewCategory = () => {
    openModal('New Main Category', (close) => {
      const Form = () => {
        const [name, setName] = useState('');
        const [description, setDescription] = useState('');
        const submit = async (e) => {
          e.preventDefault();
          if (!cleanText(name)) { toast('Category name cannot be blank.', 'danger'); return; }
          try {
            await api.createCategory({ name: cleanText(name), description: cleanText(description) });
            await Promise.all([refreshAdmin(), refreshPublic()]);
            toast('Category created.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-group" style={{ marginBottom: 10 }}><label className="form-label">Category Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="form-group" style={{ marginBottom: 12 }}><label className="form-label">Description</label><input className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            <button type="submit" className="btn btn-primary">Create Category</button>
          </form>
        );
      };
      return <Form />;
    });
  };

  const openEditCategory = (c) => {
    openModal('Edit Category', (close) => {
      const Form = () => {
        const [name, setName] = useState(c.name);
        const [description, setDescription] = useState(c.description || '');
        const submit = async (e) => {
          e.preventDefault();
          if (!cleanText(name)) { toast('Category name cannot be blank.', 'danger'); return; }
          try {
            await api.updateCategory(c.id, { name: cleanText(name), description: cleanText(description) });
            await Promise.all([refreshAdmin(), refreshPublic()]);
            toast('Category updated.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-group" style={{ marginBottom: 10 }}><label className="form-label">Category Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="form-group" style={{ marginBottom: 12 }}><label className="form-label">Description</label><input className="input" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        );
      };
      return <Form />;
    });
  };

  const openAddSub = (cid) => {
    openModal('Add Subcategory', (close) => {
      const Form = () => {
        const [name, setName] = useState('');
        const submit = async (e) => {
          e.preventDefault();
          if (!cleanText(name)) { toast('Subcategory name cannot be blank.', 'danger'); return; }
          try {
            await api.addSubcategory(cid, cleanText(name));
            await Promise.all([refreshAdmin(), refreshPublic()]);
            toast('Subcategory added.', 'success');
            close();
          } catch (err) { toast(err.message, 'danger'); }
        };
        return (
          <form onSubmit={submit}>
            <div className="form-group" style={{ marginBottom: 12 }}><label className="form-label">Subcategory Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <button type="submit" className="btn btn-primary">Add Subcategory</button>
          </form>
        );
      };
      return <Form />;
    });
  };

  const runAction = async (fn, successMsg) => {
    try {
      await fn();
      await Promise.all([refreshAdmin(), refreshPublic()]);
      if (successMsg) toast(successMsg, 'info');
    } catch (err) {
      toast(err.message, 'danger');
    }
  };

  return (
    <AdminLayout activeSection="categories">
      <div className="page-header">
        <div>
          <h1 className="page-title">Category &amp; Subcategory Management</h1>
          <p className="page-sub">Dynamic categories, display order &amp; safe deletion checks</p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-primary" onClick={openNewCategory}>+ New Main Category</button>
        </div>
      </div>

      <div className="grid-2">
        {sorted.map((c, idx) => {
          const prodCount = adminData.products.filter((p) => p.categoryId === c.id).length;
          return (
            <div key={c.id} className="card">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong>{idx + 1}. {c.name}</strong>
                  <span className={`badge ${c.active ? 'badge-success' : 'badge-danger'}`}>{c.active ? 'Active' : 'Inactive'}</span>
                  <span className="badge badge-neutral">{prodCount} products</span>
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={idx === 0} title="Move Up" onClick={() => runAction(() => api.reorderCategory(c.id, -1))}>↑</button>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={idx === sorted.length - 1} title="Move Down" onClick={() => runAction(() => api.reorderCategory(c.id, 1))}>↓</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditCategory(c)}>Edit</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openAddSub(c.id)}>+ Sub</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => runAction(() => api.toggleCategory(c.id))}>{c.active ? 'Hide' : 'Show'}</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => runAction(() => api.deleteCategory(c.id), 'Category removed.')}>Delete</button>
                </div>
              </div>
              <div className="card-body">
                <p className="muted" style={{ margin: '0 0 10px', fontSize: 12.5 }}>{c.description || ''}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(c.subcategories || []).map((sc) => (
                    <span key={sc.id} className="badge badge-info">
                      {sc.name}{' '}
                      <button
                        type="button"
                        onClick={() => runAction(() => api.deleteSubcategory(c.id, sc.id))}
                        style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: 700, padding: '0 2px' }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
