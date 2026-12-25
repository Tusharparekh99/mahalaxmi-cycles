import { useEffect } from 'react';

const SITE_ORIGIN = 'https://mahalaxmi-cycles.vercel.app';
const DEFAULT_TITLE = 'MahaLaxmi Cycles | Bicycles, Tricycles, Gas Stoves & Repair Services in Adalaj, Gandhinagar';
const DEFAULT_DESC = 'MahaLaxmi Cycles (MahaLaxmi Cycle Works) at Sudarshan Shopping Center, Adalaj, Gandhinagar — shop Bicycles, Kids Tricycles, ISI Gas Stoves, genuine spare parts, accessories & reliable repair services.';

function upsertMeta(attrName, attrValue, content) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageSeo({ title, description, path = '/', noindex = false, jsonLd = null } = {}) {
  const pageTitle = title || DEFAULT_TITLE;
  const pageDesc = description || DEFAULT_DESC;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_ORIGIN}${cleanPath === '/' ? '/' : cleanPath}`;
  const jsonText = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = pageTitle;
    upsertMeta('name', 'description', pageDesc);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertMeta('property', 'og:title', pageTitle);
    upsertMeta('property', 'og:description', pageDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', pageTitle);
    upsertMeta('name', 'twitter:description', pageDesc);
    upsertCanonical(canonicalUrl);

    const scriptId = 'mlc-page-jsonld';
    let ldTag = document.getElementById(scriptId);
    if (jsonText) {
      if (!ldTag) {
        ldTag = document.createElement('script');
        ldTag.id = scriptId;
        ldTag.type = 'application/ld+json';
        document.head.appendChild(ldTag);
      }
      ldTag.textContent = jsonText;
    } else if (ldTag) {
      ldTag.remove();
    }
  }, [pageTitle, pageDesc, canonicalUrl, noindex, jsonText]);
}
