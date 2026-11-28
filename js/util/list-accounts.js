// list-accounts.js
// Retrieves the list of accounts from the Airthings API.
import { listAccounts } from '../packages/client/src/airthings-api.ts';

export default async function getAccounts(authToken) {
    const accounts = await listAccounts(fetch, authToken);
    return accounts;
}

const authToken = process.env.AIRTHINGS_AUTH_TOKEN;
if (!authToken) {
    throw new Error('Missing Airthings auth token.');
}

const accounts = await getAccounts(authToken);
console.log('Retrieved Airthings accounts:', JSON.stringify(accounts, null, 2));
