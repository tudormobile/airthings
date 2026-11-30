import { describe, expect, it, vi } from 'vitest';
import { AirthingsClient } from '../src/client.js';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe('AirthingsClient', () => {
  it.each([
    ['id', { type: 'status_page_resource', id: '8578889', attributes: { status: ' operational ' } }],
    ['name', { type: 'status_page_resource', id: 'other', attributes: { public_name: ' API Integrations ', status: ' operational ' } }],
  ])('reports the API status when matched by %s', async (_match, resource) => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({
      included: [null, { type: 'status_page_resource', attributes: { public_name: 42 } }, resource],
    }));

    const result = await new AirthingsClient({ fetch }).getApiStatus();

    expect(result).toMatchObject({ success: true, payload: { ok: true, statusText: 'operational' } });
    expect(fetch).toHaveBeenCalledWith(
      'https://status.airthings.com/en/index.json',
      expect.objectContaining({ method: 'GET', headers: { Accept: 'application/json' } }),
    );
    if (!result.success) throw new Error(result.error);
    expect(result.payload.version).toBeTruthy();
    expect(Number.isNaN(Date.parse(result.payload.timestamp))).toBe(false);
  });

  it.each([
    ['missing monitor', () => Promise.resolve(json({ included: [] }))],
    ['malformed data', () => Promise.resolve(json({ included: 'not an array' }))],
    ['malformed status', () => Promise.resolve(json({ included: [{ type: 'status_page_resource', id: '8578889', attributes: { status: 1 } }] }))],
    ['HTTP error', () => Promise.resolve(json({}, 503))],
    ['invalid JSON', () => Promise.resolve(new Response('not json'))],
    ['network error', () => Promise.reject(new Error('Network unavailable'))],
  ])('reports unknown for %s', async (_case, fetchResponse) => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(fetchResponse);

    const result = await new AirthingsClient({ fetch }).getApiStatus();

    expect(result).toMatchObject({ success: true, payload: { ok: false, statusText: 'unknown' } });
  });

  it('reports a non-operational monitor as not ok', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({
      included: [{ type: 'status_page_resource', id: '8578889', attributes: { status: 'degraded' } }],
    }));

    expect(await new AirthingsClient({ fetch }).getApiStatus())
      .toMatchObject({ success: true, payload: { ok: false, statusText: 'degraded' } });
  });

  it('uses a supplied token without requesting credentials', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({ accounts: [] }));
    const result = await new AirthingsClient({ fetch }).getAccounts('existing-token');

    expect(result).toEqual({ success: true, payload: { accounts: [] } });
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith(
      'https://consumer-api.airthings.com/v1/accounts',
      expect.objectContaining({ headers: { Authorization: 'Bearer existing-token', Accept: 'application/json' } }),
    );
  });

  it('returns a token for the caller to manage', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({ access_token: 'new-token' }));
    const result = await new AirthingsClient({ fetch, scope: 'custom-scope' }).getAccessToken('id', 'secret');

    expect(result).toEqual({ success: true, payload: 'new-token' });
    expect(fetch).toHaveBeenCalledWith(
      'https://accounts-api.airthings.com/v1/token',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          client_id: 'id',
          client_secret: 'secret',
          grant_type: 'client_credentials',
          scope: ['custom-scope'],
        }),
      }),
    );
  });

  it.each([
    ['accounts', (client: AirthingsClient) => client.listAccounts('id', 'secret'), '/accounts', { accounts: [] }],
    ['devices', (client: AirthingsClient) => client.getDevicesWithCredentials('id', 'secret', 'account'), '/accounts/account/devices', { devices: [] }],
    ['sensor values', (client: AirthingsClient) => client.readDeviceValuesWithCredentials('id', 'secret', 'account', ['one', 'two']), '/accounts/account/sensors?device=one&device=two&unit=imperial', { results: [], hasNext: false, totalPages: 0 }],
  ])('obtains a token and requests %s using credentials', async (_name, operation, path, payload) => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ access_token: 'new-token' }))
      .mockResolvedValueOnce(json(payload));

    const result = await operation(new AirthingsClient({ fetch }));

    expect(result).toEqual({ success: true, payload });
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenLastCalledWith(
      `https://consumer-api.airthings.com/v1${path}`,
      expect.objectContaining({ headers: { Authorization: 'Bearer new-token', Accept: 'application/json' } }),
    );
  });

  it('combines accounts, devices, and sensor readings', async () => {
    const first = {
      serialNumber: 'device-1', home: 'Home', name: 'Living room',
      type: 'VIEW_PLUS', productName: 'View Plus', sensors: ['temp', 'humidity'],
      recordedAt: '2026-01-01T00:00:00Z', batteryPercentage: 80,
    };
    const second = {
      serialNumber: 'device-2', home: 'Home', name: 'Office',
      type: 'VIEW_RADON', productName: 'View Radon', sensors: ['temp'],
      recordedAt: '2026-01-01T00:00:00Z', batteryPercentage: 80,
    };
    const temperature = { sensorType: 'temp', value: 21, unit: 'c' };
    const humidity = { sensorType: 'humidity', value: 40, unit: 'pct' };
    const reading = (serialNumber: string, sensors: typeof temperature[]) => ({
      serialNumber, sensors, recorded: '2026-01-01T00:00:00',
      recordedAt: '2026-01-01T00:00:00Z', batteryPercentage: 80,
    });
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ accounts: [{ id: 'account-1' }, { id: 'account-2' }] }))
      .mockResolvedValueOnce(json({ devices: [first, second] }))
      .mockResolvedValueOnce(json({ results: [reading('device-2', [temperature]), reading('device-1', [temperature, humidity])], hasNext: false, totalPages: 1 }))
      .mockResolvedValueOnce(json({ results: [reading('device-2', [temperature])], hasNext: false, totalPages: 1 }))
      .mockResolvedValueOnce(json({ devices: [] }));

    const result = await new AirthingsClient({ fetch, unit: 'metric' }).readAccountValues('existing-token');

    expect(result).toEqual({
      success: true,
      payload: {
        results: [
          {
            accountId: 'account-1',
            devices: [
              { serialNumber: first.serialNumber, home: first.home, name: first.name, type: first.type, productName: first.productName, sensorReadings: [temperature, humidity], recordedAt: first.recordedAt, batteryPercentage: first.batteryPercentage },
              { serialNumber: second.serialNumber, home: second.home, name: second.name, type: second.type, productName: second.productName, sensorReadings: [temperature], recordedAt: second.recordedAt, batteryPercentage: second.batteryPercentage },
            ],
          },
          { accountId: 'account-2', devices: [] },
        ],
      },
    });
    expect(fetch).toHaveBeenCalledTimes(5);
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      'https://consumer-api.airthings.com/v1/accounts/account-1/sensors?device=device-1&unit=metric',
      expect.objectContaining({ headers: { Authorization: 'Bearer existing-token', Accept: 'application/json' } }),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      4,
      'https://consumer-api.airthings.com/v1/accounts/account-1/sensors?device=device-2&unit=metric',
      expect.objectContaining({ headers: { Authorization: 'Bearer existing-token', Accept: 'application/json' } }),
    );
  });

  it('returns token failures without making a data request', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({}, 503));
    const result = await new AirthingsClient({ fetch }).listAccounts('id', 'secret');

    expect(result).toEqual({ success: false, error: 'Failed to get access token: 503' });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('returns malformed token and data request failures as errors', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({ access_token: '' }))
      .mockRejectedValueOnce(new Error('Network unavailable'));
    const client = new AirthingsClient({ fetch });

    expect(await client.getAccessToken('id', 'secret')).toEqual({
      success: false,
      error: 'Token response must contain a non-empty access_token string',
    });

    expect(await client.getDevices('token', 'account')).toEqual({
      success: false,
      error: 'Network unavailable',
    });
  });

  it.each([
    ['accounts', (client: AirthingsClient) => client.getAccounts('token'), null, 'Invalid accounts response payload'],
    ['devices', (client: AirthingsClient) => client.getDevices('token', 'account'), { devices: {} }, 'Invalid devices response payload'],
    ['readings', (client: AirthingsClient) => client.readDeviceValues('token', 'account', ['device']), { results: [], hasNext: 'false', totalPages: 1 }, 'Invalid device readings response payload'],
    ['readings pagination', (client: AirthingsClient) => client.readDeviceValues('token', 'account', ['device']), { results: [], hasNext: false }, 'Invalid device readings response payload'],
  ])('rejects invalid top-level %s payloads', async (_name, operation, payload, error) => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json(payload));
    const result = await operation(new AirthingsClient({ fetch }));

    expect(result).toEqual({ success: false, error });
  });

  it('trusts nested data once the top-level payload is valid', async () => {
    const payload = { accounts: [{ unexpected: true }] };
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json(payload));

    expect(await new AirthingsClient({ fetch }).getAccounts('token')).toEqual({ success: true, payload });
  });
});
