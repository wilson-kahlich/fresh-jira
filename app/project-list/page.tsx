"use client";

import React, { useState } from "react";

export default function ProjectList() {

  const [releases, setReleases] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [selRelease, setSelRelease] = useState(0);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/jira/releases');
      const data = await res.json();
      //console.log(data.values);
      setReleases(data.values);
    } catch {
      console.log("failed to get releases");
    }
  }

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/jira/tasks/'+ selRelease);
      const data = await res.json();
      console.log(data);
      setTasks(data.issues);
    } catch {
      console.log("failed to get tasks");
    }
  }

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/fresh');
      const data = await res.json();
      console.log(data.tickets);
      setTickets(data.tickets);
    } catch {
      console.log("failed to get tickets");
    }
  }

  const handleReleaseSel = (event) => {
    setSelRelease(event.target.key);
  }

  return (
    <>
      <div>
        <button onClick={fetchProjects}>Fetch Releases</button>
        <br/>
        <select value={selRelease} onChange={handleReleaseSel} title="releaseDropdown">
          {releases.map(x => (
            <option key={x.id}>{x.name}</option>
          ))}
        </select>
      </div>

      <div>
        <button onClick={fetchTasks}>Fetch Tasks</button>
        <br/>
        <ul title="releaseList">
          {tasks.map(x => (
            <li key={x.id}><a href={x.self}>{x.key}</a> - {x.fields.status.name} - {x.fields.summary}
            
            </li>
          ))}
        </ul>
      </div>

      <div>
        <button onClick={fetchTickets}>Fetch Tickets</button>
        <br/>
        {/* <ul title="ticketList">
          {tickets.map(x => (
            <li key={x.id}><a href={x.self}>{x.key}</a> - {x.fields.summary}
            
            </li>
          ))}
        </ul> */}
      </div>
    </>
  );
}
