import React, { useState } from 'react';
import { Heading, Load, useLoad, Table, Notice } from '../../components/UI';
import { api } from '../../services/api';

export default function Students() {
  const students = useLoad('/admin/students');
  const batches = useLoad('/admin/batches');
  
  const [batch, setBatch] = useState({ batchId: '', name: '' });
  const [creating, setCreating] = useState(false);
  const [choices, setChoices] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function createBatch(event) {
    event.preventDefault();
    setCreating(true);
    setError('');
    setSuccess('');

    try {
      await api('/admin/batches', { method: 'POST', body: batch });
      setBatch({ batchId: '', name: '' });
      setSuccess('Batch created.');
      batches.reload();
    } catch (error) {
      setError(error.message);
    } finally {
      setCreating(false);
    }
  }

  async function assign(studentId) {
    setError('');
    setSuccess('');

    try {
      await api('/admin/students/' + encodeURIComponent(studentId), {
        method: 'PATCH',
        body: { batchId: choices[studentId] }
      });
      setSuccess('Student assigned.');
      students.reload();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      <Heading 
        tag="STUDENT MANAGEMENT" 
        title="Student onboarding" 
        description="Create local batches and assign registered students to their academic batch."
      />
      
      <Notice error={error || batches.error} success={success} />
      
      <form className="panel stack" onSubmit={createBatch}>
        <h3>Create a batch</h3>
        
        <div className="form-grid">
          <label>
            Batch ID
            <input 
              required 
              value={batch.batchId} 
              onChange={e => setBatch({ ...batch, batchId: e.target.value })} 
              placeholder="BATCH-2026"
            />
          </label>
          
          <label>
            Batch name
            <input 
              required 
              value={batch.name} 
              onChange={e => setBatch({ ...batch, name: e.target.value })} 
              placeholder="Computer Science"
            />
          </label>
        </div>
        
        <button className="btn primary" disabled={creating}>
          {creating ? 'Creating…' : 'Create batch'}
        </button>
      </form>
      
      <Load state={students}>
        {data => (
          <Table 
            headers={['Student', 'Email', 'Batch', 'Action']}
            rows={data.map(user => [
              <>
                {user.name}
                <small>{user.studentId}</small>
              </>,
              user.email,
              user.batchId || 'Unassigned',
              user.batchId ? (
                'Assigned'
              ) : (
                <div className="actions">
                  <select 
                    aria-label="Assign batch" 
                    value={choices[user.studentId] || ''} 
                    onChange={e => 
                      setChoices({ ...choices, [user.studentId]: e.target.value })
                    }
                  >
                    <option value="">Select batch</option>
                    {batches.data?.map(batch => (
                      <option key={batch.batchId}>{batch.batchId}</option>
                    ))}
                  </select>
                  
                  <button 
                    className="btn primary small" 
                    disabled={!choices[user.studentId]} 
                    onClick={() => assign(user.studentId)}
                  >
                    Assign
                  </button>
                </div>
              )
            ])}
          />
        )}
      </Load>
    </>
  );
}
