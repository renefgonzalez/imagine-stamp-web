import { Operator, Shift } from '../types';
import { normalizeText } from './repository';

export interface ParsedRosterResult {
  operators: Operator[];
  mananaCount: number;
  tardeCount: number;
  skippedRows: number;
  detectedColumns: string[];
}

/**
 * Detecta si un valor de turno u horario pertenece a Mañana o Tarde.
 * Soporta textos como: "Mañana", "Matutino", "Mat", "M", "AM", "07:00 - 15:00",
 * o "Tarde", "Vespertino", "Vesp", "T", "V", "PM", "14:00 - 22:00".
 */
export function inferShift(rawShift: string, rawSchedule = ''): Shift | null {
  const s = normalizeText(rawShift);
  if (s) {
    if (
      s.includes('manana') ||
      s.includes('matutino') ||
      s.startsWith('mat') ||
      s === 'm' ||
      s === 'am' ||
      s.includes('turno 1') ||
      s === '1'
    ) {
      return 'manana';
    }
    if (
      s.includes('tarde') ||
      s.includes('vespertino') ||
      s.startsWith('vesp') ||
      s === 't' ||
      s === 'v' ||
      s === 'pm' ||
      s.includes('turno 2') ||
      s === '2'
    ) {
      return 'tarde';
    }
  }

  // Intentar deducir por hora de entrada si no viene columna explícita de turno (ej. "07:00", "14:00")
  const combined = `${rawShift} ${rawSchedule}`;
  const hourMatch = combined.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
  if (hourMatch) {
    const hour = parseInt(hourMatch[1], 10);
    if (hour >= 5 && hour <= 12) return 'manana';
    if (hour >= 13 && hour <= 22) return 'tarde';
  }

  return null;
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseRowsToOperators(
  rows: string[][],
  fallbackShift?: Shift,
): ParsedRosterResult {
  const cleanRows = rows
    .map((r) => r.map((c) => (c ?? '').toString().trim()))
    .filter((r) => r.some((c) => c.length > 0));

  if (cleanRows.length === 0) {
    return { operators: [], mananaCount: 0, tardeCount: 0, skippedRows: 0, detectedColumns: [] };
  }

  const firstHeaderNorm = cleanRows[0].map(normalizeText);
  const looksLikeHeader = firstHeaderNorm.some((h) =>
    ['nombre', 'operador', 'empleado', 'colaborador', 'compañero', 'companero', 'turno', 'horario', 'nomina', 'id'].some(
      (kw) => h.includes(kw),
    ),
  );

  const header = looksLikeHeader ? firstHeaderNorm : [];
  const startRow = looksLikeHeader ? 1 : 0;

  const findCol = (keywords: string[]): number =>
    header.findIndex((h) => keywords.some((kw) => h.includes(kw)));

  let nameCol = findCol(['nombre', 'operador', 'colaborador', 'companero', 'empleado', 'agente']);
  let shiftCol = findCol(['turno', 'guardia', 'jornada']);
  let codeCol = findCol(['nomina', 'id', 'numero', 'no.', 'clave', 'folio', 'legajo']);
  let scheduleCol = findCol(['horario', 'hora', 'entrada']);
  let restCol = findCol(['descanso', 'dia libre']);
  let areaCol = findCol(['area', 'campana', 'servicio', 'segmento', 'supervisor']);

  if (!looksLikeHeader) {
    // Heurística cuando pegan filas sin encabezado (ej. Nombre | Turno | Horario)
    const sample = cleanRows[0];
    if (sample.length === 1) {
      nameCol = 0;
    } else if (sample.length >= 2) {
      // Buscar qué columna parece turno
      const detectedShiftIdx = sample.findIndex((cell) => inferShift(cell) !== null);
      if (detectedShiftIdx === 0) {
        shiftCol = 0;
        nameCol = 1;
      } else {
        nameCol = 0;
        shiftCol = detectedShiftIdx >= 0 ? detectedShiftIdx : 1;
      }
    }
  }

  if (nameCol < 0) nameCol = 0;

  const operators: Operator[] = [];
  let skippedRows = 0;

  for (let i = startRow; i < cleanRows.length; i++) {
    const row = cleanRows[i];
    const name = (row[nameCol] || '').trim();
    if (!name || normalizeText(name) === 'nombre') {
      skippedRows++;
      continue;
    }

    const rawShift = shiftCol >= 0 ? row[shiftCol] || '' : '';
    const rawSchedule = scheduleCol >= 0 ? row[scheduleCol] || '' : '';
    const shift =
      inferShift(rawShift, rawSchedule) ??
      inferShift(row.join(' ')) ??
      fallbackShift ??
      null;

    if (!shift) {
      skippedRows++;
      continue;
    }

    const code = codeCol >= 0 && row[codeCol] ? row[codeCol] : `OP-${String(operators.length + 1).padStart(3, '0')}`;
    const schedule =
      rawSchedule ||
      (shift === 'manana' ? 'Matutino' : 'Vespertino');

    operators.push({
      id: `op-imp-${Date.now()}-${i}`,
      employeeCode: code,
      name,
      shift,
      schedule,
      restDay: restCol >= 0 ? row[restCol] || undefined : undefined,
      area: areaCol >= 0 ? row[areaCol] || undefined : undefined,
    });
  }

  const mananaCount = operators.filter((o) => o.shift === 'manana').length;
  const tardeCount = operators.filter((o) => o.shift === 'tarde').length;

  return {
    operators,
    mananaCount,
    tardeCount,
    skippedRows,
    detectedColumns: looksLikeHeader ? cleanRows[0] : ['Columna detectada automáticamente'],
  };
}

export function parseTextRoster(
  text: string,
  fallbackShift?: Shift,
): ParsedRosterResult {
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return { operators: [], mananaCount: 0, tardeCount: 0, skippedRows: 0, detectedColumns: [] };
  }

  // Priorizar tabulador (copiado directo de Excel), luego coma o punto y coma
  const sample = lines[0];
  const delimiter = sample.includes('\t')
    ? '\t'
    : sample.split(';').length > sample.split(',').length
      ? ';'
      : ',';

  const rows = lines.map((l) => splitDelimitedLine(l, delimiter));
  return parseRowsToOperators(rows, fallbackShift);
}

// ── Lector ligero de archivos .xlsx nativos en el navegador (sin librerías externas) ──

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Tu navegador no soporta lectura directa de .xlsx; guárdalo como CSV o pega las celdas.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressed as unknown as BufferSource);
  writer.close();

  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.length;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

async function unzipEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder('utf-8');
  const files = new Map<string, string>();

  // Buscar End of Central Directory (0x06054b50) para leer tamaños exactos aunque use data descriptors
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('El archivo no parece un libro Excel .xlsx válido.');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let e = 0; e < totalEntries; e++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);
    const fileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!fileName.endsWith('.xml') && !fileName.endsWith('.rels')) continue;

    if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;
    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compBytes = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) {
      files.set(fileName, decoder.decode(compBytes));
    } else if (method === 8) {
      const inflated = await inflateRawBytes(compBytes);
      files.set(fileName, decoder.decode(inflated));
    }
  }

  return files;
}

function colLettersToIndex(ref: string): number {
  const letters = ref.replace(/[^A-Z]/gi, '').toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

function parseSheetXmlToRows(sheetXml: string, sharedStrings: string[]): string[][] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(sheetXml, 'application/xml');
  const rowNodes = Array.from(doc.getElementsByTagName('row'));
  const rows: string[][] = [];

  for (const rowNode of rowNodes) {
    const cellNodes = Array.from(rowNode.getElementsByTagName('c'));
    const row: string[] = [];
    for (let cIdx = 0; cIdx < cellNodes.length; cIdx++) {
      const cell = cellNodes[cIdx];
      const ref = cell.getAttribute('r') || '';
      const colIndex = ref ? colLettersToIndex(ref) : cIdx;
      const type = cell.getAttribute('t') || '';
      let val = '';

      if (type === 'inlineStr') {
        const tNodes = Array.from(cell.getElementsByTagName('t'));
        val = tNodes.map((n) => n.textContent || '').join('');
      } else {
        const vNode = cell.getElementsByTagName('v')[0];
        const rawVal = vNode?.textContent || '';
        if (type === 's') {
          const sIdx = parseInt(rawVal, 10);
          val = !Number.isNaN(sIdx) && sharedStrings[sIdx] !== undefined ? sharedStrings[sIdx] : rawVal;
        } else {
          val = rawVal;
        }
      }

      while (row.length <= colIndex) row.push('');
      row[colIndex] = val.trim();
    }
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }
  return rows;
}

export async function parseSpreadsheetFile(
  file: File,
  fallbackShift?: Shift,
): Promise<ParsedRosterResult> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    const text = await file.text();
    return parseTextRoster(text, fallbackShift);
  }

  // Archivo .xlsx: leer todas las hojas (incluso si tiene una hoja "Mañana" y otra "Tarde"!)
  const buffer = await file.arrayBuffer();
  const entries = await unzipEntries(buffer);

  const sharedStrings: string[] = [];
  const ssXml = entries.get('xl/sharedStrings.xml');
  if (ssXml) {
    const doc = new DOMParser().parseFromString(ssXml, 'application/xml');
    const siNodes = Array.from(doc.getElementsByTagName('si'));
    for (const si of siNodes) {
      const tNodes = Array.from(si.getElementsByTagName('t'));
      sharedStrings.push(tNodes.map((n) => n.textContent || '').join(''));
    }
  }

  // Mapear nombres de hojas por si las pestañas del Excel se llaman "Mañana" y "Tarde"
  const sheetInfos: { path: string; name: string }[] = [];
  const wbXml = entries.get('xl/workbook.xml');
  const relsXml = entries.get('xl/_rels/workbook.xml.rels');

  if (wbXml && relsXml) {
    const wbDoc = new DOMParser().parseFromString(wbXml, 'application/xml');
    const relsDoc = new DOMParser().parseFromString(relsXml, 'application/xml');
    const relMap = new Map<string, string>();
    for (const rel of Array.from(relsDoc.getElementsByTagName('Relationship'))) {
      const id = rel.getAttribute('Id') || '';
      const target = (rel.getAttribute('Target') || '').replace(/^\/+/, '');
      relMap.set(id, target.startsWith('xl/') ? target : `xl/${target}`);
    }
    for (const sheet of Array.from(wbDoc.getElementsByTagName('sheet'))) {
      const name = sheet.getAttribute('name') || '';
      const rId = sheet.getAttribute('r:id') || sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || '';
      const path = relMap.get(rId);
      if (path && entries.has(path)) {
        sheetInfos.push({ path, name });
      }
    }
  }

  if (sheetInfos.length === 0) {
    for (const key of entries.keys()) {
      if (key.startsWith('xl/worksheets/sheet') && key.endsWith('.xml')) {
        sheetInfos.push({ path: key, name: key });
      }
    }
  }

  const allOperators: Operator[] = [];
  let totalSkipped = 0;
  let cols: string[] = [];

  for (const info of sheetInfos) {
    const xml = entries.get(info.path);
    if (!xml) continue;
    const sheetShift = inferShift(info.name) ?? fallbackShift;
    const rows = parseSheetXmlToRows(xml, sharedStrings);
    const parsed = parseRowsToOperators(rows, sheetShift);
    allOperators.push(...parsed.operators);
    totalSkipped += parsed.skippedRows;
    if (cols.length === 0 && parsed.detectedColumns.length > 0) {
      cols = parsed.detectedColumns;
    }
  }

  return {
    operators: allOperators,
    mananaCount: allOperators.filter((o) => o.shift === 'manana').length,
    tardeCount: allOperators.filter((o) => o.shift === 'tarde').length,
    skippedRows: totalSkipped,
    detectedColumns: cols,
  };
}
