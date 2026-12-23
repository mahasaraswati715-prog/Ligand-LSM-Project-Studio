
import React from 'react';
import {
  Heading,
  Load,
  useLoad,
  Table,
  Status,
  date
} from '../../components/UI';

export default function History() {
  const s = useLoad('/student/bookings');

  return (
    <>
      <style>
        {`
          .history-container {
            width: 100%;
            margin-top: 25px;
          }

          .history-container .panel {
            background: #ffffff;
            padding: 22px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 3px 12px rgba(0,0,0,0.04);
            overflow-x: auto;
          }

          .history-container table {
            width: 100%;
            border-collapse: collapse;
            min-width: 750px;
          }

          .history-container th {
            background: #f1f5f9;
            color: #334155;
            padding: 14px;
            text-align: left;
            font-size: 13px;
            font-weight: 600;
          }

          .history-container td {
            padding: 14px;
            border-bottom: 1px solid #e2e8f0;
            color: #475569;
            font-size: 14px;
          }

          .history-container tr:hover td {
            background: #f8fafc;
          }

          .history-container b {
            display: block;
            color: #0f172a;
            font-size: 14px;
            margin-bottom: 5px;
          }

          .history-container small {
            display: block;
            color: #94a3b8;
            font-size: 12px;
          }

          .history-container .empty-history {
            text-align: center;
            padding: 35px;
            color: #64748b;
          }

          @media (max-width: 768px) {
            .history-container .panel {
              padding: 12px;
            }
          }
        `}
      </style>

      <Heading
        tag="RECORDS"
        title="Booking history"
        description="Your original presentation title is preserved even if a title set changes."
      />

      <div className="history-container">
        <Load state={s}>
          {(d) => {
            const bookings = Array.isArray(d) ? d : [];

            return bookings.length > 0 ? (
              <Table
                headers={[
                  'Project',
                  'Batch',
                  'Status',
                  'Booked',
                  'Released',
                  'Reason'
                ]}
                rows={bookings.map(b => [
                  <>
                    <b>{b.presentationTitleSnapshot}</b>
                    <small>{b.masterProjectId}</small>
                  </>,
                  b.batchId,
                  <Status value={b.status} />,
                  date(b.bookedAt),
                  date(b.releasedAt),
                  b.releaseReason || '—'
                ])}
              />
            ) : (
              <div className="panel empty-history">
                <h3>No booking history found</h3>
                <p>Your project bookings will appear here.</p>
              </div>
            );
          }}
        </Load>
      </div>
    </>
  );
}
