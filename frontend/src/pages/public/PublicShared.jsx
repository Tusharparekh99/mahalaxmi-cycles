import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProductArtSvg } from '../../components/SvgArt';
import CustomSelect from '../../components/CustomSelect';
import { useApp } from '../../context/AppContext';
import { api } from '../../api/client';
import { buildWhatsAppUrl, cleanDigits, cleanText, formatINRCompact } from '../../utils/format';

export function ProductCard({ p, categories, isLoopCard = false }) {
  const navigate = useNavigate();
  const [selecting, setSelecting] = useState(false);

  const cat = categories.find((c) => c.id === p.categoryId);
  const sub = cat?.subcategories?.find((s) => s.id === p.subcategoryId);
  const stockNum = Number(p.stock);
  const outOfStock = stockNum <= 0;
  const fewLeft = !outOfStock && stockNum <= Number(p.minStock);
  const stockLabel = outOfStock ? 'Out of Stock' : (fewLeft ? 'Few Left' : 'In Stock');
  const stockBadge = outOfStock ? 'badge-danger' : (fewLeft ? 'badge-warning' : 'badge-success');

  const openDetails = (e) => {
    e.preventDefault();
    if (isLoopCard) return;
    setSelecting(true);
    setTimeout(() => navigate(`/product/${encodeURIComponent(p.id)}`), 170);
  };

  return (
    <article
      className={`card card-hover product-card ${selecting ? 'is-selecting' : ''}`}
      data-loop-href={isLoopCard ? `/product/${encodeURIComponent(p.id)}` : undefined}
    >
      <div className="product-img-box">
        <ProductArtSvg type={p.artType} imageUrl={p.imageUrls?.[0]} />
        <span className={`badge ${stockBadge} product-stock-pill`}>
          {stockLabel}
        </span>
      </div>
      <div className="product-body">
        <div className="product-meta">
          {cat?.name || 'Retail'}{sub ? ` • ${sub.name}` : ''}
        </div>
        <h3 className="product-title">{p.name}</h3>
        <div className="product-meta">{p.brand} &bull; {p.code}</div>
        <p className="muted" style={{ fontSize: 12.5, margin: '2px 0 0' }}>
          {(p.description || '').slice(0, 82)}{(p.description || '').length > 82 ? '...' : ''}
        </p>
        <div className="product-price-row">
          <span className="product-price num">{formatINRCompact(p.sellingPrice)}</span>
          <a href={`/product/${encodeURIComponent(p.id)}`} className="btn btn-primary btn-sm" onClick={openDetails}>
            View Details
          </a>
        </div>
      </div>
    </article>
  );
}

export function ServicesCards() {
  const services = [
    { icon: '🚲', title: 'Bicycle Repairing', desc: 'Complete gear tuning, brake alignment, wheel truing, puncture & chain overhaul.' },
    { icon: '🛞', title: 'Tricycle Repairing', desc: 'Handle, pedal, crank, wheel bearing and safety accessory repairs for kids tricycles.' },
    { icon: '🔥', title: 'Gas Stove Repairing', desc: 'Yellow-flame fixing, burner jet cleaning, gas leakage check, knob & valve replacement.' },
    { icon: '⚙', title: 'Spare Parts Replacement', desc: 'Genuine tyres, tubes, cables, brass burners, Suraksha pipes & ISI regulators.' },
    { icon: '🔧', title: 'General Servicing', desc: 'Full lubrication, tightening, safety inspection and seasonal servicing.' },
    { icon: '🛡', title: 'Maintenance Services', desc: 'Preventive check-ups to extend life and keep daily rides and kitchen stoves safe.' }
  ];
  return (
    <div className="grid-3">
      {services.map((sv) => (
        <div key={sv.title} className="card card-hover" style={{ padding: 18 }}>
          <div className="trust-badge-icon" style={{ marginBottom: 10 }}>{sv.icon}</div>
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>{sv.title}</h3>
          <p className="muted" style={{ margin: 0, fontSize: 13 }}>{sv.desc}</p>
        </div>
      ))}
    </div>
  );
}

export function TrustBadges() {
  const badges = [
    { icon: '✓', title: 'Quality Products', desc: 'Handpicked bicycles, tricycles & ISI-certified gas stoves.' },
    { icon: '★', title: 'Reliable Service', desc: 'Dependable counter support and honest advice for every family.' },
    { icon: '⚙', title: 'Genuine Spare Parts', desc: 'Authentic replacement parts for long-lasting performance.' },
    { icon: '🛠', title: 'Experienced Repair Work', desc: 'Skilled technicians for bicycles, tricycles & gas stoves.' },
    { icon: '☺', title: 'Customer Satisfaction', desc: 'Transparent tracking from diagnosis to final delivery.' },
    { icon: '₹', title: 'Reasonable Pricing', desc: 'Fair retail pricing with flexible counter support.' }
  ];
  return (
    <div className="grid-3">
      {badges.map((b) => (
        <div key={b.title} className="card card-hover trust-badge-card">
          <div className="trust-badge-icon">{b.icon}</div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>{b.title}</h3>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>{b.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ContactBlock() {
  const { publicData, toast } = useApp();
  const s = publicData.settings;
  const waUrl = buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles, I would like to enquire.');
  const storeLocationLink = 'https://maps.app.goo.gl/PPTydEQFXieaaKRq7';
  const defaultAddr = 'Shop 10, Sudarshan Shopping Center, Balapir Road, Opposite Adalaj Post Office, Adalaj, Gandhinagar, Gujarat, 382421';
  const customMapQuery = s.mapsQuery && s.mapsQuery !== defaultAddr ? s.mapsQuery : '';
  const mapEmbedUrl = customMapQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(customMapQuery)}&z=17&output=embed`
    : 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1834.0!2d72.5855581!3d23.1672776!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c29256920ace1%3A0xfb53d7fe125033b!2sMahalaxmi%20Cycles%20Works!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin';

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Bicycle / Tricycle Purchase');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [overlayState, setOverlayState] = useState(null); // { ok, reason }

  const topics = [
    { value: 'Bicycle / Tricycle Purchase', label: 'Bicycle / Tricycle Purchase' },
    { value: 'Gas Stove Purchase', label: 'Gas Stove Purchase' },
    { value: 'Spare Parts & Accessories', label: 'Spare Parts & Accessories' },
    { value: 'Repair / Servicing Booking', label: 'Repair / Servicing Booking' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cname = cleanText(name);
    const cmob = cleanDigits(mobile, 10);
    const cmail = cleanText(email);
    const cmsg = cleanText(message);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cmail);

    if (!cname || cmob.length !== 10 || !validEmail || !cmsg) {
      const reason = !cname ? 'Please enter your name.'
        : (cmob.length !== 10 ? 'Please enter a valid 10-digit mobile number (numbers only).'
        : (!validEmail ? 'Please enter a valid email address.' : 'Please enter your enquiry message.'));
      setOverlayState({ ok: false, reason });
      toast(reason, 'danger');
      return;
    }

    setSubmitting(true);
    try {
      await api.submitEnquiry({ name: cname, mobile: cmob, email: cmail, topic, message: cmsg });
      setName('');
      setMobile('');
      setEmail('');
      setMessage('');
      setOverlayState({ ok: true });
      toast(`Enquiry sent! Subject: ${topic}`, 'success');
      setTimeout(() => setOverlayState(null), 2100);
    } catch (err) {
      setOverlayState({ ok: false, reason: err.message || 'Unable to submit enquiry. Please call or WhatsApp us.' });
      toast(err.message || 'Submission failed', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid-2">
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>Visit or Call {s.shopName}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
            <div><strong>Address:</strong> {s.address}</div>
            <div><strong>Call Phone:</strong> <a href={`tel:${s.phone}`} style={{ color: 'var(--blue-600)', fontWeight: 700 }}>{s.phone}</a></div>
            <div><strong>WhatsApp:</strong> <a href={waUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--success-text)', fontWeight: 700 }}>{s.whatsapp}</a></div>
            <div><strong>Email:</strong> <a href={`mailto:${s.email}`} style={{ color: 'var(--blue-600)' }}>{s.email}</a></div>
            <div><strong>Business Hours:</strong> {s.hours}</div>
          </div>
          <div style={{ marginTop: 16, padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>📍 Store Location on Google Maps</span>
              <a href={storeLocationLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Open Maps</a>
            </div>
            <div className="contact-map-frame">
              <iframe
                title={`${s.shopName} Store Location Map`}
                src={mapEmbedUrl}
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <form className="card" onSubmit={handleSubmit} noValidate style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>Send an Enquiry</h3>
          <div className="form-group">
            <label className="form-label">Your Name *</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Enter your name" />
          </div>
          <div className="form-group">
            <label className="form-label">Mobile Number *</label>
            <input className="input" type="tel" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(cleanDigits(e.target.value, 10))} required placeholder="10-digit mobile number" />
          </div>
          <div className="form-group">
            <label className="form-label">Your Email *</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Enquiry About</label>
            <CustomSelect value={topic} options={topics} onChange={setTopic} />
          </div>
          <div className="form-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <label className="form-label">Message *</label>
            <textarea className="textarea" style={{ flex: 1, minHeight: 150 }} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder="Tell us what you are looking for..." />
          </div>
          <div style={{ display: 'flex', gap: 10, width: '100%', flexWrap: 'wrap' }}>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flex: '1 1 150px' }}>{submitting ? 'Sending...' : 'Submit Enquiry'}</button>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp" style={{ flex: '1 1 150px' }}>Chat on WhatsApp</a>
          </div>
        </form>
      </div>

      {overlayState && (
        <div className="enquiry-center-overlay">
          {overlayState.ok ? (
            <div className="enquiry-success-only" aria-label="Enquiry Submitted">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <line className="succ-ray succ-ray-cardinal" x1="60" y1="14" x2="60" y2="3" />
                <line className="succ-ray succ-ray-cardinal" x1="60" y1="106" x2="60" y2="117" />
                <line className="succ-ray succ-ray-cardinal" x1="14" y1="60" x2="3" y2="60" />
                <line className="succ-ray succ-ray-cardinal" x1="106" y1="60" x2="117" y2="60" />
                <line className="succ-ray succ-ray-diag" x1="27.5" y1="27.5" x2="19.5" y2="19.5" />
                <line className="succ-ray succ-ray-diag" x1="92.5" y1="27.5" x2="100.5" y2="19.5" />
                <line className="succ-ray succ-ray-diag" x1="27.5" y1="92.5" x2="19.5" y2="100.5" />
                <line className="succ-ray succ-ray-diag" x1="92.5" y1="92.5" x2="100.5" y2="100.5" />
                <circle className="succ-circle" cx="60" cy="60" r="42" />
                <path className="succ-tick-path" d="M39 62 L53 76 L81 45" />
                <circle className="succ-bubble succ-bubble-1" cx="84" cy="41" r="3.4" />
                <circle className="succ-bubble succ-bubble-2" cx="88" cy="45" r="2.2" />
                <circle className="succ-bubble succ-bubble-3" cx="80" cy="36" r="2" />
              </svg>
            </div>
          ) : (
            <div className="enquiry-center-card">
              <div className="enquiry-fail-wrap">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle className="fail-pulse-ring" cx="60" cy="60" r="44" />
                  <circle className="fail-pink-circle" cx="60" cy="60" r="44" />
                  <circle className="fail-red-circle" cx="60" cy="60" r="44" />
                  <line className="fail-x-leg" x1="44" y1="44" x2="76" y2="76" />
                  <line className="fail-x-leg" x1="76" y1="44" x2="44" y2="76" />
                </svg>
              </div>
              <h3 style={{ margin: '0 0 6px', color: 'var(--danger-text)' }}>Please Check Details</h3>
              <p className="muted" style={{ margin: '0 0 16px', fontSize: 13.5 }}>{overlayState.reason}</p>
              <button type="button" className="btn btn-primary" onClick={() => setOverlayState(null)}>Fix Details</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
