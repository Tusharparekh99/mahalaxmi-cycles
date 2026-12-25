import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import CustomSelect from '../../components/CustomSelect';
import Pagination from '../../components/Pagination';
import { ProductCard } from './PublicShared';
import { useApp } from '../../context/AppContext';
import { useScrollReveal } from '../../utils/scrollReveal';
import { usePageSeo } from '../../utils/seo';

export default function CataloguePage() {
  const { categoryId: routeCatId } = useParams();
  const navigate = useNavigate();
  const { publicData, loadingPublic, publicError, refreshPublic } = useApp();

  const [search, setSearch] = useState(() => sessionStorage.getItem('mlc_cat_search') || '');
  const [categoryId, setCategoryId] = useState(() => routeCatId || sessionStorage.getItem('mlc_cat_id') || 'all');
  const [subcategoryId, setSubcategoryId] = useState(() => sessionStorage.getItem('mlc_sub_id') || 'all');
  const [brand, setBrand] = useState(() => sessionStorage.getItem('mlc_brand') || 'all');
  const [maxPrice, setMaxPrice] = useState(() => sessionStorage.getItem('mlc_price') || 'all');
  const [sort, setSort] = useState(() => sessionStorage.getItem('mlc_sort') || 'featured');
  const [page, setPage] = useState(1);
  const gridRef = useRef(null);

  useEffect(() => {
    if (routeCatId) {
      setCategoryId(routeCatId);
      setSubcategoryId('all');
      setPage(1);
    }
  }, [routeCatId]);

  useEffect(() => {
    sessionStorage.setItem('mlc_cat_search', search);
    sessionStorage.setItem('mlc_cat_id', categoryId);
    sessionStorage.setItem('mlc_sub_id', subcategoryId);
    sessionStorage.setItem('mlc_brand', brand);
    sessionStorage.setItem('mlc_price', maxPrice);
    sessionStorage.setItem('mlc_sort', sort);
  }, [search, categoryId, subcategoryId, brand, maxPrice, sort]);

  const activeCats = useMemo(() => [...publicData.categories].filter((c) => c.active).sort((a, b) => a.order - b.order), [publicData.categories]);
  const selectedCat = activeCats.find((c) => c.id === categoryId);

  usePageSeo({
    title: selectedCat ? `${selectedCat.name} — MahaLaxmi Cycles Adalaj` : 'Product Catalogue — MahaLaxmi Cycles Adalaj, Gandhinagar',
    description: selectedCat
      ? `Browse ${selectedCat.name} at MahaLaxmi Cycles, Adalaj, Gandhinagar. ${selectedCat.description || 'Quality retail products & genuine spare parts.'}`
      : 'Explore Bicycles, Kids Tricycles, Gas Stoves, Accessories & Genuine Spare Parts in stock at MahaLaxmi Cycles, Adalaj, Gandhinagar.',
    path: routeCatId ? `/category/${encodeURIComponent(routeCatId)}` : '/products'
  });
  const subcats = selectedCat ? (selectedCat.subcategories || []).filter((sc) => sc.active) : [];
  const brands = useMemo(() => Array.from(new Set(publicData.products.map((p) => p.brand))).sort(), [publicData.products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = publicData.products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q)) return false;
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (subcategoryId !== 'all' && p.subcategoryId !== subcategoryId) return false;
      if (brand !== 'all' && p.brand !== brand) return false;
      const price = Number(p.sellingPrice);
      if (maxPrice === 'under500' && price > 500) return false;
      if (maxPrice === '500to3000' && (price < 500 || price > 3000)) return false;
      if (maxPrice === 'above3000' && price <= 3000) return false;
      return true;
    });
    if (sort === 'price-asc') list.sort((a, b) => Number(a.sellingPrice) - Number(b.sellingPrice));
    if (sort === 'price-desc') list.sort((a, b) => Number(b.sellingPrice) - Number(a.sellingPrice));
    if (sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [publicData.products, search, categoryId, subcategoryId, brand, maxPrice, sort]);

  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useScrollReveal([safePage, filtered.length]);

  const handleReset = () => {
    setSearch('');
    setCategoryId('all');
    setSubcategoryId('all');
    setBrand('all');
    setMaxPrice('all');
    setSort('featured');
    setPage(1);
    if (routeCatId) navigate('/products');
  };

  return (
    <PublicLayout activeRoute="products">
      <main className="pub-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h1 className="section-title">{selectedCat ? `${selectedCat.name} Catalogue` : 'Product Catalogue'}</h1>
              <p className="section-sub">
                {loadingPublic
                  ? 'Loading live in-stock catalogue...'
                  : publicError
                    ? 'Catalogue temporarily unavailable'
                    : `Showing arrived & live in-stock items (${filtered.length} found)`}
              </p>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>Reset Filters</button>
          </div>

          <div className="card filter-bar">
            <input
              className="input filter-search"
              placeholder="Search bicycle, stove, brand or SKU..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            <CustomSelect
              value={categoryId}
              options={[{ value: 'all', label: 'All Categories' }, ...activeCats.map((c) => ({ value: c.id, label: c.name }))]}
              onChange={(val) => {
                setCategoryId(val);
                setSubcategoryId('all');
                setPage(1);
                if (routeCatId) navigate('/products');
              }}
            />
            <CustomSelect
              value={subcategoryId}
              options={[{ value: 'all', label: 'All Subcategories' }, ...subcats.map((sc) => ({ value: sc.id, label: sc.name }))]}
              onChange={(val) => { setSubcategoryId(val); setPage(1); }}
            />
            <CustomSelect
              value={brand}
              options={[{ value: 'all', label: 'All Brands' }, ...brands.map((b) => ({ value: b, label: b }))]}
              onChange={(val) => { setBrand(val); setPage(1); }}
            />
            <CustomSelect
              value={sort}
              options={[
                { value: 'featured', label: 'Sort: Featured' },
                { value: 'price-asc', label: 'Price: Low to High' },
                { value: 'price-desc', label: 'Price: High to Low' },
                { value: 'name-asc', label: 'Name: A to Z' }
              ]}
              onChange={setSort}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {[
              { id: 'all', label: 'All Prices' },
              { id: 'under500', label: 'Under ₹500' },
              { id: '500to3000', label: '₹500 – ₹3,000' },
              { id: 'above3000', label: 'Above ₹3,000' }
            ].map((pr) => (
              <button
                key={pr.id}
                type="button"
                className={`tab-btn ${maxPrice === pr.id ? 'active' : ''}`}
                onClick={() => { setMaxPrice(pr.id); setPage(1); }}
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div ref={gridRef} className="grid-4">
            {slice.length > 0 ? (
              slice.map((item) => <ProductCard key={item.id} p={item} categories={publicData.categories} />)
            ) : loadingPublic ? (
              <div className="card" style={{ gridColumn: '1 / -1', padding: 28, textAlign: 'center' }}>
                Loading live in-stock products...
              </div>
            ) : publicError ? (
              <div className="card" style={{ gridColumn: '1 / -1', padding: 28, textAlign: 'center' }}>
                <p style={{ margin: '0 0 12px' }}>Unable to load products right now. Please try again in a moment.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={refreshPublic}>Try Again</button>
              </div>
            ) : publicData.products.length === 0 ? (
              <div className="card" style={{ gridColumn: '1 / -1', padding: 28, textAlign: 'center' }}>
                No in-stock products are currently listed. Contact us on WhatsApp for stock availability.
              </div>
            ) : (
              <div className="card" style={{ gridColumn: '1 / -1', padding: 28, textAlign: 'center' }}>
                No matching in-stock products found. Try clearing filters.
              </div>
            )}
          </div>

          <Pagination
            totalItems={filtered.length}
            pageSize={pageSize}
            currentPage={safePage}
            onPageChange={(next) => {
              setPage(next);
              if (gridRef.current) {
                const y = Math.max(0, gridRef.current.getBoundingClientRect().top + window.scrollY - 84);
                window.scrollTo({ top: y, behavior: 'smooth' });
              }
            }}
          />
        </div>
      </main>
    </PublicLayout>
  );
}
