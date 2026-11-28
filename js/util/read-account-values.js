// read-account-values.js
// Retrieves all of the current sensor values from all devices in an account from the Airthings API.
import { AirthingsClient } from '@tudormobile/airthings-client';

export default async function getAccountValues(clientId, clientSecret) {
    const client = new AirthingsClient({ clientId, clientSecret });
    const accountValues = await client.readAccountValuesWithCredentials(clientId, clientSecret);
    return accountValues;
}
const clientId = process.env.AIRTHINGS_CLIENT_ID;
const clientSecret = process.env.AIRTHINGS_CLIENT_SECRET;

if (!clientId || !clientSecret) {
    throw new Error('Missing Airthings client ID or client secret.');
}

const accountValues = await getAccountValues(clientId, clientSecret);
console.log(JSON.stringify(accountValues, null, 2));