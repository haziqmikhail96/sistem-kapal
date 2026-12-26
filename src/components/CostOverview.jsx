import React, { useMemo } from 'react';
import { Wallet } from 'lucide-react';
import { COST_CATEGORIES } from '../data/seedData';
import { computeVesselCost, formatDate, formatRM } from '../services/storage';

export default function CostOverview({ vessels, onSelectVessel }) {
  const allCosts = useMemo(
    () =>
      vessels
        .flatMap((v) =>
          (v.costs || []).map((c) => ({
            ...c,
            vesselId: v.id,
            vesselName: v.name,
            hullNo: v.hullNo,
          }))
        )
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [vessels]
  );

  const totalBudget = vessels.reduce((s, v) => s + (Number(v.budget) || 0), 0);
  const totalSpent = allCosts.reduce((s, c) => s + (Number(c.amount) || 0), 0);

  const byCategory = COST_CATEGORIES.map((cat) => {
    const amount = allCosts
      .filter((c) => c.category === cat)
      .reduce((s, c) => s + (Number(c.amount) || 0), 0);
    const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
    return { category: cat, amount, pct };
  });

  return (
    <div>
      <div className="dash-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Pecahan Kos Mengikut Kategori</h2>
              <p className="card-subtitle">Jumlah perbelanjaan merentas semua projek kapal</p>
            </div>
            <Wallet size={18} color="#0277a8" />
          </div>
          <div className="card-body">
            {byCategory.map((item) => (
              <div key={item.category} className="cat-row">
                <div className="cat-row-head">
                  <span style={{ fontWeight: 600 }}>{item.category}</span>
                  <span>
                    <strong>{formatRM(item.amount)}</strong>{' '}
                    <span className="cell-sub">({item.pct}%)</span>
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Bajet vs Kos Setiap Kapal</h2>
              <p className="card-subtitle">
                Keseluruhan: {formatRM(totalSpent)} / {formatRM(totalBudget)}
              </p>
            </div>
          </div>
          <div className="card-body">
            {vessels.map((v) => {
              const cost = computeVesselCost(v.costs);
              const pct = v.budget > 0 ? Math.round((cost / v.budget) * 100) : 0;
              return (
                <div
                  key={v.id}
                  className="progress-row"
                  onClick={() => onSelectVessel(v.id, 'costs')}
                >
                  <div className="progress-row-head">
                    <div>
                      <span className="progress-code">{v.hullNo}</span>
                      <span className="progress-name">{v.name}</span>
                    </div>
                    <span
                      className="progress-pct"
                      style={{
                        color:
                          pct > 100
                            ? 'var(--danger-text)'
                            : pct >= 85
                              ? 'var(--warning-text)'
                              : undefined,
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        pct > 100 ? 'danger' : pct >= 85 ? 'warning' : ''
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                  <div className="cell-sub">
                    {formatRM(cost)} dibelanjakan drpd bajet {formatRM(v.budget)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Semua Rekod Perbelanjaan & Bahan</h2>
            <p className="card-subtitle">Disusun mengikut tarikh terkini</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tarikh</th>
                <th>Kapal</th>
                <th>Item / Perbelanjaan</th>
                <th>Kategori</th>
                <th className="text-right">Jumlah (RM)</th>
              </tr>
            </thead>
            <tbody>
              {allCosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-state">
                    Tiada rekod kos lagi.
                  </td>
                </tr>
              ) : (
                allCosts.map((c) => (
                  <tr
                    key={c.id}
                    className="clickable-row"
                    onClick={() => onSelectVessel(c.vesselId, 'costs')}
                  >
                    <td>{formatDate(c.date)}</td>
                    <td>
                      <span className="hull-tag">{c.hullNo}</span>{' '}
                      <span className="cell-primary" style={{ marginLeft: 6 }}>
                        {c.vesselName}
                      </span>
                    </td>
                    <td className="cell-primary">{c.item}</td>
                    <td>
                      <span className="badge badge-neutral">{c.category}</span>
                    </td>
                    <td className="text-right" style={{ fontWeight: 700 }}>
                      {formatRM(c.amount)}
                    </td>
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
