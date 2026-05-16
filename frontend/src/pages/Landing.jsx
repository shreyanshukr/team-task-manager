import { Link } from 'react-router-dom';
import { Zap, CheckCircle2, Users, BarChart3, ArrowRight, Shield, Clock } from 'lucide-react';

const features = [
  { icon: CheckCircle2, title: 'Task Management', desc: 'Create, assign and track tasks with priority levels and due dates.', color: '#7c3aed' },
  { icon: Users,       title: 'Team Collaboration', desc: 'Invite team members, assign roles, and work together seamlessly.', color: '#06b6d4' },
  { icon: BarChart3,   title: 'Real-time Dashboard', desc: 'Visual analytics with status breakdowns and team productivity insights.', color: '#10b981' },
  { icon: Shield,      title: 'Role-Based Access', desc: 'Admins manage everything; Members focus on their assigned tasks.', color: '#f59e0b' },
  { icon: Clock,       title: 'Overdue Tracking', desc: 'Never miss a deadline — overdue tasks are flagged automatically.', color: '#ef4444' },
  { icon: Zap,         title: 'Kanban Board', desc: 'Visualize your workflow with a beautiful To Do / In Progress / Done board.', color: '#ec4899' },
];

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* Hero */}
      <div style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '2rem 1.5rem',
        position: 'relative',
        background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(124,58,237,0.2) 0%, transparent 65%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(6,182,212,0.1) 0%, transparent 60%)',
      }}>
        {/* Nav bar */}
        <nav style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
          padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(10,10,20,0.8)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '8px',
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={18} color="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>TaskFlow</span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/login"    className="btn btn-ghost btn-sm" id="landing-login-btn">Log in</Link>
            <Link to="/register" className="btn btn-primary btn-sm" id="landing-register-btn">Get Started</Link>
          </div>
        </nav>

        {/* Hero Content */}
        <div style={{ maxWidth: '760px', marginTop: '4rem' }} className="animate-slide-up">
          {/* Pill badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.35rem 1rem', borderRadius: '99px',
            background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.35)',
            fontSize: '0.8rem', fontWeight: 600, color: '#9d5cf6',
            marginBottom: '2rem',
          }}>
            <Zap size={14} /> Simplified Team Task Management
          </div>

          <h1 style={{ marginBottom: '1.5rem', lineHeight: 1.15 }}>
            Manage Tasks,{' '}
            <span className="gradient-text">Empower Your Team</span>
          </h1>

          <p style={{ fontSize: '1.15rem', color: '#a09ec0', marginBottom: '2.5rem', lineHeight: 1.7, maxWidth: '560px', margin: '0 auto 2.5rem' }}>
            A modern task management platform built for teams. Create projects,
            assign tasks, track progress — all in one beautiful workspace.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg" id="hero-get-started-btn">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg" id="hero-login-btn">
              Sign In
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', gap: '3rem', marginTop: '4rem', flexWrap: 'wrap', justifyContent: 'center',
        }}>
          {[['Manage', 'Projects'], ['Track', 'Tasks'], ['Invite', 'Team Members']].map(([verb, noun]) => (
            <div key={noun} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f1f0ff' }}>{verb}</div>
              <div style={{ fontSize: '0.85rem', color: '#635f80' }}>{noun}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section style={{ padding: '6rem 1.5rem', background: 'rgba(18,18,31,0.8)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ marginBottom: '1rem' }}>Everything Your Team Needs</h2>
            <p style={{ color: '#a09ec0', fontSize: '1.05rem', maxWidth: '500px', margin: '0 auto' }}>
              From task creation to completion — track every step of your project workflow.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card" style={{ transition: 'all 0.25s' }}
                   onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 40px ${color}22`; }}
                   onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '12px',
                  background: `${color}18`, border: `1px solid ${color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1rem',
                }}>
                  <Icon size={24} color={color} />
                </div>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>{title}</h3>
                <p style={{ fontSize: '0.875rem', color: '#a09ec0', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '1rem' }}>Ready to Get Started?</h2>
          <p style={{ color: '#a09ec0', marginBottom: '2rem' }}>
            Create your account in seconds. No credit card required.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg" id="cta-register-btn">
            Create Free Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.07)',
        padding: '1.5rem',
        textAlign: 'center',
        color: '#635f80', fontSize: '0.85rem',
      }}>
        © {new Date().getFullYear()} TaskFlow — Built with MERN Stack
      </footer>
    </div>
  );
}
