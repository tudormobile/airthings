// list-devices.js
// Retrieves the list of devices from the Airthings API.
import { listDevices } from '../packages/client/src/airthings-api.ts';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

export default async function getDevices(authToken, accountId) {
    const devices = await listDevices(fetch, authToken, accountId);
    return devices;
}

const authToken = process.env.AIRTHINGS_AUTH_TOKEN;
if (!authToken) {
    throw new Error('Missing Airthings auth token.');
}

const rl = readline.createInterface({ input, output });
const accountId = await rl.question('Enter the account ID: ');
rl.close();

const devices = await getDevices(authToken, accountId);
console.log('Retrieved Airthings devices:', JSON.stringify(devices, null, 2));