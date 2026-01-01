'use client';

import React, { useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { ref, push, set, remove } from 'firebase/database';
import { database } from '../firebase/config';
import * as XLSX from 'xlsx';

type Row = Record<string, string>;

async function parseSpreadsheet(file: File): Promise<{ headers: string[]; rows: Row[] }> {
  const name = file.name.toLowerCase();
  const isCSV = name.endsWith('.csv');
  let workbook: XLSX.WorkBook | null = null;
  if (isCSV) {
    const text = await file.text();
    workbook = XLSX.read(text, { type: 'string' });
  } else {
    const data = await file.arrayBuffer();
    workbook = XLSX.read(data, { type: 'array' });
  }
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { headers: [], rows: [] };
  const sheet = workbook.Sheets[sheetName];
  const aoa = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as any[];
  if (!aoa || aoa.length === 0) return { headers: [], rows: [] };
  // Find header row: first row with >= 2 non-empty cells
  let headerIndex = 0;
  for (let i = 0; i < Math.min(20, aoa.length); i++) {
    const candidate = aoa[i] as any[];
    const nonEmpty = (candidate || []).filter((c: any) => String(c).trim().length > 0).length;
    if (nonEmpty >= 2) { headerIndex = i; break; }
  }
  const rawHeaders = (aoa[headerIndex] as any[]).map((h) => String(h).trim());
  const rows: Row[] = [];
  for (let i = headerIndex + 1; i < aoa.length; i++) {
    const cols = aoa[i] as any[];
    const row: Row = {};
    rawHeaders.forEach((h, idx) => { row[h] = String(cols?.[idx] ?? '').trim(); });
    if (Object.values(row).some(v => v && v.length > 0)) {
      rows.push(row);
    }
  }
  return { headers: rawHeaders, rows };
}

function normalizeHeader(h: string): string {
  const s = String(h || '').trim().toLowerCase();
  const map: Record<string, string> = {
    'á': 'a', 'à': 'a', 'â': 'a', 'ã': 'a', 'ä': 'a',
    'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
    'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i',
    'ó': 'o', 'ò': 'o', 'ô': 'o', 'õ': 'o', 'ö': 'o',
    'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u',
    'ç': 'c'
  };
  return s.split('').map(ch => map[ch] ?? ch).join('').replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function getSynonyms(key: 'EAN' | 'SKU' | 'Descrição' | 'custo' | 'Imagem' | 'Marca'): string[] {
  switch (key) {
    case 'EAN':
      return ['ean', 'ean13', 'codigo de barras', 'codigo barras'];
    case 'SKU':
      return ['sku', 'codigo', 'codigo interno', 'referencia', 'ref'];
    case 'Descrição':
      return ['descricao', 'descr', 'description', 'desc'];
    case 'custo':
      return ['custo', 'preco', 'preco de custo', 'preco custo', 'preco unitario', 'valor'];
    case 'Imagem':
      return ['imagem', 'url imagem', 'url_imagem', 'link imagem', 'foto', 'image', 'picture'];
    case 'Marca':
      return ['marca', 'brand'];
  }
}

function findOriginalHeader(headers: string[], key: 'EAN' | 'SKU' | 'Descrição' | 'custo' | 'Imagem' | 'Marca'): string | null {
  const synonyms = getSynonyms(key);
  const normalizedSyns = new Set(synonyms.map(normalizeHeader));
  for (const h of headers) {
    const nh = normalizeHeader(h);
    if (normalizedSyns.has(nh)) return h;
  }
  return null;
}

function getMissingCanonicalColumns(headers: string[]): string[] {
  const required: Array<'EAN' | 'SKU' | 'Descrição' | 'custo' | 'Imagem' | 'Marca'> = ['EAN', 'SKU', 'Descrição', 'custo', 'Imagem', 'Marca'];
  const missing: string[] = [];
  for (const key of required) {
    const found = findOriginalHeader(headers, key);
    if (!found) missing.push(key);
  }
  return missing;
}

function getCell(headers: string[], row: Row, key: 'EAN' | 'SKU' | 'Descrição' | 'custo' | 'Imagem' | 'Marca'): string {
  const h = findOriginalHeader(headers, key);
  if (!h) return '';
  return String(row[h] ?? '').trim();
}

export default function ImportPage() {
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [status, setStatus] = useState<string>('');
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [successCount, setSuccessCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);

  const requiredHeaders = useMemo(() => [
    'EAN', 'SKU', 'Descrição', 'custo', 'Imagem', 'Marca'
  ], []);


  const handleFile = async (file: File) => {
    setFileName(file.name);
    const name = file.name.toLowerCase();
    const allowed = ['.xlsx', '.xls', '.xlsm', '.xlsb', '.xlt', '.xltx', '.xltm', '.csv', '.tsv', '.ods'];
    if (!allowed.some(ext => name.endsWith(ext))) {
      setHeaders([]);
      setRows([]);
      setStatus('Arquivo inválido. Selecione um arquivo de planilha (xlsx, xls, csv, ods)');
      return;
    }
    const { headers, rows } = await parseSpreadsheet(file);
    setHeaders(headers);
    setRows(rows);
    const missingCanonical = getMissingCanonicalColumns(headers);
    const base = `Arquivo carregado com ${rows.length} linha(s).`;
    setStatus(missingCanonical.length > 0 ? `${base} Faltam colunas: ${missingCanonical.join(', ')}` : base);
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    const missingCanonical = getMissingCanonicalColumns(headers);
    setImporting(true);
    setSuccessCount(0);
    setErrorCount(0);
    setLastError(null);
    for (const r of rows) {
      const ean = getCell(headers, r, 'EAN');
      const sku = getCell(headers, r, 'SKU');
      const descricao = getCell(headers, r, 'Descrição');
      const image = getCell(headers, r, 'Imagem');
      const marca = getCell(headers, r, 'Marca');
      const custo = getCell(headers, r, 'custo') || '0';
      const listing = {
        title: `${marca} ${sku}`.trim(),
        price: custo,
        image,
        description: descricao,
        status: 'unavailable',
        date: new Date().toISOString(),
        clicks: 0,
        updatedAt: new Date().toISOString(),
        ean,
      };
      try {
        const listingsRef = ref(database, 'listings');
        const newRef = push(listingsRef);
        await set(newRef, listing);
        setSuccessCount((c) => c + 1);
      } catch (err: any) {
        setErrorCount((c) => c + 1);
        const msg = String(err?.message || '');
        setLastError(msg);
      }
    }
    setImporting(false);
    setStatus(`Importação concluída: ${successCount} sucesso(s), ${errorCount} erro(s).${missingCanonical.length > 0 ? ' Atenção: faltaram colunas ' + missingCanonical.join(', ') + '.' : ''}`);
  };

  const handleClearListings = async () => {
    const ok = typeof window !== 'undefined' ? window.confirm('Tem certeza que deseja limpar todos os cadastros? Esta ação não pode ser desfeita.') : true;
    if (!ok) return;
    setClearing(true);
    setLastError(null);
    try {
      await remove(ref(database, 'listings'));
      setStatus('Todos os cadastros foram removidos.');
      setHeaders([]);
      setRows([]);
    } catch (err: any) {
      const msg = String(err?.message || '');
      setLastError(msg);
      setStatus('Falha ao remover cadastros.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
          Importar anúncios via planilha
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
          Formato esperado de colunas: EAN, SKU, Descrição, custo, Imagem, Marca.
          Aceita arquivos: XLSX, XLS, CSV, ODS.
        </p>

        <input
          type="file"
          accept="*/*,.xlsx,.xls,.xlsm,.xlsb,.xlt,.xltx,.xltm,.csv,.tsv,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/vnd.ms-excel.sheet.macroEnabled.12,application/vnd.ms-excel.sheet.binary.macroEnabled.12,application/vnd.ms-excel.template.macroEnabled.12,text/csv,text/tab-separated-values,application/vnd.oasis.opendocument.spreadsheet"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          style={{ marginBottom: 16 }}
        />

        {fileName && (
          <div style={{ marginBottom: 12, color: 'var(--text-secondary)' }}>
            Arquivo: {fileName}
          </div>
        )}

        {headers.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Cabeçalhos detectados:</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {headers.map((h) => (
                <span key={h} style={{
                  padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 999,
                  backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontSize: 12
                }}>{h}</span>
              ))}
            </div>
          </div>
        )}

        {rows.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Prévia (até 5 linhas):</div>
            <div style={{
              border: '1px solid var(--border-color)', borderRadius: 12, overflow: 'hidden'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {headers.map((h) => (
                      <th key={h} style={{ textAlign: 'left', padding: 10, background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((r, idx) => (
                    <tr key={idx}>
                      {headers.map((h) => (
                        <td key={h} style={{ padding: 10, borderTop: '1px solid var(--border-color)' }}>{r[h]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing || rows.length === 0}
            style={{
              padding: '10px 16px', borderRadius: 8, backgroundColor: 'var(--accent-blue)', color: '#fff',
              fontWeight: 600, opacity: importing || rows.length === 0 ? 0.6 : 1, cursor: importing || rows.length === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            {importing ? 'Importando...' : 'Importar anúncios'}
          </button>
          <button
            type="button"
            onClick={handleClearListings}
            disabled={clearing}
            style={{
              padding: '10px 16px', borderRadius: 8, backgroundColor: '#e53935', color: '#fff',
              fontWeight: 600, opacity: clearing ? 0.6 : 1, cursor: clearing ? 'not-allowed' : 'pointer'
            }}
          >
            {clearing ? 'Limpando...' : 'Limpar cadastros'}
          </button>
          <span style={{ alignSelf: 'center', color: 'var(--text-secondary)' }}>{status}</span>
        </div>

        {lastError && (
          <div style={{
            marginTop: 12, padding: 12, borderRadius: 12, border: '1px solid rgba(229,57,53,0.4)', background: 'rgba(229,57,53,0.08)', color: '#ff5252'
          }}>
            Último erro: {lastError}
            <div style={{ marginTop: 6, fontSize: 12 }}>
              Dica: Se ver <code>permission_denied</code>, publique regras abertas no Realtime Database para testes:
              <code>{'{ "rules": { ".read": true, ".write": true } }'}</code>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
