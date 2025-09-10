import React from "react";
import { Button } from "primereact";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const ExportExcel = (props) => {
  const { station_name, on_submit, zone, district, history } = props.data;
  const exportExcel = async () => {
    const workbook = new ExcelJS.Workbook();

    history?.forEach((historyEntry) => {
      const [month, year] = historyEntry.month.split("-");
      const month_year = new Date(`${year}-${month}-01`).toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
      });

      const worksheet = workbook.addWorksheet(month_year);

      worksheet.mergeCells("A1:F1");
      worksheet.getCell("A1").value = `ปริมาณการใช้ไฟฟ้า โรงพยาบาลส่งเสริมสุขภาพตำบล${station_name}`;
      worksheet.getCell("A1").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.getCell("A1").font = { bold: true };
      worksheet.getRow(1).height = 30;

      worksheet.mergeCells("A2:F2");
      worksheet.getCell("A2").value = `โซนที่ ${zone} อำเภอ${district} เดือน ${month_year}`;
      worksheet.getCell("A2").alignment = { horizontal: "center", vertical: "middle" };
      worksheet.getRow(2).height = 30;

      const headerRow = worksheet.addRow([
        "วันที่",
        "ปริมาณการผลิตไฟฟ้าจากแผงโซล่าเซลล์ (kWh)",
        "ปริมาณการผลิตไฟฟ้าจากการไฟฟ้า (kWh)",
        "ปริมาณการใช้ไฟฟ้ารวม (kWh)",
        "ประหยัดค่าไฟต่อวัน (บาท)",
        "จำนวนค่าไฟต่อวัน (บาท)",
      ]);
      worksheet.getRow(headerRow.number).height = 50;

      for (let i = 1; i <= 31; i++) {
        const history = historyEntry.history?.find((entry) => parseInt(entry.date, 10) === i);
        worksheet.addRow([
          i,
          history ? history.self_use_power : "-",
          history ? history.buy_power : "-",
          history ? history.use_power : "-",
          history ? history.save_money : "-",
          history ? history.electric_bill : "-",
        ]);
      }

      worksheet.addRow([
        "รวม",
        historyEntry.total?.total_self_use_power || "0.000",
        historyEntry.total?.total_buy_power || "0.000",
        historyEntry.total?.total_use_power || "0.000",
        historyEntry.total?.total_save_money || "0.00",
        historyEntry.total?.total_electric_bill || "0.00",
      ]);

      const lastRow = worksheet.lastRow;
      lastRow.eachCell((cell) => {
        cell.font = { bold: true };
      });

      worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        row.eachCell({ includeEmpty: true }, (cell) => {
          if (rowNumber > 2) {
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
          }
          if (rowNumber === 3) {
            cell.font = { bold: true };
          }
          cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
        });
      });

      worksheet.columns = [
        { width: 8 }, // A
        { width: 25 }, // B
        { width: 25 }, // C
        { width: 25 }, // D
        { width: 25 }, // E
        { width: 25 }, // F
      ];

      worksheet.pageSetup.printArea = "A1:F32";
      worksheet.pageSetup.fitToPage = true;
      worksheet.pageSetup.orientation = "portrait";
      worksheet.pageSetup.margins = {
        top: 0.75,
        right: 0.75,
        bottom: 0.75,
        left: 0.75,
        header: 0.3,
        footer: 0.3,
      };
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `ปริมาณการใช้ไฟฟ้าย้อนหลัง ${station_name}.xlsx`);
  };

  return (
    <Button
      label="ดาวน์โหลด"
      outlined
      pt={{ label: { className: "font-light" } }}
      className="h-7 w-24 border-[#24d7fe] text-white text-sm shadow shadow-[#24d7fe]"
      onClick={() => exportExcel()}
      disabled={!on_submit}
    />
  );
};

export default ExportExcel;
