import React, { useState } from 'react';
import { Heading, Load, useLoad, Table, Status, Notice } from '../../components/UI';
import { api } from '../../services/api';

export default function TitleSets() {
  const titleSets = useLoad('/admin/title-sets');
  const projects = useLoad('/admin/projects');

  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  // Open create / edit form
  function open(set = null, copy = false) {
    setError('');
    setSuccess('');

    setForm({
      _id: copy ? null : set?._id || null,
      setCode: copy ? '' : set?.setCode || '',
      setName: copy ? '' : set?.setName || '',
      titles: Object.fromEntries(
        (set?.titles || []).map(title => [
          title.masterProjectId,
          title.presentationTitle
        ])
      )
    });
  }

  // Common API operation handler
  async function run(fn, message) {
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await fn();
      setSuccess(message);
      titleSets.reload();
    } catch (error) {
      console.error('Title Set API Error:', error);
      setError(error?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  // Save title set
  async function save(event) {
    event.preventDefault();

    if (!form.setCode.trim() || !form.setName.trim()) {
      setError('Please enter set code and set name.');
      return;
    }

    const titles = Object.entries(form.titles)
      .filter(([_, value]) => value.trim())
      .map(([masterProjectId, presentationTitle]) => ({
        masterProjectId,
        presentationTitle: presentationTitle.trim()
      }));

    await run(async () => {
      await api(
        '/admin/title-sets' + (form._id ? '/' + form._id : ''),
        {
          method: form._id ? 'PUT' : 'POST',
          body: {
            setCode: form.setCode.trim(),
            setName: form.setName.trim(),
            titles
          }
        }
      );

      setForm(null);
    }, 'Draft saved successfully.');
  }

  // Update title set status
  async function transition(id, action) {
    await run(async () => {
      await api(`/admin/title-sets/${id}/status`, {
        method: 'PATCH',
        body: { action }
      });
    }, 'Title set status updated successfully.');
  }

  // Approve confirmation
  function approve(id) {
    const confirmed = window.confirm(
      'Are you sure you want to approve and lock this title set?'
    );

    if (confirmed) {
      transition(id, 'approve');
    }
  }

  // Display error
  const displayError = error || titleSets.error || projects.error;

  return (
    <>
      <Heading
        tag="PRESENTATION TITLES"
        title="Serial title sets"
        description="Draft → Review → Approved. Approved sets are immutable; copy a new version for changes."
      >
        <button
          className="btn primary"
          onClick={() => open(null)}
          disabled={busy}
        >
          + Create title set
        </button>
      </Heading>

      <Notice error={displayError} success={success} />

      {/* CREATE / EDIT FORM */}
      {form && (
        <form className="panel stack" onSubmit={save}>
          <h2>{form._id ? 'Edit draft' : 'New title-set version'}</h2>

          <div className="form-grid">
            <label>
              Set code
              <input
                required
                disabled={!!form._id}
                value={form.setCode}
                onChange={event =>
                  setForm({ ...form, setCode: event.target.value })
                }
                placeholder="A"
              />
            </label>

            <label>
              Set name
              <input
                required
                value={form.setName}
                onChange={event =>
                  setForm({ ...form, setName: event.target.value })
                }
                placeholder="Enter set name"
              />
            </label>
          </div>

          <p>
            Map every active master project before approval. Titles must be
            distinct and accurately describe the original scope.
          </p>

          {projects.data?.map(project => (
            <label key={project.masterProjectId}>
              {project.masterProjectId} · {project.canonicalTitle} (
              {project.status})
              <input
                value={form.titles[project.masterProjectId] || ''}
                onChange={event =>
                  setForm({
                    ...form,
                    titles: {
                      ...form.titles,
                      [project.masterProjectId]: event.target.value
                    }
                  })
                }
                placeholder="Enter presentation title"
              />
            </label>
          ))}

          <div className="actions">
            <button className="btn primary" disabled={busy} type="submit">
              {busy ? 'Saving...' : 'Save draft'}
            </button>

            <button
              className="btn secondary"
              type="button"
              disabled={busy}
              onClick={() => setForm(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TITLE SET LIST */}
      <Load state={titleSets}>
        {data => (
          <div className="stack">
            {data.map(set => (
              <article className="panel" key={set._id}>
                <div className="heading compact">
                  <div>
                    <h3>
                      Set {set.setCode} · v{set.version} — {set.setName}
                    </h3>
                    <p>{set.titles.length} mapped titles</p>
                  </div>

                  <Status value={set.status} />
                </div>

                {/* REVIEW MAPPINGS */}
                <details>
                  <summary>Review title mappings</summary>
                  <Table
                    headers={['Master ID', 'Presentation title']}
                    rows={set.titles.map(title => [
                      title.masterProjectId,
                      title.presentationTitle
                    ])}
                  />
                </details>

                {/* ACTION BUTTONS */}
                <div className="actions">
                  {set.status === 'draft' && (
                    <>
                      <button
                        className="btn secondary small"
                        disabled={busy}
                        onClick={() => open(set)}
                      >
                        Edit draft
                      </button>

                      <button
                        className="btn primary small"
                        disabled={busy}
                        onClick={() => transition(set._id, 'review')}
                      >
                        Submit for review
                      </button>
                    </>
                  )}

                  {set.status === 'review' && (
                    <>
                      <button
                        className="btn secondary small"
                        disabled={busy}
                        onClick={() => transition(set._id, 'return')}
                      >
                        Return to draft
                      </button>

                      <button
                        className="btn primary small"
                        disabled={busy}
                        onClick={() => approve(set._id)}
                      >
                        Approve set
                      </button>
                    </>
                  )}

                  {set.status === 'approved' && (
                    <button
                      className="btn secondary small"
                      disabled={busy}
                      onClick={() => open(set, true)}
                    >
                      Create new version
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Load>
    </>
  );
}
