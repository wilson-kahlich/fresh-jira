import { NextResponse } from 'next/server';

// GET FRESH TICKETS
export async function GET() {

  var uid = process.env.FRESH_API_KEY;

  var base_url = process.env.FRESH_BASE_URL || "";
  var uri = process.env.FRESH_TICKETS_URI || "";

  const encodedCredentials = Buffer.from(`VClBSMWkpibN8Zy0d9N:1234`).toString('base64');

  var url = base_url + uri;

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