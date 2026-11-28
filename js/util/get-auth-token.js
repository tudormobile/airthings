// get-auth-token.js
// Retrieves the authentication token for the Airthings API.
import { getAccessToken } from '../packages/client/src/airthings-api.ts';


export default async function getAuthToken() {
    const clientId = process.env.AIRTHINGS_CLIENT_ID;
    const clientSecret = process.env.AIRTHINGS_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error('Missing Airthings client ID or client secret.');
    }

    const scope = 'read:device:current_values';
    const token = await getAccessToken(fetch, clientId, clientSecret, scope);
    return token;
}

const token = await getAuthToken();
console.log('Retrieved Airthings auth token:', token);
console.log('set AIRTHINGS_AUTH_TOKEN=', token);
