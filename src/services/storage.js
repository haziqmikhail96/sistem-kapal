import { INITIAL_VESSELS, createDefaultPhases } from '../data/seedData';

const STORAGE_KEY = 'sistem_kapal_vessels_v1';

export function computeVesselProgress(phases = []) {
  if (!phases.length) return 0;
  const total = phases.reduce((sum, p) => {
    if (p.status === 'Selesai') return sum + 100;
    return sum + Math.max(0, Math.min(100, Number(p.progress) || 0));
  }, 0);
  return Math.round(total / phases.length);
}

export function computeVesselCost(costs = []) {
  return costs.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
}

export function formatRM(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency: 'MYR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function getVessels() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_VESSELS));
      return INITIAL_VESSELS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_VESSELS;
  } catch {
    return INITIAL_VESSELS;
  }
}

export function saveVessels(vessels) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vessels));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return vessels;
}

export function resetDemoData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_VESSELS));
  return INITIAL_VESSELS;
}

export function createVessel(data) {
  const id = `v-${Date.now()}`;
  return {
    id,
    hullNo: data.hullNo.trim(),
    name: data.name.trim(),
    type: data.type,
    client: data.client.trim(),
    status: data.status || 'Perancangan',
    startDate: data.startDate,
    targetDate: data.targetDate,
    budget: Number(data.budget) || 0,
    phases: createDefaultPhases(id, data.startDate),
    costs: [],
    notes: [],
  };
}

export function exportVesselsCSV(vessels) {
  const headers = [
    'Kod Hull',
    'Nama Kapal',
    'Jenis',
    'Pelanggan',
    'Status',
    'Tarikh Mula',
    'Anggaran Siap',
    'Kemajuan (%)',
    'Bajet (RM)',
    'Kos Semasa (RM)',
  ];
  const rows = vessels.map((v) => [
    v.hullNo,
    v.name,
    v.type,
    v.client,
    v.status,
    v.startDate,
    v.targetDate,
    computeVesselProgress(v.phases),
    v.budget,
    computeVesselCost(v.costs),
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `laporan-sistem-kapal-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
