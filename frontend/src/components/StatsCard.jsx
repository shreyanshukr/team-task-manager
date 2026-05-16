export default function StatsCard({ label, value, icon: Icon, color = '#7c3aed', subLabel, trend }) {
  return (
    <div
      className="card"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: '-20px', right: '-20px',
        width: '80px', height: '80px',
        background: color,
        borderRadius: '50%',
        opacity: 0.12,
        filter: 'blur(20px)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#635f80', marginBottom: '0.4rem' }}>
            {label}
          </p>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#f1f0ff', lineHeight: 1 }}>
            {value ?? '—'}
          </div>
          {subLabel && (
            <p style={{ fontSize: '0.78rem', color: '#635f80', marginTop: '0.35rem' }}>{subLabel}</p>
          )}
          {trend !== undefined && (
            <p style={{ fontSize: '0.75rem', marginTop: '0.35rem', color: trend >= 0 ? '#10b981' : '#ef4444', fontWeight: 600 }}>
              {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last week
            </p>
          )}
        </div>
        <div style={{
          width: 44, height: 44,
          borderRadius: '12px',
          background: `${color}22`,
          border: `1px solid ${color}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={22} color={color} />
        </div>
      </div>
    </div>
  );
}
