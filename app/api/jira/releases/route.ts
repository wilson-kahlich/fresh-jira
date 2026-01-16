import { NextResponse } from 'next/server';

// GET jira releases
export async function GET() {

  const encodedCredentials = "";
    let response = await fetch("https://encore.atlassian.net/rest/api/latest/project/NAV/version",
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