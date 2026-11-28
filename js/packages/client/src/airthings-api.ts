import type { AccountsPayload, DevicesPayload, DeviceReadingsPayload } from '@tudormobile/airthings-shared';
const BASE_URL = 'https://consumer-api.airthings.com/v1';
const TOKEN_URL = 'https://accounts-api.airthings.com/v1/token';
const STATUS_URL = 'https://status.airthings.com/en/index.json';

export async function getApiStatus(fetchImpl: typeof globalThis.fetch): Promise<unknown> {
    // This function is protected around try/catch and returns null
    // when any error or exception occurs, indicating unknown status.
    try {
        const response = await fetchImpl(STATUS_URL, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
        });

        if (!response.ok) { return null; }

        return await response.json();
    } catch (error) {
        return null;
    }
}

export async function getAccessToken(fetchImpl: typeof globalThis.fetch, clientId: string, clientSecret: string, scope: string): Promise<string> {
    const response = await fetchImpl(TOKEN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'client_credentials',
            scope: [scope],
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.status}`);
    }

    const data: unknown = await response.json();
    if (
        typeof data !== 'object' ||
        data === null ||
        !('access_token' in data) ||
        typeof data.access_token !== 'string' ||
        data.access_token.length === 0
    ) {
        throw new Error('Token response must contain a non-empty access_token string');
    }

    return data.access_token;
}

async function getJson<T>(fetchImpl: typeof globalThis.fetch, accessToken: string, path: string): Promise<T> {
    const response = await fetchImpl(`${BASE_URL}${path}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
        },
    });

    if (response.status === 401) {
        throw new Error('Unauthorized: Invalid or expired access token');
    }
    if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
    }

    // The API response is trusted to match the requested payload type.
    return (await response.json()) as T;
}

export async function listAccounts(fetchImpl: typeof globalThis.fetch, accessToken: string): Promise<AccountsPayload> {
    return getJson<AccountsPayload>(fetchImpl, accessToken, '/accounts');
}

export async function listDevices(fetchImpl: typeof globalThis.fetch, accessToken: string, accountId: string): Promise<DevicesPayload> {
    return getJson<DevicesPayload>(fetchImpl, accessToken, `/accounts/${accountId}/devices`);
}

export async function readSensors(fetchImpl: typeof globalThis.fetch, accessToken: string, accountId: string, sensors: string[], unit: string): Promise<DeviceReadingsPayload> {
    return getJson<DeviceReadingsPayload>(fetchImpl, accessToken, `/accounts/${accountId}/sensors?device=${sensors.join('&device=')}&unit=${unit}`);
}