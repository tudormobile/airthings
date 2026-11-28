// get-api-status.js
// Utility to fetch the current API status from Airthings status endpoint.
import { AirthingsClient } from '@tudormobile/airthings-client';

export async function getApiStatus() {
    const client = new AirthingsClient();
    return client.getApiStatus();
}

const apiStatus = await getApiStatus();
console.log(JSON.stringify(apiStatus, null, 2));