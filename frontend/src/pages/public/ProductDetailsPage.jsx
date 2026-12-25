import React from 'react';
import { Link, useParams } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import { ProductArtSvg } from '../../components/SvgArt';
import { ProductCard } from './PublicShared';
import { useApp } from '../../context/AppContext';
import { buildWhatsAppUrl, formatINRCompact } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';
import { usePageSeo } from '../../utils/seo';

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const { publicData, loadingPublic, publicError, refreshPublic } = useApp();
  const s = publicData.settings;
  const p = publicData.products.find((item) => item.id === productId);

  usePageSeo(p ? {
    title: `${p.name} (${p.brand}) — MahaLaxmi Cycles Adalaj`,
    description: `${p.name} by ${p.brand} (${p.code}) at ₹${p.sellingPrice}. ${p.description || 'Available at MahaLaxmi Cycles, Adalaj, Gandhinagar.'}`,
    path: `/product/${encodeURIComponent(p.id)}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      sku: p.code,
      brand: { '@type': 'Brand', name: p.brand },
      description: p.description,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: Number(p.sellingPrice),
        availability: Number(p.stock) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
      }
    }
  } : {
    title: 'Product Details — MahaLaxmi Cycles',
    path: `/product/${encodeURIComponent(productId || '')}`
  });

  useScrollReveal([productId]);

  if (!p) {
    return (
      <PublicLayout activeRoute="products">
        <main className="pub-section">
          <div className="container">
            <div className="card" style={{ padding: 32, textAlign: 'center' }}>
              {loadingPublic ? (
                <>
                  <h2>Loading Product Details...</h2>
                  <p className="muted">Connecting to the live store catalogue.</p>
                </>
              ) : publicError ? (
                <>
                  <h2>Unable to Load Product</h2>
                  <p className="muted">Please try again in a moment.</p>
                  <button type="button" className="btn btn-primary" onClick={refreshPublic}>Try Again</button>
                </>
              ) : (
                <>
                  <h2>Product Currently Unavailable</h2>
                  <p className="muted">This product is out of stock or has not arrived yet.</p>
                  <Link to="/products" className="btn btn-primary">Back to Products</Link>
                </>
              )}
            </div>
          </div>
        </main>
      </PublicLayout>
    );
  }

  const cat = publicData.categories.find((c) => c.id === p.categoryId);
  const sub = cat?.subcategories?.find((sc) => sc.id === p.subcategoryId);
  const related = publicData.products.filter((x) => x.id !== p.id && x.categoryId === p.categoryId).slice(0, 4);
  const waMsg = `Hello ${s.shopName}, I want to enquire about ${p.name} (${p.code}) priced at ${formatINRCompact(p.sellingPrice)}.`;
  const waUrl = buildWhatsAppUrl(s.whatsapp, waMsg);

  return (
    <PublicLayout activeRoute="products">
      <main className="pub-section" style={{ paddingTop: 16 }}>
        <div className="container">
          <div className="sticky-back-wrap">
            <Link to="/products" className="btn btn-outline btn-sm sticky-back-btn">← Back to Catalogue</Link>
          </div>
          <div className="card detail-reveal" style={{ padding: 22 }}>
            <div className="detail-layout">
              <div className="product-img-box" style={{ height: 280, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <ProductArtSvg type={p.artType} imageUrl={p.imageUrls?.[0]} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-info">{cat?.name || 'Retail'}{sub ? ` / ${sub.name}` : ''}</span>
                  {Number(p.stock) <= 0 ? (
                    <span className="badge badge-danger">Out of Stock</span>
                  ) : Number(p.stock) <= Number(p.minStock) ? (
                    <span className="badge badge-warning">Few Left</span>
                  ) : (
                    <span className="badge badge-success">In Stock</span>
                  )}
                </div>
                <h1 style={{ margin: 0, fontSize: 26 }}>{p.name}</h1>
                <div className="muted">Brand: <strong>{p.brand}</strong> &bull; Product Code: <strong>{p.code}</strong></div>
                <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--blue-600)' }} className="num">{formatINRCompact(p.sellingPrice)}</div>
                <p style={{ margin: '4px 0' }}>{p.description}</p>
                <div style={{ padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, marginBottom: 4 }}>Specifications</div>
                  <div style={{ fontSize: 13 }}>{p.specs || 'Standard retail specification'}</div>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg">Enquire on WhatsApp</a>
                  <a href={`tel:${s.phone}`} className="btn btn-primary btn-lg">Call {s.phone}</a>
                </div>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: 30 }}>
              <h2 className="section-title" style={{ marginBottom: 14 }}>Related Products</h2>
              <div className="grid-4">
                {related.map((item) => <ProductCard key={item.id} p={item} categories={publicData.categories} />)}
              </div>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}
