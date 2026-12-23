
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Heading,
  Load,
  useLoad,
  Status,
  Empty
} from '../../components/UI';

export default function Projects() {

  const s = useLoad('/student/projects');

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('');

  return (
    <>
      <style>
        {`
          .catalogue-page {
            width: 100%;
            margin-top: 20px;
          }

          .catalogue-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
            background: #eff6ff;
            color: #1e40af;
            padding: 15px 20px;
            border-radius: 9px;
            font-size: 14px;
            margin: 22px 0;
          }

          .catalogue-info span {
            color: #475569;
            font-weight: 500;
          }

          .filter-bar {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr;
            gap: 15px;
            margin: 22px 0;
          }

          .filter-bar input,
          .filter-bar select {
            width: 100%;
            padding: 12px 14px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            background: white;
            color: #334155;
            font-size: 14px;
            box-sizing: border-box;
          }

          .filter-bar input:focus,
          .filter-bar select:focus {
            outline: none;
            border-color: #2563eb;
            box-shadow: 0 0 0 2px rgba(37,99,235,0.1);
          }

          .catalogue-page .muted {
            color: #64748b;
            font-size: 14px;
            margin: 15px 0;
          }

          .project-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 20px;
            margin-top: 20px;
          }

          .project-card {
            display: flex;
            flex-direction: column;
            background: white;
            padding: 22px;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            box-shadow: 0 3px 12px rgba(0,0,0,0.04);
            transition: transform 0.2s, box-shadow 0.2s;
          }

          .project-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 22px rgba(0,0,0,0.08);
          }

          .project-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 18px;
          }

          .square {
            width: 42px;
            height: 42px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 10px;
            font-size: 26px;
            font-weight: bold;
          }

          .square.mint {
            background: #d1fae5;
            color: #047857;
          }

          .square.peach {
            background: #ffedd5;
            color: #c2410c;
          }

          .square.lilac {
            background: #ede9fe;
            color: #6d28d9;
          }

          .project-card > small {
            color: #64748b;
            font-size: 12px;
            margin-bottom: 10px;
          }

          .project-card h3 {
            color: #0f172a;
            font-size: 18px;
            line-height: 1.5;
            margin: 0 0 12px;
          }

          .project-card > p {
            color: #64748b;
            font-size: 14px;
            line-height: 1.7;
            margin: 0 0 18px;
            flex-grow: 1;
          }

          .chips {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 20px;
          }

          .chips span {
            background: #eff6ff;
            color: #1d4ed8;
            padding: 6px 10px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: 600;
          }

          .project-card .btn {
            display: block;
            text-align: center;
            padding: 11px;
            border: 1px solid #2563eb;
            border-radius: 7px;
            color: #2563eb;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
            transition: 0.3s;
          }

          .project-card .btn:hover {
            background: #2563eb;
            color: white;
          }

          @media (max-width: 1000px) {
            .project-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 650px) {
            .project-grid {
              grid-template-columns: 1fr;
            }

            .filter-bar {
              grid-template-columns: 1fr;
            }

            .catalogue-info {
              flex-direction: column;
              align-items: flex-start;
            }
          }
        `}
      </style>

      <div className="catalogue-page">

        <Heading
          tag="EXPLORE"
          title="Find your project."
          description="Discover approved titles and real-world academic challenges."
        >
          <button
            className="btn secondary"
            onClick={s.reload}
          >
            ↻ Refresh availability
          </button>
        </Heading>

        <Load state={s}>
          {(d) => {

            const projects = Array.isArray(d.projects)
              ? d.projects
              : [];

            const filtered = projects.filter(p => {

              const searchText = [
                p.presentationTitle,
                p.description,
                ...(p.technologyStack || [])
              ]
                .join(' ')
                .toLowerCase();

              return (
                (!cat || p.category === cat) &&
                (!status || p.availability === status) &&
                searchText.includes(q.toLowerCase())
              );
            });

            return (
              <>

                {/* Batch Information */}

                <div className="catalogue-info">

                  <div>
                    Batch {d.batchId} · Set {d.setCode} v{d.version}
                  </div>

                  <span>
                    {d.hasBooking
                      ? 'You already have an active booking.'
                      : 'You may reserve one project.'}
                  </span>

                </div>

                {/* Search and Filters */}

                <div className="filter-bar">

                  <input
                    aria-label="Search projects"
                    placeholder="Search titles, skills, ideas..."
                    value={q}
                    onChange={e => setQ(e.target.value)}
                  />

                  <select
                    aria-label="Category"
                    value={cat}
                    onChange={e => setCat(e.target.value)}
                  >
                    <option value="">All domains</option>

                    {[...new Set(
                      projects.map(p => p.category)
                    )].map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}

                  </select>

                  <select
                    aria-label="Availability"
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                  >
                    <option value="">All statuses</option>

                    {[
                      'Available',
                      'Booked',
                      'My Booking',
                      'Inactive'
                    ].map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}

                  </select>

                </div>

                {/* Project Count */}

                <p className="muted">
                  {filtered.length} projects
                </p>

                {/* Project Cards */}

                {filtered.length > 0 ? (

                  <div className="project-grid">

                    {filtered.map((p, i) => (

                      <article
                        className="panel project-card"
                        key={p.masterProjectId}
                      >

                        <div className="project-top">

                          <span
                            className={
                              'square ' +
                              ['mint', 'peach', 'lilac'][i % 3]
                            }
                          >
                            ◇
                          </span>

                          <Status value={p.availability} />

                        </div>

                        <small>
                          {p.category} · {p.masterProjectId}
                        </small>

                        <h3>
                          {p.presentationTitle}
                        </h3>

                        <p>
                          {p.description}
                        </p>

                        <div className="chips">

                          {(p.technologyStack || [])
                            .slice(0, 4)
                            .map(t => (
                              <span key={t}>{t}</span>
                            ))}

                        </div>

                        <Link
                          className="btn secondary"
                          to={
                            '/user/projects/' +
                            encodeURIComponent(p.masterProjectId)
                          }
                        >
                          View project →
                        </Link>

                      </article>

                    ))}

                  </div>

                ) : (

                  <Empty text="No projects match your filters." />

                )}

              </>
            );
          }}
        </Load>

      </div>
    </>
  );
}
