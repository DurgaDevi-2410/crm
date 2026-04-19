// src/report/utils/exportExcel.js
import * as XLSX from "xlsx";

export const exportJsonToExcel = (data, sheetName, fileName) => {
  try {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
    console.log(`Exported data to ${fileName}`);
  } catch (error) {
    console.error("Error exporting to Excel:", error);
    alert("Excel export failed. Check console for details. (Did you run: npm install xlsx?)");
  }
};