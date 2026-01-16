
'use client';

import React, { useEffect, useMemo, useState } from 'react';

type ReleaseVersion = {
  id: string;
  name: string;
  released?: boolean;
  releaseDate?: string;
};

type JiraIssue = {
  id: string;
  key: string;
  summary: string;
  status: string;
  assignee?: string | null;
  fixVersions?: string[];
  url?: string; // optional link to JIRA issue
};

type FreshTicket = {
  id: number | string;
  subject: string;
  status: string;
  priority?: string;
  requester?: string;
  url?: string; // optional link to Freshservice ticket
  jiraKey?: string;
};

const JIRA_PROJECT_HINT = 'ABC'; // change to your default project key

export default function FullView() {
  // --- UI / filters ---
  const [projectKey, setProjectKey] = useState<string>(JIRA_PROJECT_HINT);
  const [versionId, setVersionId] = useState<string>('');
  const [searchIssueText, setSearchIssueText] = useState<string>('');

  // --- Data ---
  const [versions, setVersions] = useState([]);
  const [issues, setIssues] = useState([]);
  const [tickets, setTickets] = useState([]);

  // --- State flags ---
  const [loadingVersions, setLoadingVersions] = useState<boolean>(false);
  const [loadingIssues, setLoadingIssues] = useState<boolean>(false);
  const [loadingTickets, setLoadingTickets] = useState<boolean>(false);

  const [error, setError] = useState<string>('');

  // --- Derived / filtered data ---
  const filteredIssues = useMemo(() => {
    const q = searchIssueText.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(
      (i) =>
        i.key.toLowerCase().includes(q) ||
        i.summary.toLowerCase().includes(q) ||
        (i.assignee || '').toLowerCase().includes(q) ||
        (i.status || '').toLowerCase().includes(q)
    );
  }, [issues, searchIssueText]);

  // --- Helpers ---
  function statusToBadgeClass(status: string) {
    const s = (status || '').toLowerCase();
    if (['done', 'closed', 'resolved', 'released'].some(x => s.includes(x))) return 'badge badge-success';
    if (['in progress', 'implementing', 'testing'].some(x => s.includes(x))) return 'badge badge-warning';
    return 'badge badge-danger';
  }

  // --- API calls (front-end to internal Next.js API routes) ---
  async function fetchVersions(pk: string) {
    setLoadingVersions(true);
    setError('');
    try {
    //   const res = await fetch(`/api/jira/versions?projectKey=${encodeURIComponent(pk)}`, { cache: 'no-store' });
      const res = await fetch('/api/jira/releases', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to load versions (${res.status})`);
      const data: ReleaseVersion[] = await res.json();
      setVersions(data.values || []);
      // reset selection if current version doesn't exist anymore
      if (data.length && !data.find(v => v.id === versionId)) {
        setVersionId(data[0].id);
      }
      if (!data.length) {
        setVersionId('');
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load versions');
      setVersions([]);
      setVersionId('');
    } finally {
      setLoadingVersions(false);
    }
  }

  async function fetchIssues(pk: string, vId: string) {
    if (!pk || !vId) return;
    setLoadingIssues(true);
    setError('');
    try {
    //   const res = await fetch(`/api/jira/issues?projectKey=${encodeURIComponent(pk)}&versionId=${encodeURIComponent(vId)}`, { cache: 'no-store' });
      const res = await fetch('/api/jira/tasks/' + vId, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to load issues (${res.status})`);
      const data: JiraIssue[] = await res.json();
      setIssues(data.issues || []);
      setTickets([]); // reset tickets when issues change
    } catch (e: any) {
      setError(e?.message || 'Failed to load issues');
      setIssues([]);
      setTickets([]);
    } finally {
      setLoadingIssues(false);
    }
  }

  async function fetchTicketsForIssues(issueKeys: string[]) {
    if (!issueKeys.length) return;
    setLoadingTickets(true);
    setError('');
    try {
      const res = await fetch('/api/fresh', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Failed to load tickets (${res.status})`);
      const data: FreshTicket[] = await res.json();
      setTickets(data.tickets || []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load Freshservice tickets');
      setTickets([]);
    } finally {
      setLoadingTickets(false);
    }
  }

  // --- Effects ---
  useEffect(() => {
    fetchVersions(projectKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectKey]);

  useEffect(() => {
    if (projectKey && versionId) {
      fetchIssues(projectKey, versionId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [versionId]);

  // --- UI ---
  return (
    <div className="container">
      <div className="section">
        <h1 className="section-title">JIRA ↔ Freshservice Sync Dashboard</h1>
      </div>

      {/* Controls */}
      <div className="section">
        <div className="card">
          <div className="form-row">
            <div style={{ flex: 1 }}>
              <label htmlFor="projectKey">JIRA Project Key</label>
              <input
                id="projectKey"
                value={projectKey}
                onChange={(e) => setProjectKey(e.target.value.toUpperCase())}
                placeholder="e.g., ABC"
              />
            </div>

            <div style={{ flex: 2 }}>
              <label htmlFor="version">Release Version</label>
              <select
                id="version"
                value={versionId}
                onChange={(e) => setVersionId(e.target.value)}
                disabled={loadingVersions || !versions.length}
              >
                {!versions.length && <option value="">No versions</option>}
                {versions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}{' '}
                    {v.releaseDate ? `(${v.releaseDate})` : ''} {v.released ? '✓' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
              <button className="button" onClick={() => fetchVersions(projectKey)} disabled={loadingVersions}>
                {loadingVersions ? 'Loading…' : 'Refresh Versions'}
              </button>
              <button
                className="button"
                onClick={() => fetchIssues(projectKey, versionId)}
                disabled={!versionId || loadingIssues}
              >
                {loadingIssues ? 'Loading…' : 'Load Issues'}
              </button>
            </div>
          </div>

          {/* Quick stats */}
          <div className="form-row">
            <div className="badge badge-warning">Versions: {versions.length}</div>
            <div className="badge badge-success">Issues: {issues.length}</div>
            <div className="badge badge-danger">Tickets: {tickets.length}</div>
          </div>

          {/* Errors */}
          {!!error && (
            <div style={{ marginTop: 12, color: '#991b1b' }}>
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="section grid-2">
        {/* Issues Panel */}
        <div className="card">
          <div className="form-row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <h2 className="section-title" style={{ marginBottom: 8 }}>JIRA Issues</h2>
              <input
                placeholder="Filter by key, summary, assignee, or status…"
                value={searchIssueText}
                onChange={(e) => setSearchIssueText(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="button"
                onClick={() => fetchIssues(projectKey, versionId)}
                disabled={!versionId || loadingIssues}
              >
                {loadingIssues ? 'Refreshing…' : 'Refresh Issues'}
              </button>
              <button
                className="button button-success"
                onClick={() => fetchTicketsForIssues(issues.map(i => i.key))}
                disabled={!issues.length || loadingTickets}
                title={!issues.length ? 'Load issues first' : 'Fetch Freshservice tickets for listed issues'}
              >
                {loadingTickets ? 'Fetching Tickets…' : 'Fetch Tickets'}
              </button>
            </div>
          </div>

          {loadingIssues && <div className="loader" />}

          <div className="table-wrapper" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th >Key</th>
                  <th>Summary</th>
                  {/* <th style={{ width: 140 }}>Assignee</th> */}
                  <th >Status</th>
                  {/* <th style={{ width: 180 }}>Fix Versions</th> */}
                </tr>
              </thead>
              <tbody>
                {filteredIssues.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ color: '#6b7280' }}>
                      {issues.length ? 'No issues match your filter.' : 'No issues loaded.'}
                    </td>
                  </tr>
                )}
                {filteredIssues.map((i) => (
                  <tr key={i.id}>
                    <td>
                      {i.url ? (
                        <a href={i.url} target="_blank" rel="noreferrer">{i.key}</a>
                      ) : (
                        i.key
                      )}
                    </td>
                    <td>{i.fields.summary}</td>
                    {/* <td>{i.assignee ?? '-'}</td> */}
                    <td>
                      <span className={statusToBadgeClass(i.fields.status.name)}>{i.fields.status.name || '—'}</span>
                    </td>
                    {/* <td>{(i.fixVersions || []).join(', ') || '—'}</td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tickets Panel */}
        <div className="card">
          <div className="form-row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <h2 className="section-title" style={{ marginBottom: 0 }}>Freshservice Tickets</h2>
            <button
              className="button"
              onClick={() => fetchTicketsForIssues(issues.map(i => i.key))}
              disabled={!issues.length || loadingTickets}
            >
              {loadingTickets ? 'Refreshing…' : 'Refresh Tickets'}
            </button>
          </div>

          {loadingTickets && <div className="loader" />}

          <div className="table-wrapper" style={{ marginTop: 12 }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: 110 }}>Ticket</th>
                  <th>Description</th>
                  {/* <th style={{ width: 140 }}>Requester</th> */}
                  <th style={{ width: 140 }}>Status</th>
                  {/* <th style={{ width: 120 }}>Priority</th> */}
                  <th style={{ width: 110 }}>JIRA Key</th>
                </tr>
              </thead>
              <tbody>
                {(!tickets || !tickets.length) && (
                  <tr>
                    <td colSpan={6} style={{ color: '#6b7280' }}>
                      {issues.length ? 'No tickets found for these issues.' : 'Load issues to fetch related tickets.'}
                    </td>
                  </tr>
                )}
                {tickets.map((t) => (
                  <tr key={t.id}>
                    <td>
                        <>#{t.id}</>
                    </td>
                    <td>{t.description_text}</td>
                    {/* <td>{t.requester || '—'}</td> */}
                    <td>
                      <span>{t.status || '—'}</span>
                    </td>
                    {/* <td>{t.priority || '—'}</td> */}
                    <td>{t.custom_fields.jira_issue || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="section">
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>Tips:</strong> Change the project key, pick a release version, then load issues and fetch tickets.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="button" onClick={() => { setSearchIssueText(''); }}>Clear Filters</button>
            <button
              className="button button-danger"
              onClick={() => {
                setIssues([]);
                setTickets([]);
                setError('');
              }}
            >
              Reset Tables
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
