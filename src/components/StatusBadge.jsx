import React from 'react';

const STATUS_MAP = {
  // Vessel statuses
  Perancangan: 'badge-neutral',
  'Dalam Pembinaan': 'badge-ocean',
  'Sea Trial': 'badge-warning',
  Selesai: 'badge-success',
  Tertangguh: 'badge-danger',
  // Phase statuses
  'Belum Mula': 'badge-neutral',
  'Sedang Berjalan': 'badge-info',
  // Note severities
  OK: 'badge-success',
  Semakan: 'badge-warning',
  Isu: 'badge-danger',
};

export default function StatusBadge({ status }) {
  const cls = STATUS_MAP[status] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
}
