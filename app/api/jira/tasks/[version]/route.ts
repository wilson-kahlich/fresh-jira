import { NextResponse } from 'next/server';

// GET jira tasks for release
export async function GET(req, res) {
  const version = req.query;
  const encodedCredentials = "";
  var url = "https://encore.atlassian.net/rest/api/latest/search/jql?";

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

  let response = await fetch(url + queryString,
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