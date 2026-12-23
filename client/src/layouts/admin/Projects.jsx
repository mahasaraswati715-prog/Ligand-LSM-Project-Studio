import React, { useState } from 'react';
import { Heading, Load, useLoad, Table, Status, Notice } from '../../components/UI';
import { api } from '../../services/api';

const textFields = [
  ['canonicalTitle', 'Canonical title'],
  ['category', 'Category'],
  ['description', 'Introduction'],
  ['problemStatement', 'Real-world problem'],
  ['proposedSolution', 'Proposed solution'],
  ['innovation', 'Innovation'],
  ['expectedOutcome', 'Expected outcome']
];

const lists = [
  ['features', 'Features'],
  ['technologyStack', 'Technology stack'],
  ['modules', 'Modules'],
  ['applications', 'Applications']
];

const blank = () => ({
  masterProjectId: '',
  status: 'active',
  ...Object.fromEntries(
    [...textFields, ...lists].map(([key]) => [key, ''])
  )
});

export default function Projects() {
  const projects = useLoad('/admin/projects');
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (key, value) => 
    setForm(prevForm => ({ ...prevForm, [key]: value }));

  function edit(project) {
    setEditing(true);
    setForm({
      ...project,
      ...Object.fromEntries(
        lists.map(([key]) => [key, project[key].join('\n')])
      )
    });
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const body = {
        ...form,
        ...Object.fromEntries(
          lists.map(([key]) => [
            key,
            form[key]
              .split('\n')
              .map(line => line.trim())
              .filter(Boolean)
          ])
        )
      };

      await api(
        '/admin/projects' + (editing ? '/' + form.masterProjectId : ''),
        { method: editing ? 'PUT' : 'POST', body }
      );

      setForm(null);
      setSuccess('Project saved.');
      projects.reload();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const filteredProjects = (data) => 
    data.filter(project => 
      [project.masterProjectId, project.canonicalTitle, project.category]
        .join(' ')
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );

  return (
    <>
      <Heading 
        tag="MASTER LIBRARY" 
        title="Master projects" 
        description="Create and maintain the canonical project scope."
      >
        <button 
          className="btn primary" 
          onClick={() => {
            setEditing(false);
            setForm(blank());
            setError('');
          }}
        >
          + New project
        </button>
      </Heading>
      
      <Notice error={error} success={success} />
      
      {form && (
        <form className="panel stack" onSubmit={save}>
          <h2>{editing ? 'Edit project' : 'Create master project'}</h2>
          
          <div className="form-grid">
            <label>
              Master project ID
              <input 
                required 
                pattern="LIG-P[0-9]{3,}" 
                placeholder="LIG-P001" 
                disabled={editing} 
                value={form.masterProjectId} 
                onChange={e => change('masterProjectId', e.target.value)}
              />
            </label>
            
            <label>
              Status
              <select 
                value={form.status} 
                onChange={e => change('status', e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            
            {textFields.map(([key, title], index) => (
              <label key={key}>
                {title}
                {index < 2 ? (
                  <input 
                    required 
                    value={form[key]} 
                    onChange={e => change(key, e.target.value)}
                  />
                ) : (
                  <textarea 
                    required={key !== 'innovation'} 
                    value={form[key]} 
                    onChange={e => change(key, e.target.value)}
                  />
                )}
              </label>
            ))}
            
            {lists.map(([key, title]) => (
              <label key={key}>
                {title} (one per line)
                <textarea 
                  value={form[key]} 
                  onChange={e => change(key, e.target.value)}
                />
              </label>
            ))}
          </div>
          
          <div className="actions">
            <button className="btn primary" disabled={busy}>
              Save project
            </button>
            <button 
              type="button" 
              className="btn secondary" 
              onClick={() => setForm(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      
      <input 
        placeholder="Search master projects…" 
        aria-label="Search master projects" 
        value={searchQuery} 
        onChange={e => setSearchQuery(e.target.value)}
      />
      
      <Load state={projects}>
        {data => (
          <Table 
            headers={['ID', 'Canonical title', 'Domain', 'Status', 'Action']}
            rows={filteredProjects(data).map(project => [
              project.masterProjectId,
              project.canonicalTitle,
              project.category,
              <Status value={project.status} />,
              <button 
                className="btn secondary small" 
                onClick={() => edit(project)}
              >
                Edit
              </button>
            ])}
          />
        )}
      </Load>
    </>
  );
}
