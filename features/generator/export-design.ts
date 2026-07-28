import { toPng, toJpeg, toSvg } from "html-to-image";
import { jsPDF } from "jspdf";

import type { Template } from "@/constants/templates";
import type { ExportFormat } from "@/types/design";
import { buildExportFilename } from "@/utils/export";

/**
 * All exports run entirely client-side (html-to-image rasterizes/serializes
 * the already-rendered DOM node; jsPDF assembles the PDF in-browser). No
 * server round-trip, no server compute cost — critical for a free-tier
 * product per the PRD's cost constraints.
 */
export type ExportKind = "pdf" | "png" | "jpg" | "svg" | "print-pdf" | "png-high-res";

export interface ExportRequest {
  /** The exact DOM node to capture — must be the `TemplateRenderer` root only, never a wrapper with overlays/zoom transforms. */
  node: HTMLElement;
  template: Template;
  businessName: string;
}

export interface ExportOutcome {
  kind: ExportKind;
  filename: string;
}

/** Pixel ratio chosen to give a "300dpi feel" on typical on-screen render sizes without punishing export time. */
const STANDARD_PIXEL_RATIO = 3;
/** Higher pixel ratio for "High Resolution PNG" and both PDF variants, which are the formats most likely to be professionally printed. */
const HIGH_RES_PIXEL_RATIO = 5;

const SAFE_AREA_INSET_IN = 0.125;

function triggerDownload(href: string, filename: string): void {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function captureRasterDataUrl(node: HTMLElement, pixelRatio: number): Promise<string> {
  return toPng(node, {
    pixelRatio,
    cacheBust: true,
    skipFonts: false,
    fetchRequestInit: { mode: "cors", cache: "no-cache" },
  });
}

function exportFormatForKind(kind: ExportKind): ExportFormat {
  switch (kind) {
    case "png":
    case "png-high-res":
      return "png";
    case "jpg":
      return "jpg";
    case "svg":
      return "svg";
    case "pdf":
    case "print-pdf":
      return "pdf";
  }
}

function filenameFor(request: ExportRequest, kind: ExportKind): string {
  return buildExportFilename({
    businessName: request.businessName,
    templateName: kind === "print-pdf" ? `${request.template.name}-print` : request.template.name,
    format: exportFormatForKind(kind),
  });
}

/** Standard PNG export — high pixel ratio for a crisp, print-friendly raster without the full "high resolution" file size. */
export async function exportPng(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await captureRasterDataUrl(request.node, STANDARD_PIXEL_RATIO);
  const filename = filenameFor(request, "png");
  triggerDownload(dataUrl, filename);
  return { kind: "png", filename };
}

/** High resolution PNG — maximum pixel ratio, intended for professional printing. */
export async function exportHighResPng(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await captureRasterDataUrl(request.node, HIGH_RES_PIXEL_RATIO);
  const filename = filenameFor(request, "png-high-res");
  triggerDownload(dataUrl, filename);
  return { kind: "png-high-res", filename };
}

/**
 * SVG export. `html-to-image`'s `toSvg` embeds the live DOM (including the
 * card's real `<svg>` QR code, not a raster copy of it) inside a
 * `foreignObject`, so the QR module shapes stay vector — the closest
 * practical approximation of "serialize the QR + card as SVG" without
 * hand-recreating every template's layout in raw SVG primitives.
 */
export async function exportSvg(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await toSvg(request.node, { cacheBust: true });
  const filename = filenameFor(request, "svg");
  triggerDownload(dataUrl, filename);
  return { kind: "svg", filename };
}

function drawSafeAreaGuides(pdf: jsPDF, widthIn: number, heightIn: number): void {
  pdf.setDrawColor(200, 90, 80);
  pdf.setLineWidth(0.01);
  pdf.setLineDashPattern([0.04, 0.04], 0);
  pdf.rect(
    SAFE_AREA_INSET_IN,
    SAFE_AREA_INSET_IN,
    widthIn - SAFE_AREA_INSET_IN * 2,
    heightIn - SAFE_AREA_INSET_IN * 2,
  );
  pdf.setLineDashPattern([], 0);
}

function buildPdf(dataUrl: string, template: Template, withGuides: boolean): jsPDF {
  const { widthIn, heightIn } = template.size;
  const orientation = widthIn >= heightIn ? "landscape" : "portrait";
  const pdf = new jsPDF({ orientation, unit: "in", format: [widthIn, heightIn] });
  pdf.addImage(dataUrl, "PNG", 0, 0, widthIn, heightIn, undefined, "FAST");
  if (withGuides) drawSafeAreaGuides(pdf, widthIn, heightIn);
  return pdf;
}

/** Standard PDF export at the template's exact physical page size (inches). */
export async function exportPdf(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await captureRasterDataUrl(request.node, HIGH_RES_PIXEL_RATIO);
  const pdf = buildPdf(dataUrl, request.template, false);
  const filename = filenameFor(request, "pdf");
  pdf.save(filename);
  return { kind: "pdf", filename };
}

/** Print-ready PDF — identical page geometry, plus a dashed safe-area guide for the print shop. */
export async function exportPrintPdf(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await captureRasterDataUrl(request.node, HIGH_RES_PIXEL_RATIO);
  const pdf = buildPdf(dataUrl, request.template, true);
  const filename = filenameFor(request, "print-pdf");
  pdf.save(filename);
  return { kind: "print-pdf", filename };
}

export async function exportJpg(request: ExportRequest): Promise<ExportOutcome> {
  const dataUrl = await toJpeg(request.node, {
    pixelRatio: STANDARD_PIXEL_RATIO,
    quality: 0.95,
    cacheBust: true,
    fetchRequestInit: { mode: "cors", cache: "no-cache" },
  });
  const filename = filenameFor(request, "jpg");
  triggerDownload(dataUrl, filename);
  return { kind: "jpg", filename };
}

export async function runExport(kind: ExportKind, request: ExportRequest): Promise<ExportOutcome> {
  switch (kind) {
    case "png":
      return exportPng(request);
    case "png-high-res":
      return exportHighResPng(request);
    case "jpg":
      return exportJpg(request);
    case "svg":
      return exportSvg(request);
    case "pdf":
      return exportPdf(request);
    case "print-pdf":
      return exportPrintPdf(request);
  }
}

export const EXPORT_KIND_LABELS: Record<ExportKind, string> = {
  pdf: "PDF",
  png: "PNG",
  jpg: "JPG",
  svg: "SVG",
  "print-pdf": "Print PDF",
  "png-high-res": "High Resolution PNG",
};
