
import React, { useState } from 'react';
import {
  Heading,
  Load,
  useLoad,
  Table,
  Status,
  date
} from '../../components/UI';

export default function Bookings() {
  const [filters, setFilters] = useState({
    batchId: '',
    studentId: '',
    masterProjectId: '',
    status: ''
  });

  const [applied, setApplied] = useState({
    batchId: '',
    studentId: '',
    masterProjectId: '',
    status: ''
  });

  const [selected, setSelected] = useState(null);

  // Build query parameters using only entered values
  const query = new URLSearchParams(
    Object.entries(applied).filter(
      ([key, value]) => value.trim() !== ''
    )
  ).toString();

  const bookings = useLoad(
    `/admin/bookings${query ? `?${query}` : ''}`
  );

  function handleSubmit(e) {
    e.preventDefault();

    setSelected(null);

    const newFilters = {
      batchId: filters.batchId.trim(),
      studentId: filters.studentId.trim(),
      masterProjectId: filters.masterProjectId.trim(),
      status: filters.status
    };

    if (JSON.stringify(newFilters) === JSON.stringify(applied)) {
      bookings.reload();
    } else {
      setApplied(newFilters);
    }
  }

  const filterFields = [
    ['batchId', 'Batch ID'],
    ['studentId', 'Student ID'],
    ['masterProjectId', 'Master project ID']
  ];

  return (
    <>
      <Heading
        tag="BOOKING MONITOR"
        title="Reservations"
        description="Filter and inspect active and released project records."
      />

      <form className="filter-bar" onSubmit={handleSubmit}>
        {filterFields.map(([key, label]) => (
          <input
            key={key}
            type="text"
            placeholder={label}
            aria-label={label}
            value={filters[key]}
            onChange={e =>
              setFilters({
                ...filters,
                [key]: e.target.value
              })
            }
          />
        ))}

        <select
          aria-label="Status"
          value={filters.status}
          onChange={e =>
            setFilters({
              ...filters,
              status: e.target.value
            })
          }
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="released">Released</option>
        </select>

        <button type="submit" className="btn primary">
          Apply filters
        </button>
      </form>

      {selected && (
        <section className="panel">
          <h2>{selected.presentationTitleSnapshot}</h2>

          <p>Booking ID: {selected._id}</p>
          <p>
            Title set: {selected.titleSetId} · Version{' '}
            {selected.titleSetVersion}
          </p>
          <p>
            Booked: {date(selected.bookedAt)} · Released:{' '}
            {date(selected.releasedAt)}
          </p>
          <p>
            Release reason: {selected.releaseReason || '—'} ·
            Actor: {selected.releasedBy || '—'}
          </p>

          <button
            type="button"
            className="btn secondary"
            onClick={() => setSelected(null)}
          >
            Close details
          </button>
        </section>
      )}

      <Load state={bookings}>
        {data => (
          <Table
            headers={[
              'Project snapshot',
              'Student',
              'Batch',
              'Status',
              'Booked',
              'Action'
            ]}
            rows={data.map(booking => [
              <>
                {booking.presentationTitleSnapshot}
                <small>{booking.masterProjectId}</small>
              </>,
              booking.studentId,
              booking.batchId,
              <Status value={booking.status} />,
              date(booking.bookedAt),
              <button
                type="button"
                className="btn secondary small"
                onClick={() => setSelected(booking)}
              >
                Details
              </button>
            ])}
          />
        )}
      </Load>
    </>
  );
}
