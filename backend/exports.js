import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

const GREEN = '#143d2f';
const DEEP = '#0d2a20';
const BRASS = '#b08d46';
const BRASS_PALE = '#faf2dc';
const IVORY = '#f8f5ec';
const INK = '#1d2a24';
const MUTED = '#4c5d54';
const LINE = '#d5cdbc';

const DEPT_FILLS = ['#dce8f3', '#dcedd8', '#f5e5c7', '#e9dff3', '#f3dce0'];
const DEPT_EXCEL_FILLS = ['FFDCE8F3', 'FFDCEDD8', 'FFF5E5C7', 'FFE9DFF3', 'FFF3DCE0'];

const INSTRUCTIONS = [
  'Carry this printed hall ticket along with a valid college photo identity card.',
  'Report to your assigned exam hall at least 15 minutes before the start time.',
  'Sit only at the seat number shown on this hall ticket.',
  'Mobile phones, smartwatches, and unauthorized study materials are not permitted.',
  'Follow all directions given by the invigilator during the examination.',
];

const safeFilename = (raw, fallback = 'seatwise') => {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return cleaned || fallback;
};

const safeExcelText = (val) => {
  const s = String(val ?? '');
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};

export function writeHallTicketPDF(res, student, exams) {
  const filename = `${safeFilename(student.roll, 'student')}_hall_ticket.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const doc = new PDFDocument({ size: 'A4', margin: 42 });
  doc.pipe(res);

  const pageW = doc.page.width;
  const left = 42;
  const contentW = pageW - left * 2;

  // Classic outer double frame
  doc.rect(24, 24, pageW - 48, doc.page.height - 48).lineWidth(2).stroke(GREEN);
  doc.rect(29, 29, pageW - 58, doc.page.height - 58).lineWidth(0.8).stroke(BRASS);

  // Header banner
  doc.rect(left, 44, contentW, 66).fill(DEEP);
  doc.rect(left, 108, contentW, 4).fill(BRASS);

  doc.fillColor('#f1d999').font('Helvetica-Bold').fontSize(9)
    .text('SEATWISE  ·  EXAMINATION CELL', left + 16, 56, { width: contentW - 140 });
  doc.fillColor('#fffdf8').font('Times-Bold').fontSize(21)
    .text('Official Examination Hall Ticket', left + 16, 70, { width: contentW - 140 });

  // Roll pill badge on top right
  doc.roundedRect(left + contentW - 118, 56, 102, 40, 4).fillAndStroke(IVORY, BRASS);
  doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(7)
    .text('ROLL NUMBER', left + contentW - 118, 63, { width: 102, align: 'center' });
  doc.fillColor(GREEN).font('Times-Bold').fontSize(14)
    .text(student.roll, left + contentW - 118, 74, { width: 102, align: 'center' });

  // Student details box
  let y = 132;
  doc.roundedRect(left, y, contentW, 62, 5).fillAndStroke(IVORY, LINE);
  const colW = contentW / 4;
  const details = [
    ['STUDENT NAME', student.name],
    ['ROLL NUMBER', student.roll],
    ['DEPARTMENT', student.dept],
    ['SEMESTER', `Semester ${student.semester}`],
  ];
  details.forEach(([label, value], i) => {
    const x = left + 12 + i * colW;
    doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(7.5).text(label, x, y + 14, { width: colW - 16 });
    doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(11).text(String(value), x, y + 28, { width: colW - 16 });
  });

  // Exam schedule heading
  y += 84;
  doc.fillColor(GREEN).font('Times-Bold').fontSize(14).text('Examination Schedule & Seating', left, y);
  y += 20;
  doc.moveTo(left, y).lineTo(left + contentW, y).lineWidth(1.2).stroke(BRASS);
  y += 10;

  if (!exams.length) {
    doc.roundedRect(left, y, contentW, 44, 4).fillAndStroke('#fffdf8', LINE);
    doc.fillColor(MUTED).font('Helvetica-Oblique').fontSize(10.5)
      .text('No published exams are currently assigned to your roll number.', left, y + 16, {
        width: contentW,
        align: 'center',
      });
    y += 62;
  } else {
    const cols = [
      { label: 'Exam Title', w: contentW * 0.27 },
      { label: 'Date', w: contentW * 0.16 },
      { label: 'Timing', w: contentW * 0.16 },
      { label: 'Hall & Location', w: contentW * 0.28 },
      { label: 'Seat', w: contentW * 0.13 },
    ];

    // Table header
    doc.rect(left, y, contentW, 24).fill(GREEN);
    let cx = left;
    cols.forEach((c) => {
      doc.fillColor('#fffdf8').font('Helvetica-Bold').fontSize(9)
        .text(c.label, cx + 6, y + 7, { width: c.w - 12, align: c.label === 'Seat' ? 'center' : 'left' });
      cx += c.w;
    });
    y += 24;

    exams.forEach((e, idx) => {
      const rowH = 30;
      if (y + rowH > doc.page.height - 200) {
        doc.addPage();
        y = 50;
      }
      doc.rect(left, y, contentW, rowH).fillAndStroke(idx % 2 === 0 ? '#ffffff' : IVORY, LINE);
      // Highlight seat cell
      const seatX = left + contentW - cols[4].w;
      doc.rect(seatX, y, cols[4].w, rowH).fillAndStroke(BRASS_PALE, LINE);

      const values = [
        e.title,
        e.date,
        `${e.start} - ${e.end}`,
        `${e.building}, Floor ${e.floor}, Hall ${e.hall}`,
        e.seat,
      ];
      cx = left;
      cols.forEach((c, ci) => {
        doc.fillColor(ci === 4 ? GREEN : INK)
          .font(ci === 0 || ci === 4 ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(ci === 4 ? 10.5 : 8.8)
          .text(String(values[ci]), cx + 6, y + 9, {
            width: c.w - 12,
            align: ci === 4 ? 'center' : 'left',
            ellipsis: true,
          });
        cx += c.w;
      });
      y += rowH;
    });
    y += 18;
  }

  // Instructions
  doc.fillColor(GREEN).font('Times-Bold').fontSize(13).text('Instructions for Candidates', left, y);
  y += 18;
  doc.moveTo(left, y).lineTo(left + contentW, y).lineWidth(0.8).stroke(LINE);
  y += 8;
  INSTRUCTIONS.forEach((line, i) => {
    doc.fillColor(INK).font('Helvetica').fontSize(9.5)
      .text(`${i + 1}.  ${line}`, left + 4, y, { width: contentW - 8 });
    y = doc.y + 4;
  });

  // Signature lines near bottom of page
  const sigY = Math.max(y + 52, doc.page.height - 135);
  const sigW = (contentW - 60) / 3;
  const sigLabels = ["Student's Signature", "Invigilator's Signature", 'Controller of Examinations'];
  sigLabels.forEach((label, i) => {
    const sx = left + i * (sigW + 30);
    doc.moveTo(sx, sigY).lineTo(sx + sigW, sigY).lineWidth(1).stroke(GREEN);
    doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(8.5)
      .text(label, sx, sigY + 6, { width: sigW, align: 'center' });
  });

  // Footer note
  doc.fillColor(MUTED).font('Helvetica').fontSize(7.5)
    .text(`Generated by SeatWise on ${new Date().toLocaleString()}`, left, doc.page.height - 52, {
      width: contentW,
      align: 'center',
    });

  doc.end();
}

export function writeSeatingChartPDF(res, exam) {
  const filename = `${safeFilename(exam.title, 'exam')}_seating_chart.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 36 });
  doc.pipe(res);

  const depts = [...new Set(exam.seats.map((s) => s.student.dept))].sort();
  const pageW = doc.page.width;
  const pageH = doc.page.height;
  const left = 36;
  const contentW = pageW - left * 2;

  exam.halls.forEach((hall, hIdx) => {
    if (hIdx > 0) doc.addPage();

    // Header
    doc.rect(left, 28, contentW, 50).fill(DEEP);
    doc.rect(left, 76, contentW, 3).fill(BRASS);
    doc.fillColor('#f1d999').font('Helvetica-Bold').fontSize(8.5)
      .text(`SEATWISE SEATING CHART  ·  ${String(exam.status).toUpperCase()}`, left + 14, 38);
    doc.fillColor('#fffdf8').font('Times-Bold').fontSize(17)
      .text(`${exam.title}  —  ${hall.building} · Floor ${hall.floor} · Hall ${hall.name}`, left + 14, 51, {
        width: contentW - 190,
      });
    doc.fillColor('#f1d999').font('Helvetica-Bold').fontSize(9.5)
      .text(`${exam.date}  |  ${exam.start} – ${exam.end}`, left + contentW - 180, 48, {
        width: 166,
        align: 'right',
      });

    // Dept legend
    let y = 92;
    let lx = left;
    doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(8).text('DEPARTMENTS:', lx, y + 4);
    lx += 74;
    depts.forEach((d, i) => {
      const fill = DEPT_FILLS[i % DEPT_FILLS.length];
      doc.roundedRect(lx, y, 56, 16, 8).fillAndStroke(fill, GREEN);
      doc.fillColor(INK).font('Helvetica-Bold').fontSize(8)
        .text(d, lx, y + 4, { width: 56, align: 'center' });
      lx += 62;
    });

    // Blackboard bar
    y += 28;
    const boardW = Math.min(contentW * 0.65, 420);
    const boardX = left + (contentW - boardW) / 2;
    doc.roundedRect(boardX, y, boardW, 20, 10).fillAndStroke(GREEN, BRASS);
    doc.fillColor('#f1d999').font('Helvetica-Bold').fontSize(8)
      .text('BLACKBOARD  /  INVIGILATOR DESK', boardX, y + 6, { width: boardW, align: 'center' });
    y += 30;

    // Grid calculation
    const axisW = 28;
    const availW = contentW - axisW;
    const availH = pageH - y - 48;
    const gap = 5;
    const cellW = Math.min(110, (availW - gap * (hall.cols - 1)) / hall.cols);
    const cellH = Math.min(56, (availH - 20 - gap * (hall.rows - 1)) / hall.rows);
    const gridTotalW = axisW + hall.cols * cellW + gap * (hall.cols - 1);
    const startX = left + Math.max(0, (contentW - gridTotalW) / 2);

    // Column labels
    for (let c = 0; c < hall.cols; c++) {
      const cx = startX + axisW + c * (cellW + gap);
      doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(8)
        .text(`C${c + 1}`, cx, y, { width: cellW, align: 'center' });
    }
    y += 14;

    const hallSeats = exam.seats.filter((s) => String(s.hall._id) === String(hall._id));
    for (let r = 0; r < hall.rows; r++) {
      const ry = y + r * (cellH + gap);
      doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(8.5)
        .text(`R${r + 1}`, startX, ry + cellH / 2 - 4, { width: axisW - 4, align: 'center' });

      for (let c = 0; c < hall.cols; c++) {
        const cx = startX + axisW + c * (cellW + gap);
        const seat = hallSeats.find((s) => s.row === r && s.col === c);
        if (!seat) {
          doc.roundedRect(cx, ry, cellW, cellH, 3).dash(2, { space: 2 }).lineWidth(0.7).stroke(LINE);
          doc.undash();
          doc.fillColor('#85918a').font('Helvetica').fontSize(7.5)
            .text('Empty', cx, ry + cellH / 2 - 4, { width: cellW, align: 'center' });
        } else {
          const fill = DEPT_FILLS[depts.indexOf(seat.student.dept) % DEPT_FILLS.length];
          doc.roundedRect(cx, ry, cellW, cellH, 3).fillAndStroke(fill, LINE);
          doc.rect(cx, ry, cellW, 4).fill(GREEN);
          const fontSize = cellW < 55 ? 7 : 8.5;
          doc.fillColor(DEEP).font('Helvetica-Bold').fontSize(fontSize)
            .text(seat.student.roll, cx + 2, ry + Math.max(8, cellH * 0.24), {
              width: cellW - 4,
              align: 'center',
              ellipsis: true,
            });
          if (cellH >= 30) {
            doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(Math.max(6, fontSize - 1.5))
              .text(seat.student.dept, cx + 2, ry + cellH * 0.56, {
                width: cellW - 4,
                align: 'center',
                ellipsis: true,
              });
          }
        }
      }
    }

    doc.fillColor(MUTED).font('Helvetica').fontSize(7.5)
      .text(
        `Seats filled: ${hallSeats.length} / ${hall.rows * hall.cols}   ·   Generated by SeatWise`,
        left,
        pageH - 26,
        { width: contentW, align: 'center' }
      );
  });

  // Roster summary page
  if (exam.seats.length > 0) {
    doc.addPage();
    doc.fillColor(GREEN).font('Times-Bold').fontSize(16)
      .text(`${exam.title} — Student Seating Roster`, left, 32);
    doc.fillColor(MUTED).font('Helvetica').fontSize(9)
      .text(`${exam.date}  |  ${exam.start} – ${exam.end}  |  Total seated: ${exam.seats.length}`, left, 52);

    const cols = [
      { label: 'Roll', w: contentW * 0.14 },
      { label: 'Student Name', w: contentW * 0.28 },
      { label: 'Dept', w: contentW * 0.12 },
      { label: 'Hall', w: contentW * 0.22 },
      { label: 'Row', w: contentW * 0.1 },
      { label: 'Seat', w: contentW * 0.14 },
    ];
    let y = 72;
    const drawHeader = () => {
      doc.rect(left, y, contentW, 20).fill(GREEN);
      let cx = left;
      cols.forEach((c) => {
        doc.fillColor('#fffdf8').font('Helvetica-Bold').fontSize(8.5)
          .text(c.label, cx + 6, y + 6, { width: c.w - 10 });
        cx += c.w;
      });
      y += 20;
    };
    drawHeader();

    const sorted = [...exam.seats].sort((a, b) =>
      a.hall.name.localeCompare(b.hall.name) || a.row - b.row || a.col - b.col
    );
    sorted.forEach((s, i) => {
      if (y + 18 > pageH - 36) {
        doc.addPage();
        y = 36;
        drawHeader();
      }
      doc.rect(left, y, contentW, 18).fillAndStroke(i % 2 === 0 ? '#ffffff' : IVORY, LINE);
      const vals = [
        s.student.roll,
        s.student.name,
        s.student.dept,
        `${s.hall.building} ${s.hall.name}`,
        `R${s.row + 1}`,
        `R${s.row + 1}-C${s.col + 1}`,
      ];
      let cx = left;
      cols.forEach((c, ci) => {
        doc.fillColor(INK).font(ci === 0 || ci === 5 ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.2)
          .text(String(vals[ci]), cx + 6, y + 5, { width: c.w - 10, ellipsis: true });
        cx += c.w;
      });
      y += 18;
    });
  }

  doc.end();
}

export async function writeExamExcel(res, exam) {
  const filename = `${safeFilename(exam.title, 'exam')}_seating.xlsx`;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'SeatWise';
  wb.created = new Date();

  const depts = [...new Set(exam.seats.map((s) => s.student.dept))].sort();

  // Sheet 1: Flat Seat Allocation roster
  const sheet = wb.addWorksheet('Seat Allocation');
  sheet.mergeCells('A1:H1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `SeatWise — ${safeExcelText(exam.title)}`;
  titleCell.font = { name: 'Georgia', size: 16, bold: true, color: { argb: 'FFF8F5EC' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D2A20' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(1).height = 30;

  sheet.mergeCells('A2:H2');
  const metaCell = sheet.getCell('A2');
  metaCell.value = `Date: ${exam.date}  |  Time: ${exam.start} - ${exam.end}  |  Status: ${exam.status.toUpperCase()}  |  Total Seated: ${exam.seats.length}`;
  metaCell.font = { size: 10, italic: true, color: { argb: 'FF143D2F' } };
  metaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF2DC' } };
  metaCell.alignment = { vertical: 'middle', horizontal: 'left' };
  sheet.getRow(2).height = 20;

  sheet.addRow([]);
  const headerRow = sheet.addRow(['Roll Number', 'Student Name', 'Department', 'Building', 'Floor', 'Hall', 'Row', 'Seat']);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF143D2F' } };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FFB08D46' } },
      right: { style: 'thin', color: { argb: 'FFD5CDBC' } },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  headerRow.height = 22;

  const sorted = [...exam.seats].sort((a, b) =>
    a.hall.name.localeCompare(b.hall.name) || a.row - b.row || a.col - b.col
  );
  sorted.forEach((s, idx) => {
    const r = sheet.addRow([
      safeExcelText(s.student.roll),
      safeExcelText(s.student.name),
      safeExcelText(s.student.dept),
      safeExcelText(s.hall.building),
      safeExcelText(s.hall.floor),
      safeExcelText(s.hall.name),
      s.row + 1,
      `R${s.row + 1}-C${s.col + 1}`,
    ]);
    const bg = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8F5EC';
    r.eachCell((cell, colNumber) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colNumber === 8 ? 'FFFAF2DC' : bg } };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD5CDBC' } },
        bottom: { style: 'thin', color: { argb: 'FFD5CDBC' } },
        left: { style: 'thin', color: { argb: 'FFD5CDBC' } },
        right: { style: 'thin', color: { argb: 'FFD5CDBC' } },
      };
      if (colNumber === 7 || colNumber === 8) {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
      if (colNumber === 1 || colNumber === 8) {
        cell.font = { bold: true, color: { argb: 'FF143D2F' } };
      }
    });
  });

  sheet.columns = [
    { width: 15 },
    { width: 26 },
    { width: 14 },
    { width: 16 },
    { width: 10 },
    { width: 14 },
    { width: 8 },
    { width: 12 },
  ];

  // Visual grid sheet per hall
  exam.halls.forEach((hall) => {
    const wsName = safeFilename(`${hall.building}_${hall.name}`, 'Hall').slice(0, 31);
    const ws = wb.addWorksheet(wsName);

    const lastCol = hall.cols + 1;
    ws.mergeCells(1, 1, 1, lastCol);
    const ht = ws.getCell(1, 1);
    ht.value = `${safeExcelText(exam.title)} — ${safeExcelText(hall.building)} Hall ${safeExcelText(hall.name)}`;
    ht.font = { name: 'Georgia', size: 14, bold: true, color: { argb: 'FFF8F5EC' } };
    ht.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D2A20' } };
    ht.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 26;

    ws.mergeCells(2, 2, 2, lastCol);
    const bb = ws.getCell(2, 2);
    bb.value = 'BLACKBOARD / INVIGILATOR DESK';
    bb.font = { size: 9, bold: true, color: { argb: 'FFF1D999' } };
    bb.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF143D2F' } };
    bb.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(2).height = 18;

    const colHeader = ws.getRow(3);
    colHeader.getCell(1).value = '';
    for (let c = 0; c < hall.cols; c++) {
      const cell = colHeader.getCell(c + 2);
      cell.value = `C${c + 1}`;
      cell.font = { bold: true, color: { argb: 'FF4C5D54' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    }

    const hallSeats = exam.seats.filter((s) => String(s.hall._id) === String(hall._id));
    for (let r = 0; r < hall.rows; r++) {
      const excelRow = ws.getRow(r + 4);
      excelRow.height = 34;
      const rl = excelRow.getCell(1);
      rl.value = `R${r + 1}`;
      rl.font = { bold: true, color: { argb: 'FF4C5D54' } };
      rl.alignment = { horizontal: 'center', vertical: 'middle' };

      for (let c = 0; c < hall.cols; c++) {
        const cell = excelRow.getCell(c + 2);
        const s = hallSeats.find((x) => x.row === r && x.col === c);
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.border = {
          top: { style: 'medium', color: { argb: s ? 'FF143D2F' : 'FFD5CDBC' } },
          bottom: { style: 'thin', color: { argb: 'FFD5CDBC' } },
          left: { style: 'thin', color: { argb: 'FFD5CDBC' } },
          right: { style: 'thin', color: { argb: 'FFD5CDBC' } },
        };
        if (s) {
          cell.value = `${safeExcelText(s.student.roll)}\n${safeExcelText(s.student.dept)}`;
          cell.font = { bold: true, size: 10, color: { argb: 'FF0D2A20' } };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: DEPT_EXCEL_FILLS[depts.indexOf(s.student.dept) % DEPT_EXCEL_FILLS.length] },
          };
        } else {
          cell.value = 'Empty';
          cell.font = { italic: true, size: 9, color: { argb: 'FF85918A' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8F5EC' } };
        }
      }
    }

    ws.getColumn(1).width = 7;
    for (let c = 0; c < hall.cols; c++) ws.getColumn(c + 2).width = 16;
  });

  await wb.xlsx.write(res);
  res.end();
}
