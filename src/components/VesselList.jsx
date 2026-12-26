import React, { useState, useMemo } from 'react';
import { Search, Plus, Ship, Download, Eye, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { VESSEL_STATUSES } from '../data/seedData';
import {
  computeVesselCost,
  computeVesselProgress,
  exportVesselsCSV,
  formatDate,
  formatRM,
} from '../services/storage';

export default function VesselList({ vessels, onSelectVessel, onAddVessel, onDeleteVessel }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vessels.filter((v) => {
      const matchStatus = statusFilter === 'Semua' || v.status === statusFilter;
      const matchQuery =
        !q ||
        v.hullNo.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.client.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [vessels, query, statusFilter]);

  return (
    <div>
      <div className="toolbar">
        <div className="search-wrap">
          <Search size={15} className="search-icon" />
          <input
            type="search"
            className="input search-input"
            placeholder="Cari kod hull, nama kapal, jenis atau pelanggan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari kapal"
          />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => exportVesselsCSV(filtered)}
            disabled={filtered.length === 0}
          >
            <Download size={15} /> Eksport CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={onAddVessel}>
            <Plus size={15} /> Tambah Kapal
          </button>
        </div>
      </div>

      <div className="filter-pills" style={{ marginBottom: 16 }}>
        {['Semua', ...VESSEL_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            className={`pill-btn ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <section className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kod Hull</th>
                <th>Nama Kapal & Pelanggan</th>
                <th>Jenis</th>
                <th>Status</th>
                <th>Kemajuan</th>
                <th className="text-right">Kos / Bajet</th>
                <th className="text-right">Sasaran Siap</th>
                <th className="text-right no-print">Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <Ship size={28} />
                      <h4>Tiada kapal ditemui</h4>
                      <p>Cuba ubah kata kunci carian atau penapis status.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((v) => {
                  const pct = computeVesselProgress(v.phases);
                  const cost = computeVesselCost(v.costs);
                  const overBudget = v.budget > 0 && cost > v.budget;
                  return (
                    <tr
                      key={v.id}
                      className="clickable-row"
                      onClick={() => onSelectVessel(v.id)}
                    >
                      <td>
                        <span className="hull-tag">{v.hullNo}</span>
                      </td>
                      <td>
                        <div className="cell-primary">{v.name}</div>
                        <div className="cell-sub">{v.client}</div>
                      </td>
                      <td>{v.type}</td>
                      <td>
                        <StatusBadge status={v.status} />
                      </td>
                      <td style={{ minWidth: 130 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-track">
                            <div
                              className={`progress-fill ${pct === 100 ? 'success' : ''}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 700, minWidth: 34 }}>
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="text-right">
                        <div
                          className="cell-primary"
                          style={{ color: overBudget ? 'var(--danger-text)' : undefined }}
                        >
                          {formatRM(cost)}
                        </div>
                        <div className="cell-sub">drpd {formatRM(v.budget)}</div>
                      </td>
                      <td className="text-right">{formatDate(v.targetDate)}</td>
                      <td
                        className="text-right no-print"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon"
                            title="Lihat butiran"
                            onClick={() => onSelectVessel(v.id)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-icon"
                            title="Padam kapal"
                            onClick={() => onDeleteVessel(v)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
