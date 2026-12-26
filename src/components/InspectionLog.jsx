import React, { useState, useMemo } from 'react';
import { ClipboardCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { NOTE_SEVERITIES } from '../data/seedData';
import { formatDate } from '../services/storage';

export default function InspectionLog({ vessels, onSelectVessel }) {
  const [severityFilter, setSeverityFilter] = useState('Semua');

  const allNotes = useMemo(
    () =>
      vessels
        .flatMap((v) =>
          (v.notes || []).map((n) => ({
            ...n,
            vesselId: v.id,
            vesselName: v.name,
            hullNo: v.hullNo,
          }))
        )
        .filter((n) => severityFilter === 'Semua' || n.severity === severityFilter)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [vessels, severityFilter]
  );

  return (
    <div>
      <div className="filter-pills" style={{ marginBottom: 16 }}>
        {['Semua', ...NOTE_SEVERITIES].map((sev) => (
          <button
            key={sev}
            type="button"
            className={`pill-btn ${severityFilter === sev ? 'active' : ''}`}
            onClick={() => setSeverityFilter(sev)}
          >
            {sev}
          </button>
        ))}
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Log Pemeriksaan & Catatan Kualiti</h2>
            <p className="card-subtitle">Semua catatan daripada semua projek kapal</p>
          </div>
          <ClipboardCheck size={18} color="#0277a8" />
        </div>
        <div className="card-body">
          {allNotes.length === 0 ? (
            <div className="empty-state">
              <ClipboardCheck size={28} />
              <h4>Tiada nota pemeriksaan ditemui</h4>
              <p>Cuba tukar penapis atau tambah nota dalam halaman butiran kapal.</p>
            </div>
          ) : (
            allNotes.map((n) => (
              <div
                key={n.id}
                className="alert-item"
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectVessel(n.vesselId, 'notes')}
              >
                <StatusBadge status={n.severity} />
                <div className="alert-body">
                  <div className="alert-title">
                    <span className="hull-tag" style={{ marginRight: 8 }}>
                      {n.hullNo}
                    </span>
                    {n.vesselName}
                  </div>
                  <p style={{ fontSize: 13.5, marginTop: 4, color: 'var(--text-primary)' }}>
                    {n.message}
                  </p>
                  <div className="alert-meta">
                    {formatDate(n.date)} · Oleh {n.author}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
