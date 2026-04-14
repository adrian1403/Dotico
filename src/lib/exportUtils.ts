"use client";

import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Exports JSON data to an Excel file (.xlsx)
 */
export function exportToExcel(data: any[], fileName: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Hoja 1");
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
}

/**
 * Exports JSON data to a PDF file (.pdf) with a professional table layout
 */
export function exportToPDF(data: any[], title: string, fileName: string) {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(5, 41, 92); // Brand color (deep blue)
  doc.text(title, 14, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generado el: ${new Date().toLocaleString()}`, 14, 28);
  doc.text(`Tienda: DOTICO ADMIN`, 14, 33);

  // Table
  if (data.length > 0) {
    const headers = Object.keys(data[0]);
    const body = data.map((item) => headers.map((key) => item[key]));

    autoTable(doc, {
      head: [headers.map(h => h.toUpperCase())],
      body: body,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [5, 41, 92], fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [245, 248, 252] },
      margin: { top: 40 },
    });
  } else {
    doc.text("No hay datos disponibles para este reporte.", 14, 50);
  }

  doc.save(`${fileName}.pdf`);
}
