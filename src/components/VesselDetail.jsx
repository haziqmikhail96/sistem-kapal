import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Edit3,
  Trash2,
  Printer,
  ListChecks,
  Wallet,
  ClipboardCheck,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { COST_CATEGORIES, NOTE_SEVERITIES, PHASE_STATUSES } from '../data/seedData';
import {
  computeVesselCost,
  computeVesselProgress,
  formatDate,
  formatRM,
} from '../services/storage';

export default function VesselDetail({
  vessel,
  initialTab = 'phases',
  onBack,
  onEdit,
  onDelete,
  onUpdatePhase,
  onAddCost,
  onDeleteCost,
  onAddNote,
  onDeleteNote,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Cost form state
  const [costForm, setCostForm] = useState({
    item: '',
    category: 'Bahan',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });

  // Note form state
  const [noteForm, setNoteForm] = useState({
    severity: 'OK',
    message: '',
    author: '',
  });

  useEffect(() => {
    setActiveTab(initialTab || 'phases');
  }, [initialTab, vessel?.id]);

  if (!vessel) return null;

  const progress = computeVesselProgress(vessel.phases);
  const totalCost = computeVesselCost(vessel.costs);
  const budgetPct = vessel.budget > 0 ? Math.round((totalCost / vessel.budget) * 100) : 0;

  const handlePhaseStatusChange = (phase, newStatus) => {
    let nextProgress = phase.progress;
    if (newStatus === 'Selesai') nextProgress = 100;
    if (newStatus === 'Belum Mula') nextProgress = 0;
    if (newStatus === 'Sedang Berjalan' && (nextProgress === 0 || nextProgress === 100)) {
      nextProgress = 25;
    }
    onUpdatePhase(vessel.id, phase.id, { status: newStatus, progress: nextProgress });
  };

  const handlePhaseProgressChange = (phase, value) => {
    const num = Number(value);
    let nextStatus = phase.status;
    if (num === 100) nextStatus = 'Selesai';
    else if (num === 0) nextStatus = 'Belum Mula';
    else nextStatus = 'Sedang Berjalan';
    onUpdatePhase(vessel.id, phase.id, { progress: num, status: nextStatus });
  };

  const submitCost = (e) => {
    e.preventDefault();
    if (!costForm.item.trim() || !Number(costForm.amount)) return;
    onAddCost(vessel.id, {
      id: `c-${Date.now()}`,
      item: costForm.item.trim(),
      category: costForm.category,
      amount: Number(costForm.amount),
      date: costForm.date,
    });
    setCostForm({
      item: '',
      category: 'Bahan',
      amount: '',
      date: new Date().toISOString().slice(0, 10),
    });
  };

  const submitNote = (e) => {
    e.preventDefault();
    if (!noteForm.message.trim()) return;
    onAddNote(vessel.id, {
      id: `n-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      severity: noteForm.severity,
      message: noteForm.message.trim(),
      author: noteForm.author.trim() || 'Pengurus Limbungan',
    });
    setNoteForm({
      severity: 'OK',
      message: '',
      author: noteForm.author,
    });
  };

  return (
    <div>
      <div className="no-print" style={{ marginBottom: 14 }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          <ArrowLeft size={15} /> Kembali ke Senarai Kapal
        </button>
      </div>

      <section className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="detail-hero">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span className="hull-tag">{vessel.hullNo}</span>
                <StatusBadge status={vessel.status} />
                <span className="cell-sub">{vessel.type}</span>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 800 }}>{vessel.name}</h2>
              <p className="cell-sub" style={{ marginTop: 2, fontSize: 13 }}>
                Pelanggan: {vessel.client}
              </p>
            </div>

            <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={14} /> Cetak
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onEdit}>
                <Edit3 size={14} /> Sunting
              </button>
              <button
                type="button"
                className="btn btn-danger-ghost btn-sm"
                onClick={() => onDelete(vessel)}
              >
                <Trash2 size={14} /> Padam
              </button>
            </div>
          </div>

          <div style={{ marginTop: 8 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                marginBottom: 6,
              }}
            >
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                Kemajuan Keseluruhan (auto-kira dari 6 fasa)
              </span>
              <span style={{ fontWeight: 800, color: 'var(--ocean-600)' }}>{progress}%</span>
            </div>
            <div className="progress-track" style={{ height: 10 }}>
              <div
                className={`progress-fill ${progress === 100 ? 'success' : ''}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="detail-meta-grid">
            <div>
              <div className="meta-label">Tarikh Mula</div>
              <div className="meta-value">{formatDate(vessel.startDate)}</div>
            </div>
            <div>
              <div className="meta-label">Sasaran Siap</div>
              <div className="meta-value">{formatDate(vessel.targetDate)}</div>
            </div>
            <div>
              <div className="meta-label">Bajet Diluluskan</div>
              <div className="meta-value">{formatRM(vessel.budget)}</div>
            </div>
            <div>
              <div className="meta-label">Kos Semasa ({budgetPct}%)</div>
              <div
                className="meta-value"
                style={{
                  color:
                    budgetPct > 100
                      ? 'var(--danger-text)'
                      : budgetPct >= 85
                        ? 'var(--warning-text)'
                        : undefined,
                }}
              >
                {formatRM(totalCost)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {budgetPct > 100 && (
        <div className="banner banner-danger" role="alert">
          <AlertTriangle size={17} />
          <span>
            <strong>Melebihi Bajet:</strong> Kos semasa ({formatRM(totalCost)}) telah melebihi
            bajet sebanyak {formatRM(totalCost - vessel.budget)}.
          </span>
        </div>
      )}
      {budgetPct >= 85 && budgetPct <= 100 && (
        <div className="banner banner-warning" role="alert">
          <AlertTriangle size={17} />
          <span>
            <strong>Amaran Bajet:</strong> Penggunaan bajet kini berada pada tahap {budgetPct}%.
          </span>
        </div>
      )}

      <div className="tabs no-print">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'phases' ? 'active' : ''}`}
          onClick={() => setActiveTab('phases')}
        >
          <ListChecks size={15} /> Fasa Pembinaan ({vessel.phases?.length || 0})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'costs' ? 'active' : ''}`}
          onClick={() => setActiveTab('costs')}
        >
          <Wallet size={15} /> Kos & Bahan ({vessel.costs?.length || 0})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          <ClipboardCheck size={15} /> Pemeriksaan & Nota ({vessel.notes?.length || 0})
        </button>
      </div>

      {activeTab === 'phases' && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Penjejakan Fasa Pembinaan</h3>
              <p className="card-subtitle">
                Kemas kini status atau peratus kemajuan — kemajuan kapal dikira automatik
              </p>
            </div>
          </div>
          <div>
            {(vessel.phases || []).map((phase) => (
              <div key={phase.id} className="phase-card">
                <div
                  className={`phase-num ${
                    phase.status === 'Selesai'
                      ? 'done'
                      : phase.status === 'Sedang Berjalan'
                        ? 'active'
                        : ''
                  }`}
                >
                  {phase.order}
                </div>

                <div>
                  <div className="phase-title">{phase.title}</div>
                  <div className="phase-sub">{phase.subtitle}</div>
                </div>

                <select
                  className="select"
                  value={phase.status}
                  aria-label={`Status fasa ${phase.title}`}
                  onChange={(e) => handlePhaseStatusChange(phase, e.target.value)}
                >
                  {PHASE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <div className="phase-slider-wrap">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="phase-slider"
                    value={phase.progress}
                    aria-label={`Peratus fasa ${phase.title}`}
                    onChange={(e) => handlePhaseProgressChange(phase, e.target.value)}
                  />
                  <span style={{ fontWeight: 700, fontSize: 12.5, minWidth: 36 }}>
                    {phase.progress}%
                  </span>
                </div>

                <input
                  type="date"
                  className="input"
                  value={phase.dueDate || ''}
                  aria-label={`Tarikh sasaran ${phase.title}`}
                  onChange={(e) =>
                    onUpdatePhase(vessel.id, phase.id, { dueDate: e.target.value })
                  }
                />

                <div className="phase-notes-row">
                  <input
                    type="text"
                    className="input"
                    placeholder="Nota ringkas fasa ini..."
                    value={phase.notes || ''}
                    onChange={(e) =>
                      onUpdatePhase(vessel.id, phase.id, { notes: e.target.value })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'costs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card no-print">
            <div className="card-header">
              <h3 className="card-title">Rekod Kos / Bahan Baharu</h3>
            </div>
            <div className="card-body">
              <form className="inline-form-grid" onSubmit={submitCost}>
                <div className="form-field">
                  <label htmlFor="costItem">Item / Perbelanjaan</label>
                  <input
                    id="costItem"
                    className="input"
                    placeholder="cth. Plat Keluli 12mm"
                    value={costForm.item}
                    onChange={(e) => setCostForm((f) => ({ ...f, item: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="costCategory">Kategori</label>
                  <select
                    id="costCategory"
                    className="select"
                    value={costForm.category}
                    onChange={(e) => setCostForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {COST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="costAmount">Jumlah (RM)</label>
                  <input
                    id="costAmount"
                    type="number"
                    min="1"
                    className="input"
                    placeholder="50000"
                    value={costForm.amount}
                    onChange={(e) => setCostForm((f) => ({ ...f, amount: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="costDate">Tarikh</label>
                  <input
                    id="costDate"
                    type="date"
                    className="input"
                    value={costForm.date}
                    onChange={(e) => setCostForm((f) => ({ ...f, date: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Plus size={15} /> Tambah
                </button>
              </form>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Senarai Perbelanjaan</h3>
                <p className="card-subtitle">
                  Jumlah kos: <strong>{formatRM(totalCost)}</strong> drpd bajet{' '}
                  {formatRM(vessel.budget)}
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tarikh</th>
                    <th>Item / Penerangan</th>
                    <th>Kategori</th>
                    <th className="text-right">Jumlah (RM)</th>
                    <th className="text-right no-print">Padam</th>
                  </tr>
                </thead>
                <tbody>
                  {(vessel.costs || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="empty-state">
                        Belum ada rekod kos atau bahan untuk kapal ini.
                      </td>
                    </tr>
                  ) : (
                    vessel.costs.map((c) => (
                      <tr key={c.id}>
                        <td>{formatDate(c.date)}</td>
                        <td className="cell-primary">{c.item}</td>
                        <td>
                          <span className="badge badge-neutral">{c.category}</span>
                        </td>
                        <td className="text-right" style={{ fontWeight: 700 }}>
                          {formatRM(c.amount)}
                        </td>
                        <td className="text-right no-print">
                          <button
                            type="button"
                            className="btn btn-danger-ghost btn-icon"
                            title="Padam item kos"
                            onClick={() => onDeleteCost(vessel.id, c.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'notes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card no-print">
            <div className="card-header">
              <h3 className="card-title">Tambah Nota Pemeriksaan / Isu</h3>
            </div>
            <div className="card-body">
              <form className="note-form-grid" onSubmit={submitNote}>
                <div className="form-field">
                  <label htmlFor="noteSeverity">Status</label>
                  <select
                    id="noteSeverity"
                    className="select"
                    value={noteForm.severity}
                    onChange={(e) => setNoteForm((f) => ({ ...f, severity: e.target.value }))}
                  >
                    {NOTE_SEVERITIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="noteMessage">Catatan Pemeriksaan</label>
                  <input
                    id="noteMessage"
                    className="input"
                    placeholder="cth. Pemeriksaan kimpalan blok buritan lulus."
                    value={noteForm.message}
                    onChange={(e) => setNoteForm((f) => ({ ...f, message: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="noteAuthor">Pemeriksa</label>
                  <input
                    id="noteAuthor"
                    className="input"
                    placeholder="Nama pemeriksa"
                    value={noteForm.author}
                    onChange={(e) => setNoteForm((f) => ({ ...f, author: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  <Plus size={15} /> Simpan
                </button>
              </form>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h3 className="card-title">Log Pemeriksaan Harian</h3>
            </div>
            <div className="card-body">
              {(vessel.notes || []).length === 0 ? (
                <div className="empty-state">
                  <ClipboardCheck size={28} />
                  <h4>Tiada nota pemeriksaan lagi</h4>
                  <p>Rekod kemajuan harian atau isu kualiti pembinaan di atas.</p>
                </div>
              ) : (
                vessel.notes.map((n) => (
                  <div key={n.id} className="alert-item">
                    <StatusBadge status={n.severity} />
                    <div className="alert-body">
                      <div className="alert-title" style={{ fontWeight: 500 }}>
                        {n.message}
                      </div>
                      <div className="alert-meta">
                        {formatDate(n.date)} · Oleh {n.author}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-icon no-print"
                      title="Padam nota"
                      onClick={() => onDeleteNote(vessel.id, n.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
