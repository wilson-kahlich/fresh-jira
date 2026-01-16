import { NextResponse } from 'next/server';

// GET jira tasks for release
export async function GET(req, res) {
  const version = req.query;

  var uid = process.env.JIRA_API_USER;
  var key = process.env.JIRA_API_KEY;

  var base_url = process.env.JIRA_BASEURL || "";
  var uri = process.env.JIRA_TASKS_URI || "";

  const encodedCredentials = Buffer.from(uid + ':' + key).toString('base64');

  var params = {
    jql: "project = NAV AND fixversion = 2026-01-08",
    fields: "key,summary,parent,status",
    maxResults: "100"
  };
  
  const queryString = new URLSearchParams({
    jql: params.jql,
    fields: params.fields,
    maxResults: params.maxResults
  }).toString();

  let response = await fetch(base_url + uri + queryString,
        {
            mode: 'no-cors',
            method: 'GET',
            headers: {
                'Authorization': `Basic ${encodedCredentials}`,
                'Content-Type': 'application/json'
            }
        }
    );
    //console.log(response);
    const data = await response.json()
    return NextResponse.json(data);
}