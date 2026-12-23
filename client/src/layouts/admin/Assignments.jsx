import React, { useState } from 'react';
import { Heading, Load, useLoad, Table, Notice, date } from '../../components/UI';
import { api } from '../../services/api';

export default function Assignments() {
  const s = useLoad('/admin/assignments');
  const b = useLoad('/admin/batches');
  const t = useLoad('/admin/title-sets');
  
  const [batchId, setBatch] = useState('');
  const [titleSetId, setTitle] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    
    if (!window.confirm('Assign this approved set? Existing booking snapshots will remain unchanged.')) {
      return;
    }
    
    setBusy(true);
    setError('');
    setSuccess('');
    
    try {
      await api('/admin/assignments', {
        method: 'PUT',
        body: { batchId, titleSetId }
      });
      setSuccess('Batch assignment saved.');
      s.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Heading 
        tag="BATCH MANAGEMENT" 
        title="Batch assignments" 
        description="One approved title set per existing batch."
      />
      
      <Notice error={error || b.error || t.error} success={success} />
      
      <form className="panel stack" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Existing batch
            <select 
              required 
              value={batchId} 
              onChange={e => setBatch(e.target.value)}
            >
              <option value="">Select batch</option>
              {b.data?.map(x => (
                <option value={x.batchId} key={x.batchId}>
                  {x.name} · {x.batchId}
                </option>
              ))}
            </select>
          </label>
          
          <label>
            Approved title set
            <select 
              required 
              value={titleSetId} 
              onChange={e => setTitle(e.target.value)}
            >
              <option value="">Select approved set</option>
              {t.data?.filter(x => x.status === 'approved').map(x => (
                <option value={x._id} key={x._id}>
                  Set {x.setCode} v{x.version} — {x.setName}
                </option>
              ))}
            </select>
          </label>
        </div>
        
        <button className="btn primary" disabled={busy}>
          Save assignment
        </button>
      </form>
      
      <Load state={s}>
        {d => (
          <Table 
            headers={['Batch', 'Title set', 'Version', 'Assigned by', 'Assigned at']}
            rows={d.map(a => [
              a.batchId,
              a.titleSetId ? `Set a.titleSetId.setCodev{a.titleSetId.setCode} va.titleSetId.setCodev{a.titleSetId.version}` : 'Missing',
              a.version,
              a.assignedBy,
              date(a.assignedAt)
            ])}
          />
        )}
      </Load>
    </>
  );
}
