import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { buildWhatsAppUrl } from './format';

export async function createInvoicePdfBlob(element) {
  if (!element) throw new Error('Invoice sheet not found');
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    ignoreElements: (el) => el.classList?.contains('no-print')
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const usableWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * usableWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;

  pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight, undefined, 'FAST');
  heightLeft -= (pageHeight - margin * 2);

  while (heightLeft > 2) {
    position = heightLeft - imgHeight + margin;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, position, usableWidth, imgHeight, undefined, 'FAST');
    heightLeft -= (pageHeight - margin * 2);
  }

  return pdf.output('blob');
}

export async function downloadInvoicePdf(element, filename, toast) {
  try {
    const blob = await createInvoicePdfBlob(element);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (toast) toast(`${filename} downloaded.`, 'success');
  } catch (err) {
    if (toast) toast(err.message || 'Unable to generate PDF.', 'danger');
  }
}

export async function shareInvoicePdfOnWhatsApp({ element, filename, phone, fallbackText, shopWhatsapp, toast }) {
  try {
    const blob = await createInvoicePdfBlob(element);
    const file = new File([blob], filename, { type: 'application/pdf' });

    if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: filename.replace(/\.pdf$/i, ''),
        text: fallbackText
      });
      if (toast) toast(`PDF shared for ${filename}.`, 'success');
      return;
    }

    // Desktop fallback: browsers cannot push local PDF files through wa.me URLs,
    // so download the real PDF file and open the customer's WhatsApp chat directly.
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);

    const waUrl = buildWhatsAppUrl(phone || shopWhatsapp, fallbackText, shopWhatsapp);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (toast) toast(`${filename} downloaded! Attach it inside the opened WhatsApp chat.`, 'info');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    const waUrl = buildWhatsAppUrl(phone || shopWhatsapp, fallbackText, shopWhatsapp);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (toast) toast('Opened WhatsApp chat (attach downloaded PDF if needed).', 'info');
  }
}
