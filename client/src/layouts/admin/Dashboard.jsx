import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heading, Load, useLoad } from '../../components/UI';

export default function Dashboard() {
  const [batch, setBatch] = useState('');
  const batches = useLoad('/admin/batches');
  const dashboard = useLoad('/admin/dashboard?batchId=' + encodeURIComponent(batch));

  const metrics = [
    ['Total projects', dashboard.data?.totalProjects],
    ['Active master projects', dashboard.data?.activeProjects],
    ['Available in batch', dashboard.data?.availableProjects ?? 'Select batch'],
    ['Active bookings', dashboard.data?.activeBookings],
    ['Released bookings', dashboard.data?.releasedBookings],
    ['Assigned batches', dashboard.data?.assignments]
  ];

  return (
    <>
      <Heading 
        tag="ADMINISTRATION" 
        title="Overview" 
        description="Monitor the academic project discovery and booking workflow."
      />
      
      <div className="filter-bar">
        <label>
          Batch for availability and booking counts
          <select 
            value={batch} 
            onChange={e => setBatch(e.target.value)}
          >
            <option value="">All batches</option>
            {batches.data?.map(x => (
              <option key={x.batchId} value={x.batchId}>
                {x.name} ({x.batchId})
              </option>
            ))}
          </select>
        </label>
      </div>
      
      <Load state={dashboard}>
        {data => (
          <div className="metric-grid">
            {metrics.map(([title, value]) => (
              <div className="panel metric" key={title}>
                <small>{title}</small>
                <strong className={typeof value === 'string' ? 'small-metric' : ''}>
                  {value}
                </strong>
              </div>
            ))}
          </div>
        )}
      </Load>
      
      <div className="student-banner">
        <div>
          <div className="eyebrow">GET ORGANIZED</div>
          <h2>Set up the next batch.</h2>
          <p>
            Manage the master library, approve presentation titles and assign 
            them to existing batches.
          </p>
          <Link className="btn light" to="/admin/title-sets">
            Manage title sets →
          </Link>
        </div>
        <span>✳</span>
      </div>
    </>
  );
}
