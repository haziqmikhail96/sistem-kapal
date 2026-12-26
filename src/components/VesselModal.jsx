import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { VESSEL_STATUSES, VESSEL_TYPES } from '../data/seedData';

const EMPTY_FORM = {
  hullNo: '',
  name: '',
  type: 'Tugboat',
  client: '',
  status: 'Perancangan',
  startDate: new Date().toISOString().slice(0, 10),
  targetDate: '',
  budget: '',
};

export default function VesselModal({ isOpen, initialVessel, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialVessel) {
      setForm({
        hullNo: initialVessel.hullNo || '',
        name: initialVessel.name || '',
        type: initialVessel.type || 'Tugboat',
        client: initialVessel.client || '',
        status: initialVessel.status || 'Perancangan',
        startDate: initialVessel.startDate || '',
        targetDate: initialVessel.targetDate || '',
        budget: initialVessel.budget ?? '',
      });
    } else {
      const nextYear = new Date();
      nextYear.setMonth(nextYear.getMonth() + 10);
      setForm({
        ...EMPTY_FORM,
        targetDate: nextYear.toISOString().slice(0, 10),
      });
    }
    setError('');
  }, [initialVessel, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.hullNo.trim() || !form.name.trim() || !form.client.trim()) {
      setError('Sila lengkapkan Kod Hull, Nama Kapal, dan Nama Pelanggan.');
      return;
    }
    if (Number(form.budget) < 0) {
      setError('Bajet mestilah nilai positif.');
      return;
    }
    onSave(form);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vessel-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div className="modal-header">
          <h3 id="vessel-modal-title" style={{ fontSize: 17, fontWeight: 700 }}>
            {initialVessel ? 'Sunting Projek Kapal' : 'Tambah Projek Kapal Baharu'}
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="banner banner-danger" role="alert">
                {error}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="hullNo">Kod Hull / No. Projek *</label>
                <input
                  id="hullNo"
                  className="input"
                  placeholder="cth. HT-002"
                  value={form.hullNo}
                  onChange={handleChange('hullNo')}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="vesselType">Jenis Kapal</label>
                <select
                  id="vesselType"
                  className="select"
                  value={form.type}
                  onChange={handleChange('type')}
                >
                  {VESSEL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field form-span-2">
                <label htmlFor="vesselName">Nama Kapal *</label>
                <input
                  id="vesselName"
                  className="input"
                  placeholder="cth. MT Samudera Jaya"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                />
              </div>

              <div className="form-field form-span-2">
                <label htmlFor="client">Nama Pelanggan / Pemilik *</label>
                <input
                  id="client"
                  className="input"
                  placeholder="cth. Syarikat Perkapalan Timur Sdn Bhd"
                  value={form.client}
                  onChange={handleChange('client')}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  className="select"
                  value={form.status}
                  onChange={handleChange('status')}
                >
                  {VESSEL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="budget">Bajet Pembinaan (RM)</label>
                <input
                  id="budget"
                  type="number"
                  min="0"
                  step="1000"
                  className="input"
                  placeholder="cth. 2500000"
                  value={form.budget}
                  onChange={handleChange('budget')}
                />
              </div>

              <div className="form-field">
                <label htmlFor="startDate">Tarikh Mula</label>
                <input
                  id="startDate"
                  type="date"
                  className="input"
                  value={form.startDate}
                  onChange={handleChange('startDate')}
                />
              </div>

              <div className="form-field">
                <label htmlFor="targetDate">Anggaran Tarikh Siap</label>
                <input
                  id="targetDate"
                  type="date"
                  className="input"
                  value={form.targetDate}
                  onChange={handleChange('targetDate')}
                />
              </div>
            </div>

            {!initialVessel && (
              <p className="cell-sub" style={{ marginTop: 14 }}>
                6 fasa standard pembinaan kapal akan dijana secara automatik untuk projek baharu ini.
              </p>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary">
              {initialVessel ? 'Simpan Perubahan' : 'Cipta Projek Kapal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
