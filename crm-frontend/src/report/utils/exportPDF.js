// src/report/utils/exportPDF.js
import { jsPDF } from "jspdf";
import "jspdf-autotable";

export const exportJsonToPDF = (title, head, body, fileName) => {
  try {
    const doc = new jsPDF();
    doc.text(title, 14, 15);
    doc.autoTable({
      startY: 20,
      head: [head],
      body: body,
      theme: 'grid',
    });
    doc.save(fileName);
    console.log(`Exported data to ${fileName}`);
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    alert("PDF export failed. Check console for details. (Did you run: npm install jspdf jspdf-autotable?)");
  }
};