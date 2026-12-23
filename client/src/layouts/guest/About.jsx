import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <main className="landing landing-section">
      <div className="eyebrow">ABOUT LIGAND PROJECT STUDIO</div>
      
      <h1>
        Ideas, organized.
        <br />
        Opportunities, unlocked.
      </h1>
      
      <p className="lead">
        A batch-wise project discovery and booking module for Ligand LSM.
        Different batches may see different approved presentation titles,
        while the actual project scope stays consistent.
      </p>
      
      <div className="three">
        <article className="panel">
          <h3>For students</h3>
          <p>
            Explore your batch catalogue, understand projects, reserve one
            project, release it explicitly and access your own history.
          </p>
        </article>
        
        <article className="panel">
          <h3>For administrators</h3>
          <p>
            Maintain master projects, review title sets, assign approved
            sets to batches and monitor reservations.
          </p>
        </article>
        
        <article className="panel">
          <h3>By design</h3>
          <p>
            No group booking, synopsis downloads or guide approvals.
            Discuss project selection with your guide outside the platform.
          </p>
        </article>
      </div>
      
      <Link className="btn primary" to="/login">
        Sign in to your workspace →
      </Link>
    </main>
  );
}
