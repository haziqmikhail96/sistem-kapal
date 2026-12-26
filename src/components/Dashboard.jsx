import React from 'react';
import {
  Ship,
  Hammer,
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Wallet,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  computeVesselCost,
  computeVesselProgress,
  formatDate,
  formatRM,
} from '../services/storage';

export default function Dashboard({ vessels, onSelectVessel, onNavigate }) {
  const totalVessels = vessels.length;
  const inProgressCount = vessels.filter((v) => v.status === 'Dalam Pembinaan').length;
  const seaTrialCount = vessels.filter((v) => v.status === 'Sea Trial').length;
  const completedCount = vessels.filter((v) => v.status === 'Selesai').length;

  const avgProgress = totalVessels
    ? Math.round(
        vessels.reduce((sum, v) => sum + computeVesselProgress(v.phases), 0) / totalVessels
      )
    : 0;

  const totalBudget = vessels.reduce((sum, v) => sum + (Number(v.budget) || 0), 0);
  const totalCost = vessels.reduce((sum, v) => sum + computeVesselCost(v.costs), 0);
  const budgetPct = totalBudget ? Math.round((totalCost / totalBudget) * 100) : 0;

  // Upcoming phases or open issues
  const openIssues = vessels.flatMap((v) =>
    (v.notes || [])
      .filter((n) => n.severity === 'Isu' || n.severity === 'Semakan')
      .map((n) => ({
        ...n,
        vesselId: v.id,
        vesselName: v.name,
        hullNo: v.hullNo,
      }))
  );

  const activePhases = vessels
    .flatMap((v) =>
      (v.phases || [])
        .filter((p) => p.status !== 'Selesai')
        .map((p) => ({
          ...p,
          vesselId: v.id,
          vesselName: v.name,
          hullNo: v.hullNo,
        }))
    )
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    .slice(0, 5);

  return (
    <div>
      <section className="kpi-grid" aria-label="Ringkasan KPI">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Jumlah Kapal</span>
            <div className="kpi-icon" style={{ background: '#e8eef6', color: '#163156' }}>
              <Ship size={18} />
            </div>
          </div>
          <div className="kpi-value">{totalVessels}</div>
          <div className="kpi-meta">Purata kemajuan {avgProgress}%</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Dalam Pembinaan</span>
            <div className="kpi-icon" style={{ background: '#e0f4f8', color: '#0277a8' }}>
              <Hammer size={18} />
            </div>
          </div>
          <div className="kpi-value">{inProgressCount}</div>
          <div className="kpi-meta">Aktif di limbungan</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Ujian Laut (Sea Trial)</span>
            <div className="kpi-icon" style={{ background: '#fffbeb', color: '#b45309' }}>
              <Compass size={18} />
            </div>
          </div>
          <div className="kpi-value">{seaTrialCount}</div>
          <div className="kpi-meta">Menunggu penyerahan</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Selesai / Diserahkan</span>
            <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="kpi-value">{completedCount}</div>
          <div className="kpi-meta">Projek tamat</div>
        </div>
      </section>

      <div className="dash-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Kemajuan Projek Kapal</h2>
              <p className="card-subtitle">Klik mana-mana kapal untuk membuka butiran & fasa</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('vessels')}
            >
              Lihat Semua <ArrowRight size={14} />
            </button>
          </div>
          <div className="card-body">
            {vessels.length === 0 ? (
              <div className="empty-state">
                <Ship size={28} />
                <h4>Tiada projek kapal lagi</h4>
                <p>Klik butang &ldquo;Tambah Kapal&rdquo; untuk memulakan projek pertama anda.</p>
              </div>
            ) : (
              vessels.map((v) => {
                const pct = computeVesselProgress(v.phases);
                const fillClass = pct === 100 ? 'success' : '';
                return (
                  <div
                    key={v.id}
                    className="progress-row"
                    onClick={() => onSelectVessel(v.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onSelectVessel(v.id);
                    }}
                  >
                    <div className="progress-row-head">
                      <div>
                        <span className="progress-code">{v.hullNo}</span>
                        <span className="progress-name">{v.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <StatusBadge status={v.status} />
                        <span className="progress-pct">{pct}%</span>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${fillClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="cell-sub">
                      {v.type} · {v.client} · Sasaran siap {formatDate(v.targetDate)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Ringkasan Bajet & Kos</h2>
                <p className="card-subtitle">Keseluruhan projek aktif</p>
              </div>
              <Wallet size={18} color="#0277a8" />
            </div>
            <div className="card-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 8,
                }}
              >
                <div>
                  <div className="cell-sub">Kos Semasa</div>
                  <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                    {formatRM(totalCost)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="cell-sub">Jumlah Bajet</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary)' }}>
                    {formatRM(totalBudget)}
                  </div>
                </div>
              </div>
              <div className="progress-track" style={{ height: 10, marginBottom: 8 }}>
                <div
                  className={`progress-fill ${
                    budgetPct > 100 ? 'danger' : budgetPct >= 85 ? 'warning' : ''
                  }`}
                  style={{ width: `${Math.min(100, budgetPct)}%` }}
                />
              </div>
              <div className="cell-sub">
                Penggunaan bajet keseluruhan: <strong>{budgetPct}%</strong> (Baki{' '}
                {formatRM(Math.max(0, totalBudget - totalCost))})
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Perhatian & Isu Terbuka</h2>
                <p className="card-subtitle">Catatan semakan atau isu kualiti</p>
              </div>
              <AlertTriangle size={18} color="#b45309" />
            </div>
            <div className="card-body">
              {openIssues.length === 0 ? (
                <div className="cell-sub">Tiada isu terbuka buat masa ini. Semua berjalan lancar.</div>
              ) : (
                openIssues.slice(0, 4).map((note) => (
                  <div
                    key={note.id}
                    className="alert-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectVessel(note.vesselId, 'notes')}
                  >
                    <StatusBadge status={note.severity} />
                    <div className="alert-body">
                      <div className="alert-title">
                        {note.hullNo} · {note.vesselName}
                      </div>
                      <div className="alert-meta">{note.message}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Fasa Pembinaan Seterusnya</h2>
            <p className="card-subtitle">5 fasa belum selesai mengikut tarikh sasaran paling awal</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kapal</th>
                <th>Fasa</th>
                <th>Status</th>
                <th>Kemajuan</th>
                <th className="text-right">Tarikh Sasaran</th>
              </tr>
            </thead>
            <tbody>
              {activePhases.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    Semua fasa pembinaan telah selesai.
                  </td>
                </tr>
              ) : (
                activePhases.map((p) => (
                  <tr
                    key={p.id}
                    className="clickable-row"
                    onClick={() => onSelectVessel(p.vesselId, 'phases')}
                  >
                    <td>
                      <span className="hull-tag">{p.hullNo}</span>{' '}
                      <span className="cell-primary" style={{ marginLeft: 6 }}>
                        {p.vesselName}
                      </span>
                    </td>
                    <td>
                      <div className="cell-primary">{p.title}</div>
                      <div className="cell-sub">{p.subtitle}</div>
                    </td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${p.progress}%` }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, minWidth: 34 }}>
                          {p.progress}%
                        </span>
                      </div>
                    </td>
                    <td className="text-right">{formatDate(p.dueDate)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
