
import React, { useState } from 'react';
import {
  useParams,
  Link,
  useNavigate
} from 'react-router-dom';

import {
  Heading,
  Load,
  useLoad,
  Status,
  Notice
} from '../../components/UI';

import { api } from '../../services/api';

export default function ProjectDetail() {

  const { id } = useParams();

  const s = useLoad(
    '/student/projects/' + encodeURIComponent(id)
  );

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const nav = useNavigate();

  async function book(p, titleSetId) {

    if (!window.confirm('Reserve this project for your batch?')) {
      return;
    }

    setBusy(true);
    setError('');

    try {

      await api('/student/bookings', {
        method: 'POST',
        body: {
          masterProjectId: id,
          titleSetId,
          presentationTitle: p.presentationTitle
        }
      });

      nav('/user/my-project');

    } catch (e) {

      setError(e.message);
      s.reload();

    } finally {

      setBusy(false);

    }
  }

  return (
    <>
      <style>
        {`
          .project-detail-page {
            width: 100%;
            margin-top: 20px;
          }

          .back-link {
            display: inline-block;
            color: #2563eb;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            margin-bottom: 20px;
          }

          .back-link:hover {
            text-decoration: underline;
          }

          .detail-grid {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 320px;
            gap: 22px;
            margin-top: 25px;
            align-items: start;
          }

          .stack {
            display: flex;
            flex-direction: column;
            gap: 18px;
          }

          .detail-grid .panel {
            background: #ffffff;
            padding: 23px;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            box-shadow: 0 3px 12px rgba(0,0,0,0.04);
          }

          .detail-grid .panel h3 {
            color: #0f172a;
            font-size: 18px;
            margin: 0 0 14px;
          }

          .detail-grid .panel p {
            color: #64748b;
            font-size: 14px;
            line-height: 1.8;
            margin: 0;
          }

          .detail-grid .panel ul {
            padding-left: 20px;
            margin: 0;
          }

          .detail-grid .panel li {
            color: #475569;
            font-size: 14px;
            line-height: 1.8;
            margin-bottom: 7px;
          }

          .booking-panel {
            position: sticky;
            top: 20px;
          }

          .booking-panel > p {
            margin: 18px 0 !important;
          }

          .booking-panel .primary {
            width: 100%;
            padding: 12px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 7px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            margin-bottom: 28px;
          }

          .booking-panel .primary:hover {
            background: #1d4ed8;
          }

          .booking-panel .primary:disabled {
            background: #94a3b8;
            cursor: not-allowed;
          }

          .chips {
            display: flex;
            flex-wrap: wrap;
            gap: 9px;
            margin-top: 15px;
          }

          .chips span {
            background: #eff6ff;
            color: #1d4ed8;
            border: 1px solid #bfdbfe;
            padding: 7px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
          }

          @media (max-width: 900px) {
            .detail-grid {
              grid-template-columns: 1fr;
            }

            .booking-panel {
              position: static;
            }
          }

          @media (max-width: 600px) {
            .detail-grid .panel {
              padding: 17px;
            }
          }
        `}
      </style>

      <div className="project-detail-page">

        <Link
          className="back-link"
          to="/user/projects"
        >
          ← Back to catalogue
        </Link>

        <Notice error={error} />

        <Load state={s}>
          {({ project: p, hasBooking, titleSetId }) => {

            return (
              <>
                <Heading
                  tag={`${p.category} / ${p.masterProjectId}`}
                  title={p.presentationTitle}
                  description={p.description}
                >
                  <Status value={p.availability} />
                </Heading>

                <div className="detail-grid">

                  {/* Project Information */}

                  <div className="stack">

                    {[
                      ['Real-world problem', p.problemStatement],
                      ['Proposed solution', p.proposedSolution],
                      ['Innovation', p.innovation],
                      ['Expected outcome', p.expectedOutcome]
                    ].map(([title, value]) => (

                      <section className="panel" key={title}>
                        <h3>{title}</h3>
                        <p>{value || 'Not specified'}</p>
                      </section>

                    ))}

                    {[
                      ['Key features', p.features],
                      ['Modules', p.modules],
                      ['Applications', p.applications]
                    ].map(([title, value]) => (

                      <section className="panel" key={title}>
                        <h3>{title}</h3>

                        {Array.isArray(value) && value.length > 0 ? (
                          <ul>
                            {value.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>Not specified</p>
                        )}

                      </section>

                    ))}

                  </div>

                  {/* Booking Section */}

                  <aside className="panel booking-panel">

                    <h3>Project reservation</h3>

                    <Status value={p.availability} />

                    <p>
                      One active project per student per batch.
                      Release your current booking before reserving
                      another project.
                    </p>

                    <button
                      className="btn primary"
                      disabled={
                        busy ||
                        hasBooking ||
                        p.availability !== 'Available'
                      }
                      onClick={() => book(p, titleSetId)}
                    >
                      {busy ? 'Reserving...' : 'Book project →'}
                    </button>

                    <h3>Technology stack</h3>

                    <div className="chips">

                      {Array.isArray(p.technologyStack) &&
                        p.technologyStack.map((technology) => (
                          <span key={technology}>
                            {technology}
                          </span>
                        ))}

                    </div>

                  </aside>

                </div>
              </>
            );
          }}
        </Load>

      </div>
    </>
  );
}
