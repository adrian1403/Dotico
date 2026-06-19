import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import mammoth from 'mammoth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const pageType = formData.get('pageType') as string;

    if (!file || !pageType) {
      return NextResponse.json({ error: 'Missing file or pageType' }, { status: 400 });
    }

    const fileExtension = file.name.toLowerCase().split('.').pop();
    let htmlContent = '';

    if (fileExtension === 'docx') {
      // Process WORD file
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await mammoth.convertToHtml({ buffer });
      htmlContent = result.value;
    } else if (fileExtension === 'pdf') {
      // Process PDF file
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Use dynamic require for pdf-parse (CommonJS compatible)
      const pdfParse = require('pdf-parse');
      const data = await pdfParse(buffer);
      const pdfText = data.text;

      // Convert extracted PDF text to HTML
      htmlContent = convertTextToHtml(pdfText);
    } else {
      return NextResponse.json({ error: 'Unsupported file format. Use WORD (.docx) or PDF' }, { status: 400 });
    }

    // Clean up HTML: remove unnecessary tags and attributes
    htmlContent = cleanHtml(htmlContent);

    return NextResponse.json({
      status: 'success',
      content: htmlContent,
      pageType,
    });
  } catch (error) {
    console.error('Error processing document:', error);
    return NextResponse.json({ error: 'Error processing file', details: String(error) }, { status: 500 });
  }
}

function convertTextToHtml(text: string): string {
  let html = text;

  // Split by double line breaks to create paragraphs
  const paragraphs = html.split(/\n\n+/).filter(p => p.trim());
  
  html = paragraphs.map(para => {
    const trimmed = para.trim();
    if (trimmed.length === 0) return '';
    
    // Detect headers (short lines in all caps or followed by colon)
    if (trimmed.match(/^[A-Z\s:]{5,50}$/) || trimmed.match(/^[A-Z][A-Z\s]{3,}:?$/)) {
      return `<h3>${escapeHtml(trimmed)}</h3>`;
    }
    
    return `<p>${escapeHtml(trimmed)}</p>`;
  }).join('');

  return html;
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

function cleanHtml(html: string): string {
  // Preserve structure but remove unnecessary attributes
  let cleaned = html;

  // Convert WORD styles to HTML semantic tags while preserving basic formatting
  cleaned = cleaned.replace(/<p[^>]*>/g, '<p>');
  cleaned = cleaned.replace(/<h1[^>]*>/g, '<h1>');
  cleaned = cleaned.replace(/<h2[^>]*>/g, '<h2>');
  cleaned = cleaned.replace(/<h3[^>]*>/g, '<h3>');
  cleaned = cleaned.replace(/<h4[^>]*>/g, '<h4>');
  cleaned = cleaned.replace(/<h5[^>]*>/g, '<h5>');
  cleaned = cleaned.replace(/<h6[^>]*>/g, '<h6>');

  // Keep bold and italic
  cleaned = cleaned.replace(/<strong[^>]*>/g, '<strong>');
  cleaned = cleaned.replace(/<em[^>]*>/g, '<em>');
  cleaned = cleaned.replace(/<u[^>]*>/g, '<u>');

  // Keep lists
  cleaned = cleaned.replace(/<ul[^>]*>/g, '<ul>');
  cleaned = cleaned.replace(/<ol[^>]*>/g, '<ol>');
  cleaned = cleaned.replace(/<li[^>]*>/g, '<li>');

  // Remove script tags and event handlers
  cleaned = cleaned.replace(/<script[^>]*>.*?<\/script>/gi, '');
  cleaned = cleaned.replace(/on\w+="[^"]*"/g, '');

  return cleaned.trim();
}
