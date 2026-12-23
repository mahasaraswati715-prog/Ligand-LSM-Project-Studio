
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Heading,
  Load,
  useLoad,
  Status,
  Notice,
  Empty,
  date
} from '../../components/UI';

import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function MyProject() {

  const s = useLoad('/student/bookings');
  const { user } = useAuth();

  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function release(b) {

    if (!window.confirm('Release this booking? Another student may reserve it.')) {
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {

      await api('/student/bookings/' + b._id + '/release', {
        method: 'PATCH',
        body: { reason }
      });

      setSuccess(
        'Project released. You can now book another project.'
      );

      setReason('');
      s.reload();

    } catch (e) {

      setError(e.message);

    } finally {

      setBusy(false);

    }
  }

  return (
    <>
      <style>
        {`
          .reservation-page {
            width: 100%;
            margin-top: 25px;
          }

          .reservation {
            background: #ffffff;
            padding: 30px;
            border-radius: 14px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
          }

          .reservation h2 {
            font-size: 25px;
            color: #0f172a;
            margin: 20px 0 12px;
          }

          .reservation p {
            color: #64748b;
            font-size: 14px;
            margin-bottom: 25px;
          }

          .reservation label {
            display: block;
            color: #334155;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 18px;
          }

          .reservation textarea {
            display: block;
            width: 100%;
            min-height: 110px;
            padding: 12px;
            margin-top: 10px;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            font-size: 14px;
            font-family: inherit;
            resize: vertical;
            box-sizing: border-box;
          }

          .reservation textarea:focus {
            outline: none;
            border-color: #2563eb;
            box-shadow: 0 0 0 2px rgba(37,99,235,0.1);
          }

          .reservation .danger {
            background: #dc2626;
            color: white;
            border: none;
            padding: 12px 22px;
            border-radius: 7px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.3s;
          }

          .reservation .danger:hover {
            background: #b91c1c;
          }

          .reservation .danger:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .no-project {
            background: white;
            padding: 35px;
            border-radius: 14px;
            border: 1px solid #e2e8f0;
            text-align: center;
          }

          .no-project .primary {
            display: inline-block;
            margin-top: 15px;
            background: #2563eb;
            color: white;
            padding: 12px 22px;
            border-radius: 7px;
            text-decoration: none;
            font-weight: 600;
          }

          .no-project .primary:hover {
            background: #1d4ed8;
          }

          @media (max-width: 600px) {
            .reservation {
              padding: 20px;
            }

            .reservation h2 {
              font-size: 21px;
            }

            .reservation .danger {
              width: 100%;
            }
          }
        `}
      </style>

      <Heading
        tag="YOUR RESERVATION"
        title="My project"
        description="Manage your active project. Release is always explicit."
      />

      <Notice error={error} success={success} />

      <div className="reservation-page">

        <Load state={s}>
          {(data) => {

            const bookings = Array.isArray(data) ? data : [];

            const b = bookings.find(
              x =>
                x.status === 'active' &&
                x.batchId === user?.batchId
            );

            return b ? (

              <section className="panel reservation">

                <Status value="My Booking" />

                <h2>{b.presentationTitleSnapshot}</h2>

                <p>
                  {b.masterProjectId}
                  {' · '}
                  {b.batchId}
                  {' · '}
                  Booked {date(b.bookedAt)}
                </p>

                <label>
                  Release reason (optional)

                  <textarea
                    maxLength={500}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="Enter your reason for releasing this project..."
                  />

                </label>

                <button
                  className="btn danger"
                  disabled={busy}
                  onClick={() => release(b)}
                >
                  {busy ? 'Releasing...' : 'Release project'}
                </button>

              </section>

            ) : (

              <section className="panel no-project">

                <Empty text="You do not have an active project in this batch." />

                <Link
                  className="btn primary"
                  to="/user/projects"
                >
                  Explore projects →
                </Link>

              </section>

            );
          }}
        </Load>

      </div>
    </>
  );
}
