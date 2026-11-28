// read-sensors.js
// Retrieves the current sensor values from the Airthings API.
import { readSensors } from '../packages/client/src/airthings-api.ts';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
export default async function getSensorValues(authToken, accountId, sensors, unit = 'imperial') {
    const sensorValues = await readSensors(fetch, authToken, accountId, sensors, unit);
    return sensorValues;
}

const authToken = process.env.AIRTHINGS_AUTH_TOKEN;
if (!authToken) {
    throw new Error('Missing Airthings auth token.');
}

const rl = readline.createInterface({ input, output });
let accountId;
let sensors;
let unit;
try {
    accountId = (await rl.question('Enter the account ID: ')).trim();
    sensors = (await rl.question('Enter device serial numbers (comma-separated): '))
        .split(',')
        .map((serial) => serial.trim())
        .filter(Boolean);
    unit = (await rl.question('Enter units (imperial or metric, default imperial): ')).trim().toLowerCase() || 'imperial';
} finally {
    rl.close();
}

if (!accountId) {
    throw new Error('Missing Airthings account ID.');
}
if (sensors.length === 0) {
    throw new Error('At least one device serial number is required.');
}
if (unit !== 'imperial' && unit !== 'metric') {
    throw new Error('Units must be imperial or metric.');
}

const sensorValues = await getSensorValues(authToken, accountId, sensors, unit);
console.log(JSON.stringify(sensorValues, null, 2));