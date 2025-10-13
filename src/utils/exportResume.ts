import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export async function exportToPDF(content: string, filename: string): Promise<void> {
  const doc = new jsPDF();
  const lines = doc.splitTextToSize(content, 180);

  let y = 20;
  lines.forEach((line: string) => {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 15, y);
    y += 7;
  });

  doc.save(filename);
}

export async function exportToDocx(content: string, filename: string): Promise<void> {
  const paragraphs = content.split('\n').map(line =>
    new Paragraph({
      children: [new TextRun(line)],
    })
  );

  const doc = new Document({
    sections: [{
      properties: {},
      children: paragraphs,
    }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, filename);
}

export function exportToTxt(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain' });
  downloadBlob(blob, filename);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
