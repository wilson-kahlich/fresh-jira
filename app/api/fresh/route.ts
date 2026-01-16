import { NextResponse } from 'next/server';

// GET jira releases
export async function GET() {

  const encodedCredentials = ""

  var url = "https://encoreglobalservicedesk-development.freshservice.com/api/v2/tickets/filter?";

  var params = {
    query: "\"jira_issue:\'NAV-4124\'\"",
  };

  const queryString = new URLSearchParams({
    query: params.query
  }).toString();

  console.log(url + queryString);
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