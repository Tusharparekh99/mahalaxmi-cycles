import React from 'react';
import PublicLayout from '../../components/PublicLayout';
import { ContactBlock, ServicesCards, TrustBadges } from './PublicShared';
import { useApp } from '../../context/AppContext';
import { buildWhatsAppUrl } from '../../utils/format';
import { useScrollReveal } from '../../utils/scrollReveal';
import { usePageSeo } from '../../utils/seo';

export function ServicesPage() {
  const { publicData } = useApp();
  const s = publicData.settings;
  usePageSeo({
    title: `Bicycle, Tricycle & Gas Stove Repair Services — ${s.shopName} Adalaj`,
    description: `Trusted repairing & servicing in Adalaj, Gandhinagar for Bicycles, Kids Tricycles & Gas Stoves with genuine spare parts at ${s.shopName}.`,
    path: '/services'
  });
  useScrollReveal([]);
  return (
    <PublicLayout activeRoute="services">
      <main className="pub-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h1 className="section-title">Repair &amp; Servicing</h1>
              <p className="section-sub">Complete servicing for Bicycles, Tricycles &amp; Gas Stoves with genuine spare parts</p>
            </div>
            <a href={buildWhatsAppUrl(s.whatsapp, 'Hello MahaLaxmi Cycles, I want to book a repair service.')} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
              Book Repair on WhatsApp
            </a>
          </div>
          <ServicesCards />
        </div>
      </main>
    </PublicLayout>
  );
}

export function AboutPage() {
  const { publicData } = useApp();
  const s = publicData.settings;
  usePageSeo({
    title: `About ${s.shopName} — Retail Store & Repair Workshop in Adalaj, Gandhinagar`,
    description: `Learn about ${s.shopName} (MahaLaxmi Cycle Works) at Sudarshan Shopping Center, Adalaj, Gandhinagar — Bicycles, Tricycles, Gas Stoves & experienced repairs.`,
    path: '/about'
  });
  useScrollReveal([]);
  return (
    <PublicLayout activeRoute="about">
      <main className="pub-section">
        <div className="container">
          <div className="card" style={{ padding: 24, marginBottom: 24 }}>
            <h1 className="section-title">About {s.shopName}</h1>
            <p style={{ fontSize: 15, maxWidth: 760 }}>
              {s.shopName} is a trusted family-run retail store and repair workshop offering quality Bicycles, Kids Tricycles, Gas Stoves, genuine accessories, and spare parts—backed by transparent counter service and skilled repair technicians.
            </p>
          </div>
          <TrustBadges />
        </div>
      </main>
    </PublicLayout>
  );
}

export function ContactPage() {
  usePageSeo({
    title: 'Contact MahaLaxmi Cycles | Address, Phone, WhatsApp & Store Map in Adalaj, Gandhinagar',
    description: 'Visit MahaLaxmi Cycles at Shop 10, Sudarshan Shopping Center, Opposite Adalaj Post Office, Adalaj, Gandhinagar (382421). Call 9998597798 or WhatsApp 9537272718.',
    path: '/contact'
  });
  useScrollReveal([]);
  return (
    <PublicLayout activeRoute="contact">
      <main className="pub-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h1 className="section-title">Contact MahaLaxmi Cycles</h1>
              <p className="section-sub">Call, WhatsApp, or visit our retail store</p>
            </div>
          </div>
          <ContactBlock />
        </div>
      </main>
    </PublicLayout>
  );
}
