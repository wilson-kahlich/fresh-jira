import { NextResponse } from 'next/server';

// GET jira releases
export async function GET() {
  
  var uid = process.env.JIRA_API_USER;
  var key = process.env.JIRA_API_KEY;

  var base_url = process.env.JIRA_BASEURL || "";
  var uri = process.env.JIRA_RELEASES_URI || "";

  const encodedCredentials = Buffer.from(uid + ':' + key).toString('base64');
    let response = await fetch(base_url + uri,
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