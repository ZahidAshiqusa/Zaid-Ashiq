'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
import {
  Download,
  FilePlus2,
  FileText,
  FlipHorizontal,
  Image as ImageIcon,
  Keyboard,
  Music,
  Play,
  QrCode,
  RefreshCw,
  RotateCw,
  Scissors,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Wifi,
} from 'lucide-react';
import { playGameSound } from '@/lib/gamingSound';
import { getZahidCvPdfBytes } from '@/lib/zahidCvPdfBase64';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/**
 * Normalizes any browser-decodable image File (PNG, JPG, WebP, GIF, BMP, SVG)
 * into clean PNG bytes via HTML5 Canvas so pdf-lib can embed it without format errors.
 */
async function imageFileToPngBytes(file: File): Promise<{
  pngBytes: Uint8Array;
  width: number;
  height: number;
  dataUrl: string;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Unable to decode image ${file.name}`));
    el.src = dataUrl;
  });

  const width = Math.max(1, img.naturalWidth || img.width || 600);
  const height = Math.max(1, img.naturalHeight || img.height || 800);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to encode image canvas'));
    }, 'image/png');
  });

  const ab = await blob.arrayBuffer();
  return {
    pngBytes: new Uint8Array(ab),
    width,
    height,
    dataUrl: canvas.toDataURL('image/jpeg', 0.85),
  };
}

/**
 * Generates a crisp sample studio image File in memory so users can test
 * image cropper, ID photo maker, and Image-to-PDF with a single click.
 */
async function createSampleImageFile(label = 'Zahid Hussain Studio Sample'): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 540;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 720, 540);
  grad.addColorStop(0, '#4f46e5');
  grad.addColorStop(0.55, '#0ea5e9');
  grad.addColorStop(1, '#10b981');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 540);

  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(580, 130, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 360, 250);

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '20px monospace';
  ctx.fillText('720 × 540 HD Sample Photo · Ready to Crop & Export', 360, 300);

  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b!), 'image/png');
  });
  return new File([blob], 'sample-studio-photo.png', { type: 'image/png' });
}

/* -------------------------------------------------------------------------- */
/* QR CODE & WIFI QR STUDIO                                                   */
/* -------------------------------------------------------------------------- */
export function QrStudioWidget({ mode }: { mode: 'qr' | 'wifi' }) {
  const [text, setText] = useState('https://zahidhussain.dev | 03299931199');
  const [ssid, setSsid] = useState('ZahidStudio-5G');
  const [wifiPass, setWifiPass] = useState('studio2026');
  const [encryption, setEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [fgColor, setFgColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [dataUrl, setDataUrl] = useState<string>('');

  const payload =
    mode === 'wifi'
      ? `WIFI:T:${encryption};S:${ssid};P:${encryption === 'nopass' ? '' : wifiPass};;`
      : text || ' ';

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [payload, fgColor, bgColor]);

  return (
    <div className="grid gap-6 md:grid-cols-2 items-start">
      <div className="space-y-4">
        {mode === 'qr' ? (
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              QR Target Text or URL
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter any URL, phone number, or text..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Network Name (SSID)
              </label>
              <input
                type="text"
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Security Protocol
              </label>
              <select
                value={encryption}
                onChange={(e) =>
                  setEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
            {encryption !== 'nopass' && (
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Wi-Fi Password
                </label>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
                />
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Foreground
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Background
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-6 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-indigo-700">
          {mode === 'wifi' ? (
            <Wifi className="h-4 w-4" aria-hidden="true" />
          ) : (
            <QrCode className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Live Scannable Output</span>
        </div>
        {dataUrl && (
          <img
            src={dataUrl}
            alt="Generated QR code"
            className="h-52 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs"
          />
        )}
        <a
          href={dataUrl || '#'}
          download={mode === 'wifi' ? 'wifi-qr.png' : 'qrcode.png'}
          onClick={() => playGameSound('success')}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download PNG</span>
        </a>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* SVG PLACEHOLDER GENERATOR                                                  */
/* -------------------------------------------------------------------------- */
export function SvgPlaceholderWidget() {
  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(360);
  const [bg, setBg] = useState('#EEF2FF');
  const [fg, setFg] = useState('#4F46E5');
  const [label, setLabel] = useState('ZAHID HUSSAIN STUDIO');

  const safeText = label.replace(/[<>&"]/g, '');
  const svgCode = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect x="4" y="4" width="${Math.max(10, width - 8)}" height="${Math.max(10, height - 8)}" fill="none" stroke="${fg}" stroke-opacity="0.4" stroke-width="2"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="monospace" font-size="${Math.max(14, Math.round(Math.min(width, height) / 10))}">${safeText || `${width}x${height}`}</text>
</svg>`;

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, Math.max(10, width - 8), Math.max(10, height - 8));
    ctx.fillStyle = fg;
    ctx.font = `bold ${Math.max(14, Math.round(Math.min(width, height) / 10))}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(safeText || `${width}x${height}`, width / 2, height / 2);
    canvas.toBlob((blob) => {
      if (blob) {
        playGameSound('success');
        downloadBlob(blob, `placeholder-${width}x${height}.png`);
      }
    }, 'image/png');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Width (px)
          </label>
          <input
            type="number"
            min={32}
            max={2400}
            value={width}
            onChange={(e) => setWidth(Math.max(32, Number(e.target.value) || 320))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Height (px)
          </label>
          <input
            type="number"
            min={32}
            max={2400}
            value={height}
            onChange={(e) => setHeight(Math.max(32, Number(e.target.value) || 240))}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Background Color
          </label>
          <input
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value)}
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
          />
        </div>
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Text Color
          </label>
          <input
            type="color"
            value={fg}
            onChange={(e) => setFg(e.target.value)}
            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Banner Text
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      <div
        className="rounded-2xl border border-slate-200 p-6 flex items-center justify-center"
        style={{ backgroundColor: bg, minHeight: 160 }}
      >
        <div
          className="rounded-lg border px-6 py-4 font-mono text-sm font-semibold tracking-widest text-center"
          style={{ borderColor: fg, color: fg }}
        >
          {safeText || `${width}x${height}`} ({width}×{height})
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            playGameSound('success');
            downloadBlob(
              new Blob([svgCode], { type: 'image/svg+xml' }),
              `placeholder-${width}x${height}.svg`,
            );
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download .SVG</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-800 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download .PNG</span>
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* X-TOOLS CLIENT-SIDE PDF STUDIO (MERGE / SPLIT / IMAGE->PDF / INSPECT)      */
/* -------------------------------------------------------------------------- */
export function PdfStudioWidget({
  mode,
}: {
  mode: 'pdf-merge' | 'pdf-split' | 'image-to-pdf' | 'pdf-inspector';
}) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [imageThumbs, setImageThumbs] = useState<string[]>([]);
  const [pageLayout, setPageLayout] = useState<'fit' | 'a4-portrait' | 'a4-landscape'>('fit');
  const [rangeText, setRangeText] = useState('1-1');
  const [detectedPageCount, setDetectedPageCount] = useState<number | null>(null);
  const [status, setStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const isImageMode = mode === 'image-to-pdf';
  const allowMultiple = mode === 'pdf-merge' || mode === 'image-to-pdf';

  const applyFiles = (nextFiles: File[]) => {
    imageThumbs.forEach((u) => URL.revokeObjectURL(u));
    setFiles(nextFiles);
    if (isImageMode && nextFiles.length > 0) {
      setImageThumbs(nextFiles.map((f) => URL.createObjectURL(f)));
    } else {
      setImageThumbs([]);
    }
  };

  const inspectIncomingPdf = async (selected: File[]) => {
    if (isImageMode || selected.length === 0) return;
    try {
      const doc = await PDFDocument.load(await selected[0].arrayBuffer());
      const count = doc.getPageCount();
      setDetectedPageCount(count);
      setRangeText(`1-${count}`);
      if (mode === 'pdf-inspector') {
        const pages = doc.getPages();
        const dims = pages[0]?.getSize() ?? { width: 0, height: 0 };
        setStatus(
          `File: ${selected[0].name} (${Math.max(1, Math.round(selected[0].size / 1024))} KB) | Total Pages: ${count} | Page 1 Size: ${Math.round(dims.width)}×${Math.round(dims.height)} pt | Title: ${doc.getTitle() || 'Untitled'} | Producer: ${doc.getProducer() || 'Standard PDF'}`,
        );
      }
    } catch {
      setDetectedPageCount(null);
    }
  };

  const handleAddFiles = (incoming: FileList | File[] | null) => {
    if (!incoming) return;
    const list = Array.from(incoming);
    if (list.length === 0) return;
    setErrorMsg('');
    setStatus('');
    const next = allowMultiple ? [...files, ...list] : [list[0]];
    applyFiles(next);
    void inspectIncomingPdf(next);
  };

  const handleLoadSample = async () => {
    setErrorMsg('');
    setStatus('');
    if (isImageMode) {
      const sampleImg = await createSampleImageFile('Sample Image for PDF Generator');
      applyFiles([...files, sampleImg]);
      playGameSound('success');
      setStatus('Loaded sample image. Click "Generate & Download PDF" below or add more images.');
    } else {
      const pdfBytes = getZahidCvPdfBytes();
      const ab = new ArrayBuffer(pdfBytes.byteLength);
      new Uint8Array(ab).set(pdfBytes);
      const samplePdf = new File([ab], 'Sample-Document-2Pages.pdf', {
        type: 'application/pdf',
      });
      const next = mode === 'pdf-merge' ? [...files, samplePdf] : [samplePdf];
      applyFiles(next);
      await inspectIncomingPdf(next);
      playGameSound('success');
    }
  };

  const handleRun = async () => {
    if (files.length === 0) {
      playGameSound('error');
      setErrorMsg(
        isImageMode
          ? 'Please select at least one image first (or click "Load Sample Image").'
          : 'Please select a PDF file first (or click "Load Sample PDF").',
      );
      return;
    }

    setBusy(true);
    setErrorMsg('');
    setStatus('');
    try {
      if (mode === 'pdf-merge') {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const doc = await PDFDocument.load(buf);
          const copied = await merged.copyPages(doc, doc.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save();
        downloadBlob(
          new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }),
          'merged-document.pdf',
        );
        playGameSound('success');
        setStatus(`Merged ${files.length} PDF file(s) (${merged.getPageCount()} pages total).`);
      } else if (mode === 'pdf-split') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const total = doc.getPageCount();
        const parts = rangeText.split('-').map((n) => parseInt(n.trim(), 10));
        const rawStart = parts[0];
        const rawEnd = parts.length > 1 ? parts[1] : rawStart;
        const start = Math.max(1, Number.isFinite(rawStart) ? rawStart : 1);
        const end = Math.min(total, Number.isFinite(rawEnd) ? rawEnd : start);
        if (start > end) {
          throw new Error(`Invalid range. Document has ${total} page(s).`);
        }

        const out = await PDFDocument.create();
        const indices: number[] = [];
        for (let i = start - 1; i <= end - 1; i++) indices.push(i);
        const pages = await out.copyPages(doc, indices);
        pages.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(
          new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }),
          `split-pages-${start}-${end}.pdf`,
        );
        playGameSound('success');
        setStatus(`Extracted page(s) ${start}–${end} of ${total} into new PDF.`);
      } else if (mode === 'image-to-pdf') {
        const doc = await PDFDocument.create();
        for (const imgFile of files) {
          const { pngBytes, width, height } = await imageFileToPngBytes(imgFile);
          const embedded = await doc.embedPng(pngBytes);

          if (pageLayout === 'fit') {
            const page = doc.addPage([width, height]);
            page.drawImage(embedded, { x: 0, y: 0, width, height });
          } else {
            const pageW = pageLayout === 'a4-landscape' ? 841.89 : 595.28;
            const pageH = pageLayout === 'a4-landscape' ? 595.28 : 841.89;
            const margin = 28;
            const availW = pageW - margin * 2;
            const availH = pageH - margin * 2;
            const scale = Math.min(availW / width, availH / height);
            const drawW = width * scale;
            const drawH = height * scale;
            const page = doc.addPage([pageW, pageH]);
            page.drawImage(embedded, {
              x: (pageW - drawW) / 2,
              y: (pageH - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          }
        }
        const bytes = await doc.save();
        downloadBlob(
          new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' }),
          'images-converted.pdf',
        );
        playGameSound('success');
        setStatus(`Converted ${files.length} image(s) into a printable PDF document.`);
      } else {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const pages = doc.getPages();
        const dims = pages[0]?.getSize() ?? { width: 0, height: 0 };
        playGameSound('success');
        setStatus(
          `File: ${files[0].name} (${Math.max(1, Math.round(files[0].size / 1024))} KB) | Pages: ${doc.getPageCount()} | Page 1 Size: ${Math.round(dims.width)}×${Math.round(dims.height)} pt | Title: ${doc.getTitle() || 'Untitled'} | Producer: ${doc.getProducer() || 'Standard PDF'}`,
        );
      }
    } catch (err) {
      playGameSound('error');
      setErrorMsg(err instanceof Error ? err.message : 'PDF operation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Prominent Interactive File Picker + Drag & Drop Box */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleAddFiles(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 sm:p-8 text-center space-y-4 transition-colors hover:border-indigo-500 hover:bg-indigo-50/70"
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          multiple={allowMultiple}
          accept={isImageMode ? 'image/*' : 'application/pdf,.pdf'}
          onChange={(e) => {
            handleAddFiles(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
          {isImageMode ? (
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Upload className="h-6 w-6" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-1">
          <p className="text-base font-bold text-slate-900">
            {isImageMode
              ? 'Select Images from Your Device (PNG, JPG, WebP)'
              : mode === 'pdf-merge'
                ? 'Select 2 or More PDF Files to Merge'
                : 'Select a PDF File from Your Device'}
          </p>
          <p className="text-xs text-slate-500">
            100% browser-private processing — your files never leave your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>
              {isImageMode
                ? files.length > 0
                  ? 'Add More Images'
                  : 'Choose Image(s)'
                : files.length > 0 && allowMultiple
                  ? 'Add Another PDF'
                  : 'Choose PDF File'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleLoadSample()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>{isImageMode ? 'Load Sample Image' : 'Load Sample PDF'}</span>
          </button>
        </div>
      </div>

      {/* Selected Images Grid or PDF File List */}
      {files.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-700">
              Selected ({files.length} {files.length === 1 ? 'file' : 'files'})
              {detectedPageCount !== null && !isImageMode
                ? ` · ${detectedPageCount} Page(s)`
                : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                applyFiles([]);
                setDetectedPageCount(null);
                setStatus('');
                setErrorMsg('');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>

          {isImageMode && imageThumbs.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="relative rounded-xl border border-slate-200 bg-white p-2 space-y-1.5"
                >
                  {imageThumbs[idx] && (
                    <img
                      src={imageThumbs[idx]}
                      alt={f.name}
                      className="h-24 w-full rounded-lg object-cover bg-slate-100"
                    />
                  )}
                  <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                    <span className="truncate text-slate-700">{f.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        applyFiles(files.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove ${f.name}`}
                      className="text-rose-600 hover:text-rose-800 shrink-0 px-1"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5 font-mono text-xs text-slate-700">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                >
                  <span className="truncate flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                    <span>{f.name}</span>
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-slate-500">
                      {Math.max(1, Math.round(f.size / 1024))} KB
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove ${f.name}`}
                      className="text-rose-600 hover:text-rose-800 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isImageMode && (
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            PDF Page Size Layout
          </label>
          <select
            value={pageLayout}
            onChange={(e) =>
              setPageLayout(
                e.target.value as 'fit' | 'a4-portrait' | 'a4-landscape',
              )
            }
            className="w-full sm:w-72 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="fit">Fit Page to Original Image Dimensions</option>
            <option value="a4-portrait">A4 Portrait (Centered with Margin)</option>
            <option value="a4-landscape">A4 Landscape (Centered with Margin)</option>
          </select>
        </div>
      )}

      {mode === 'pdf-split' && (
        <div>
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Page Range to Extract (e.g. 1-2 or 1-1)
            {detectedPageCount ? ` · Document has ${detectedPageCount} page(s)` : ''}
          </label>
          <input
            type="text"
            value={rangeText}
            onChange={(e) => setRangeText(e.target.value)}
            placeholder="1-1"
            className="w-full sm:w-72 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleRun()}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors disabled:opacity-45"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {busy
              ? 'Processing locally...'
              : mode === 'pdf-merge'
                ? 'Merge & Download PDF'
                : mode === 'pdf-split'
                  ? 'Extract & Download PDF'
                  : mode === 'image-to-pdf'
                    ? 'Generate & Download PDF'
                    : 'Inspect PDF Metadata'}
          </span>
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-mono text-xs text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {status && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 font-mono text-xs text-emerald-800">
          {status}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* X-TOOLS CANVAS IMAGE CROPPER & ID PHOTO STUDIO                             */
/* -------------------------------------------------------------------------- */
type CropPresetId = '35x45' | '2x2' | '1:1' | '16:9' | '4:3';

export function CanvasImageWidget({ mode }: { mode: 'cropper' | 'id-photo' }) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [imgResolution, setImgResolution] = useState<string>('');
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [bgFill, setBgFill] = useState(mode === 'id-photo' ? '#dbeafe' : '#ffffff');
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [preset, setPreset] = useState<CropPresetId>(
    mode === 'id-photo' ? '35x45' : '4:3',
  );
  const [statusMsg, setStatusMsg] = useState<string>('');

  const dims =
    preset === '35x45'
      ? { w: 420, h: 540 }
      : preset === '2x2'
        ? { w: 480, h: 480 }
        : preset === '1:1'
          ? { w: 500, h: 500 }
          : preset === '16:9'
            ? { w: 560, h: 315 }
            : { w: 520, h: 390 };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgFill;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (imgObj) {
      ctx.save();
      ctx.translate(canvas.width / 2 + panX, canvas.height / 2 + panY);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, 1);
      const scale =
        Math.max(canvas.width / imgObj.width, canvas.height / imgObj.height) * zoom;
      const drawW = imgObj.width * scale;
      const drawH = imgObj.height * scale;
      ctx.drawImage(imgObj, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Subtle framing guides for ID photo mode
      if (mode === 'id-photo') {
        ctx.save();
        ctx.strokeStyle = 'rgba(79, 70, 229, 0.35)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = '#818cf8';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
      ctx.setLineDash([]);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'Tap here or click "Choose Image" to upload a photo',
        canvas.width / 2,
        canvas.height / 2 - 8,
      );
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px monospace';
      ctx.fillText(
        `Output Canvas: ${dims.w} × ${dims.h} px`,
        canvas.width / 2,
        canvas.height / 2 + 18,
      );
    }
  }, [imgObj, rotation, flipH, zoom, panX, panY, bgFill, dims.w, dims.h, mode]);

  const handleUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        setImgObj(img);
        setFileName(file.name);
        setImgResolution(`${img.naturalWidth || img.width}×${img.naturalHeight || img.height}px`);
        setRotation(0);
        setFlipH(false);
        setZoom(1);
        setPanX(0);
        setPanY(0);
        setStatusMsg(`Loaded ${file.name} (${img.naturalWidth || img.width}×${img.naturalHeight || img.height}px).`);
        playGameSound('success');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = async () => {
    const sample = await createSampleImageFile(
      mode === 'id-photo' ? 'Passport / ID Photo Sample' : 'Studio Crop & Rotate Sample',
    );
    handleUpload(sample);
  };

  const exportImage = () => {
    if (!imgObj) {
      playGameSound('error');
      setStatusMsg('Please choose an image first (or click "Load Sample Photo").');
      fileInputRef.current?.click();
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ext =
      exportFormat === 'image/jpeg'
        ? 'jpg'
        : exportFormat === 'image/webp'
          ? 'webp'
          : 'png';
    canvas.toBlob(
      (blob) => {
        if (blob) {
          playGameSound('success');
          downloadBlob(
            blob,
            mode === 'id-photo' ? `id-photo-${preset}.${ext}` : `cropped-image-${preset}.${ext}`,
          );
          setStatusMsg(`Exported ${dims.w}×${dims.h}px ${ext.toUpperCase()} image.`);
        }
      },
      exportFormat,
      0.94,
    );
  };

  return (
    <div className="space-y-6">
      {/* Prominent Top Image Picker & Drag-Drop Banner */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleUpload(e.dataTransfer.files?.[0]);
        }}
        className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors hover:border-indigo-500 hover:bg-indigo-50/70"
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="image/*"
          onChange={(e) => {
            handleUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="sr-only"
        />

        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xs">
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">
              {imgObj
                ? `Active Image: ${fileName} (${imgResolution})`
                : mode === 'id-photo'
                  ? 'Upload Your Portrait Photo (PNG, JPG, WebP)'
                  : 'Upload Any Image to Crop, Rotate & Convert'}
            </p>
            <p className="text-xs text-slate-500">
              Click &ldquo;Choose Image&rdquo; or drop an image file anywhere in this box.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{imgObj ? 'Change Image' : 'Choose Image'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLoadSample()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>Load Sample Photo</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 items-start">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Frame / Aspect Ratio
              </label>
              <select
                value={preset}
                onChange={(e) => setPreset(e.target.value as CropPresetId)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="35x45">Passport 35×45 mm (420×540)</option>
                <option value="2x2">Visa 2×2 Inch (480×480)</option>
                <option value="1:1">1:1 Square (500×500)</option>
                <option value="4:3">4:3 Standard (520×390)</option>
                <option value="16:9">16:9 Widescreen (560×315)</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Backdrop Fill Color
              </label>
              <input
                type="color"
                value={bgFill}
                onChange={(e) => setBgFill(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Scale Zoom ({zoom.toFixed(2)}x)
            </label>
            <input
              type="range"
              min={0.4}
              max={3.0}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Horizontal Pan ({panX}px)
              </label>
              <input
                type="range"
                min={-240}
                max={240}
                step={2}
                value={panX}
                onChange={(e) => setPanX(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Vertical Pan ({panY}px)
              </label>
              <input
                type="range"
                min={-240}
                max={240}
                step={2}
                value={panY}
                onChange={(e) => setPanY(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Export Format
            </label>
            <select
              value={exportFormat}
              onChange={(e) =>
                setExportFormat(
                  e.target.value as 'image/png' | 'image/jpeg' | 'image/webp',
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="image/png">Lossless PNG (.png)</option>
              <option value="image/jpeg">High-Quality JPEG (.jpg)</option>
              <option value="image/webp">Modern WebP (.webp)</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                playGameSound('click');
                setRotation((r) => (r + 90) % 360);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rotate 90°</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playGameSound('click');
                setFlipH((f) => !f);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
            >
              <FlipHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Flip Horizontal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playGameSound('click');
                setRotation(0);
                setFlipH(false);
                setZoom(1);
                setPanX(0);
                setPanY(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:border-slate-300 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset View</span>
            </button>

            <button
              type="button"
              onClick={exportImage}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Image</span>
            </button>
          </div>

          {statusMsg && (
            <p className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 font-mono text-xs text-indigo-800">
              {statusMsg}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <canvas
            ref={canvasRef}
            width={dims.w}
            height={dims.h}
            onClick={() => {
              if (!imgObj) fileInputRef.current?.click();
            }}
            className={`max-w-full rounded-xl border border-slate-200 bg-white shadow-sm ${
              !imgObj ? 'cursor-pointer hover:border-indigo-400' : ''
            }`}
          />
          <p className="font-mono text-[11px] text-slate-500">
            Canvas Resolution: {dims.w} × {dims.h} px
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* X-TOOLS WEB AUDIO TRIMMER & WAV EXPORTER                                   */
/* -------------------------------------------------------------------------- */
function encodeWavBuffer(audioBuffer: AudioBuffer, startSec: number, endSec: number): Blob {
  const sampleRate = audioBuffer.sampleRate;
  const startSample = Math.max(0, Math.floor(startSec * sampleRate));
  const endSample = Math.min(audioBuffer.length, Math.floor(endSec * sampleRate));
  const frameCount = Math.max(1, endSample - startSample);
  const numChannels = audioBuffer.numberOfChannels;
  const dataLength = frameCount * numChannels * 2;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < frameCount; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = audioBuffer.getChannelData(ch)[startSample + i] || 0;
      const clamped = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export function AudioTrimmerWidget() {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [fileName, setFileName] = useState('');
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(4);
  const [status, setStatus] = useState('');

  const handleLoadAudio = async (file: File | undefined) => {
    if (!file) return;
    try {
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
      setAudioBuf(decoded);
      setFileName(file.name);
      setStartSec(0);
      setEndSec(Math.round(decoded.duration * 10) / 10);
      setStatus(
        `Loaded ${file.name} (${decoded.duration.toFixed(2)}s, ${decoded.sampleRate}Hz)`,
      );
      playGameSound('success');
      ctx.close().catch(() => {});
    } catch {
      playGameSound('error');
      setStatus('Unable to decode audio file in this browser.');
    }
  };

  const handleGenerateSampleAudio = () => {
    try {
      const ctx = new AudioContext();
      const duration = 4.0;
      const sampleRate = ctx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const buf = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buf.getChannelData(0);
      const freqs = [261.63, 329.63, 392.0, 523.25];
      for (let i = 0; i < frameCount; i++) {
        const t = i / sampleRate;
        const noteIdx = Math.min(3, Math.floor(t));
        const f = freqs[noteIdx];
        const env = Math.sin(Math.PI * (t - Math.floor(t)));
        data[i] = Math.sin(2 * Math.PI * f * t) * 0.35 * env;
      }
      setAudioBuf(buf);
      setFileName('sample-studio-melody.wav');
      setStartSec(0);
      setEndSec(4.0);
      setStatus(`Loaded 4.00s sample melody (${sampleRate}Hz). Ready to trim & export WAV.`);
      playGameSound('success');
      ctx.close().catch(() => {});
    } catch {
      setStatus('Web Audio API unavailable in this environment.');
    }
  };

  const handlePreviewAudio = () => {
    if (!audioBuf) return;
    try {
      const ctx = new AudioContext();
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      const duration = Math.max(0.1, endSec - startSec);
      src.start(0, startSec, duration);
      src.onended = () => {
        ctx.close().catch(() => {});
      };
    } catch {
      // Ignore audio autoplay block
    }
  };

  const handleExportWav = () => {
    if (!audioBuf) {
      playGameSound('error');
      setStatus('Please choose an audio file first (or click "Load Sample Audio").');
      return;
    }
    if (endSec <= startSec) {
      playGameSound('error');
      setStatus('End timestamp must be greater than start timestamp.');
      return;
    }
    const wav = encodeWavBuffer(audioBuf, startSec, endSec);
    playGameSound('success');
    downloadBlob(wav, `trimmed-${fileName.replace(/\.[^.]+$/, '') || 'audio'}.wav`);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleLoadAudio(e.dataTransfer.files?.[0]);
        }}
        className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 text-center space-y-3 transition-colors hover:border-indigo-500 hover:bg-indigo-50/70"
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="audio/*"
          onChange={(e) => {
            void handleLoadAudio(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="sr-only"
        />

        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <Music className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="text-sm font-bold text-slate-900">
          {audioBuf
            ? `Active Audio: ${fileName} (${audioBuf.duration.toFixed(2)}s)`
            : 'Select MP3 / WAV / OGG Audio File to Trim Locally'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{audioBuf ? 'Change Audio File' : 'Choose Audio File'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateSampleAudio}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>Load Sample Audio</span>
          </button>
        </div>
      </div>

      {audioBuf && (
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Start Time (seconds)
            </label>
            <input
              type="number"
              min={0}
              max={audioBuf.duration}
              step={0.1}
              value={startSec}
              onChange={(e) => setStartSec(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              End Time (seconds, max {audioBuf.duration.toFixed(1)})
            </label>
            <input
              type="number"
              min={0.1}
              max={audioBuf.duration}
              step={0.1}
              value={endSec}
              onChange={(e) =>
                setEndSec(Math.min(audioBuf.duration, Number(e.target.value)))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleExportWav}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors"
        >
          <Scissors className="h-4 w-4" aria-hidden="true" />
          <span>Export Trimmed .WAV</span>
        </button>

        {audioBuf && (
          <button
            type="button"
            onClick={handlePreviewAudio}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview Clip</span>
          </button>
        )}
      </div>

      {status && (
        <p className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 font-mono text-xs text-indigo-800">
          {status}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* CHRONOMETER & KEYCODE INSPECTOR                                            */
/* -------------------------------------------------------------------------- */
export function ChronometerWidget() {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const lastTickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      lastTickRef.current = null;
      return;
    }
    lastTickRef.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const delta = now - (lastTickRef.current ?? now);
      lastTickRef.current = now;
      setElapsedMs((e) => e + delta);
    }, 45);
    return () => window.clearInterval(id);
  }, [running]);

  const fmt = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const centis = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 text-center">
        <p className="font-mono text-4xl sm:text-5xl font-bold text-indigo-700 tabular-nums tracking-tight">
          {fmt(elapsedMs)}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          type="button"
          onClick={() => {
            playGameSound(running ? 'click' : 'sector');
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-indigo-600 transition-colors"
        >
          {running ? (
            <Square className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{running ? 'Pause' : 'Start'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playGameSound('click');
            setLaps((l) => [elapsedMs, ...l].slice(0, 12));
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
        >
          Lap Split
        </button>
        <button
          type="button"
          onClick={() => {
            playGameSound('click');
            setRunning(false);
            setElapsedMs(0);
            setLaps([]);
          }}
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-rose-700 hover:bg-rose-100 transition-colors"
        >
          Reset
        </button>
      </div>
      {laps.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 font-mono text-xs">
          {laps.map((l, idx) => (
            <div key={idx} className="flex justify-between text-slate-600">
              <span>LAP {String(laps.length - idx).padStart(2, '0')}</span>
              <span className="font-semibold text-indigo-700 tabular-nums">{fmt(l)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const SAMPLE_KEYS: { label: string; key: string; code: string; which: number }[] = [
  { label: 'Enter', key: 'Enter', code: 'Enter', which: 13 },
  { label: 'Space', key: '(Space)', code: 'Space', which: 32 },
  { label: 'Escape', key: 'Escape', code: 'Escape', which: 27 },
  { label: 'Tab', key: 'Tab', code: 'Tab', which: 9 },
  { label: 'Backspace', key: 'Backspace', code: 'Backspace', which: 8 },
  { label: 'ArrowUp', key: 'ArrowUp', code: 'ArrowUp', which: 38 },
];

export function KeycodeInspectorWidget() {
  const [lastKey, setLastKey] = useState<{
    key: string;
    code: string;
    which: number;
    modifiers: string;
  }>({
    key: 'Enter',
    code: 'Enter',
    which: 13,
    modifiers: 'None',
  });
  const [mobileInput, setMobileInput] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      playGameSound('click');
      const mods = [
        e.ctrlKey && 'Ctrl',
        e.shiftKey && 'Shift',
        e.altKey && 'Alt',
        e.metaKey && 'Meta',
      ]
        .filter(Boolean)
        .join(' + ');
      setLastKey({
        key: e.key === ' ' ? '(Space)' : e.key,
        code: e.code || `Key${e.key.toUpperCase()}`,
        which: e.keyCode || e.key.charCodeAt(0) || 0,
        modifiers: mods || 'None',
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-5">
      <div className="space-y-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-500">
          Press any physical key, tap a quick key below, or type in the mobile box
        </p>
        <div className="mx-auto max-w-md flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2">
          <Keyboard className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={mobileInput}
            onChange={(e) => {
              const val = e.target.value;
              setMobileInput(val);
              const ch = val.slice(-1);
              if (ch) {
                setLastKey({
                  key: ch === ' ' ? '(Space)' : ch,
                  code: ch === ' ' ? 'Space' : `Key${ch.toUpperCase()}`,
                  which: ch.toUpperCase().charCodeAt(0),
                  modifiers: 'Mobile Keyboard',
                });
              }
            }}
            placeholder="Tap here to type on mobile keyboard..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SAMPLE_KEYS.map((sk) => (
          <button
            key={sk.label}
            type="button"
            onClick={() => {
              playGameSound('click');
              setLastKey({
                key: sk.key,
                code: sk.code,
                which: sk.which,
                modifiers: 'None',
              });
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
          >
            {sk.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <span className="font-mono text-[10px] uppercase text-slate-500">e.key</span>
          <p className="mt-1 font-mono text-base font-bold text-indigo-700">{lastKey.key}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <span className="font-mono text-[10px] uppercase text-slate-500">e.code</span>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{lastKey.code}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <span className="font-mono text-[10px] uppercase text-slate-500">keyCode</span>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{lastKey.which}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <span className="font-mono text-[10px] uppercase text-slate-500">Modifiers</span>
          <p className="mt-1 font-mono text-sm font-bold text-slate-900">{lastKey.modifiers}</p>
        </div>
      </div>
    </div>
  );
}
