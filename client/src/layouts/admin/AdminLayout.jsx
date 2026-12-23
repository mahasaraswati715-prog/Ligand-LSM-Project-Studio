import React from 'react';
import { Outlet } from 'react-router-dom';
import { Brand, Nav, Account } from '../../components/UI';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Brand />
        <div className="side-label">MANAGEMENT</div>
        <nav>
          <Nav 
            items={[
              ['/admin', 'Dashboard', '⌂'],
              ['/admin/projects', 'Master projects', '◇'],
              ['/admin/title-sets', 'Title sets', '▤'],
              ['/admin/assignments', 'Batch assignments', '↔'],
              ['/admin/bookings', 'Bookings', '✓'],
              ['/admin/students', 'Students & batches', '♙'],
              ['/admin/audit', 'Audit trail', '◷']
            ]} 
          />
        </nav>
        <div className="sidebar-bottom">
          LIGAND LSM
          <br />
          <small>Project discovery module</small>
        </div>
      </aside>
      
      <div className="admin-main">
        <header className="admin-top">
          <span>Administration / Project Studio</span>
          <Account />
        </header>
        
        <main className="workspace">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
