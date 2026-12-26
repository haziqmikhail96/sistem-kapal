import React, { useState, useEffect } from 'react';
import {
  Anchor,
  LayoutDashboard,
  Ship,
  Wallet,
  ClipboardCheck,
  Menu,
  Plus,
  RotateCcw,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import VesselList from './components/VesselList';
import VesselDetail from './components/VesselDetail';
import CostOverview from './components/CostOverview';
import InspectionLog from './components/InspectionLog';
import VesselModal from './components/VesselModal';
import {
  createVessel,
  getVessels,
  resetDemoData,
  saveVessels,
} from './services/storage';

const PAGE_TITLES = {
  dashboard: {
    title: 'Papan Pemuka',
    subtitle: 'Ringkasan status pembinaan kapal & kawalan bajet limbungan',
  },
  vessels: {
    title: 'Senarai Kapal',
    subtitle: 'Urus projek kapal, kemajuan fasa, dan tarikh penyerahan',
  },
  costs: {
    title: 'Kos & Bahan',
    subtitle: 'Pemantauan perbelanjaan mengikut kategori dan bajet projek',
  },
  notes: {
    title: 'Nota Pemeriksaan',
    subtitle: 'Log kualiti, semakan keselamatan, dan isu terbuka',
  },
  detail: {
    title: 'Butiran Projek Kapal',
    subtitle: 'Kemas kini fasa, kos bahan, dan nota pemeriksaan',
  },
};

export default function App() {
  const [vessels, setVessels] = useState(() => getVessels());
  const [page, setPage] = useState('dashboard');
  const [selectedVesselId, setSelectedVesselId] = useState(null);
  const [detailTab, setDetailTab] = useState('phases');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVessel, setEditingVessel] = useState(null);

  useEffect(() => {
    saveVessels(vessels);
  }, [vessels]);

  const selectedVessel = vessels.find((v) => v.id === selectedVesselId) || null;

  const navigate = (nextPage) => {
    setPage(nextPage);
    if (nextPage !== 'detail') setSelectedVesselId(null);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openVesselDetail = (id, tab = 'phases') => {
    setSelectedVesselId(id);
    setDetailTab(tab);
    setPage('detail');
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAddModal = () => {
    setEditingVessel(null);
    setModalOpen(true);
  };

  const openEditModal = (vessel) => {
    setEditingVessel(vessel);
    setModalOpen(true);
  };

  const handleSaveVessel = (formData) => {
    if (editingVessel) {
      setVessels((prev) =>
        prev.map((v) =>
          v.id === editingVessel.id
            ? {
                ...v,
                hullNo: formData.hullNo.trim(),
                name: formData.name.trim(),
                type: formData.type,
                client: formData.client.trim(),
                status: formData.status,
                startDate: formData.startDate,
                targetDate: formData.targetDate,
                budget: Number(formData.budget) || 0,
              }
            : v
        )
      );
      setModalOpen(false);
      setEditingVessel(null);
    } else {
      const created = createVessel(formData);
      setVessels((prev) => [created, ...prev]);
      setModalOpen(false);
      openVesselDetail(created.id, 'phases');
    }
  };

  const handleDeleteVessel = (vessel) => {
    const ok = window.confirm(
      `Padam projek kapal "${vessel.name}" (${vessel.hullNo})? Tindakan ini tidak boleh dibatalkan.`
    );
    if (!ok) return;
    setVessels((prev) => prev.filter((v) => v.id !== vessel.id));
    if (selectedVesselId === vessel.id) {
      navigate('vessels');
    }
  };

  const handleUpdatePhase = (vesselId, phaseId, patch) => {
    setVessels((prev) =>
      prev.map((v) => {
        if (v.id !== vesselId) return v;
        return {
          ...v,
          phases: v.phases.map((p) => (p.id === phaseId ? { ...p, ...patch } : p)),
        };
      })
    );
  };

  const handleAddCost = (vesselId, cost) => {
    setVessels((prev) =>
      prev.map((v) => (v.id === vesselId ? { ...v, costs: [cost, ...(v.costs || [])] } : v))
    );
  };

  const handleDeleteCost = (vesselId, costId) => {
    setVessels((prev) =>
      prev.map((v) =>
        v.id === vesselId ? { ...v, costs: (v.costs || []).filter((c) => c.id !== costId) } : v
      )
    );
  };

  const handleAddNote = (vesselId, note) => {
    setVessels((prev) =>
      prev.map((v) => (v.id === vesselId ? { ...v, notes: [note, ...(v.notes || [])] } : v))
    );
  };

  const handleDeleteNote = (vesselId, noteId) => {
    setVessels((prev) =>
      prev.map((v) =>
        v.id === vesselId ? { ...v, notes: (v.notes || []).filter((n) => n.id !== noteId) } : v
      )
    );
  };

  const handleResetDemo = () => {
    const ok = window.confirm(
      'Tetapkan semula semua data kepada data contoh asal? Perubahan semasa akan dipadam.'
    );
    if (!ok) return;
    setVessels(resetDemoData());
    navigate('dashboard');
  };

  const openIssueCount = vessels.reduce(
    (sum, v) =>
      sum + (v.notes || []).filter((n) => n.severity === 'Isu' || n.severity === 'Semakan').length,
    0
  );

  const headerInfo =
    page === 'detail' && selectedVessel
      ? {
          title: `${selectedVessel.hullNo} · ${selectedVessel.name}`,
          subtitle: `${selectedVessel.type} — ${selectedVessel.client}`,
        }
      : PAGE_TITLES[page] || PAGE_TITLES.dashboard;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Navigasi utama">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Anchor size={20} />
          </div>
          <div>
            <div className="brand-title">LimbungPro</div>
            <div className="brand-sub">Sistem Pembinaan Kapal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu Utama</div>
          <button
            type="button"
            className={`nav-item ${page === 'dashboard' ? 'active' : ''}`}
            onClick={() => navigate('dashboard')}
          >
            <LayoutDashboard size={17} /> Papan Pemuka
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'vessels' || page === 'detail' ? 'active' : ''}`}
            onClick={() => navigate('vessels')}
          >
            <Ship size={17} /> Senarai Kapal
            <span className="nav-count">{vessels.length}</span>
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'costs' ? 'active' : ''}`}
            onClick={() => navigate('costs')}
          >
            <Wallet size={17} /> Kos & Bahan
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'notes' ? 'active' : ''}`}
            onClick={() => navigate('notes')}
          >
            <ClipboardCheck size={17} /> Nota Pemeriksaan
            {openIssueCount > 0 && <span className="nav-count">{openIssueCount}</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-tip">
            Data disimpan secara automatik dalam pelayar anda (localStorage).
          </p>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.08)',
              color: 'rgba(248,250,252,0.88)',
              borderColor: 'rgba(255,255,255,0.12)',
              width: '100%',
            }}
            onClick={handleResetDemo}
          >
            <RotateCcw size={13} /> Reset Data Contoh
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Buka menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 className="topbar-title">{headerInfo.title}</h1>
              <p className="topbar-subtitle">{headerInfo.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            {page !== 'vessels' && (
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={15} /> Tambah Kapal
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          {page === 'dashboard' && (
            <Dashboard
              vessels={vessels}
              onSelectVessel={openVesselDetail}
              onNavigate={navigate}
            />
          )}

          {page === 'vessels' && (
            <VesselList
              vessels={vessels}
              onSelectVessel={openVesselDetail}
              onAddVessel={openAddModal}
              onDeleteVessel={handleDeleteVessel}
            />
          )}

          {page === 'detail' && selectedVessel && (
            <VesselDetail
              vessel={selectedVessel}
              initialTab={detailTab}
              onBack={() => navigate('vessels')}
              onEdit={() => openEditModal(selectedVessel)}
              onDelete={handleDeleteVessel}
              onUpdatePhase={handleUpdatePhase}
              onAddCost={handleAddCost}
              onDeleteCost={handleDeleteCost}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {page === 'costs' && (
            <CostOverview vessels={vessels} onSelectVessel={openVesselDetail} />
          )}

          {page === 'notes' && (
            <InspectionLog vessels={vessels} onSelectVessel={openVesselDetail} />
          )}
        </main>
      </div>

      <VesselModal
        isOpen={modalOpen}
        initialVessel={editingVessel}
        onClose={() => {
          setModalOpen(false);
          setEditingVessel(null);
        }}
        onSave={handleSaveVessel}
      />
    </div>
  );
}
