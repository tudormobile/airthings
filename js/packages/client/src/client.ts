import type {
  AccountsPayload,
  ClientResponse,
  DeviceReadingsPayload,
  DevicesPayload,
  DeviceSensorReadings,
  AccountReading,
  AccountReadingPayload,
  ApiStatus
} from '@tudormobile/airthings-shared';
import type { AirthingsClientOptions } from './types.js';
import { getAccessToken, getApiStatus, listAccounts, listDevices, readSensors } from './airthings-api.js';
import pkg from '../package.json' with { type: 'json' };

const DEFAULT_SCOPE = 'read:device:current_values';
const DEFAULT_UNITS = 'imperial';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function asResult<T>(
  operation: () => Promise<T>,
  validate: (payload: unknown) => boolean,
  invalidMessage: string,
): Promise<ClientResponse<T>> {
  try {
    const payload = await operation();
    if (!validate(payload)) {
      return { success: false, error: invalidMessage };
    }
    return { success: true, payload };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export class AirthingsClient {
  private readonly fetchImpl: typeof globalThis.fetch;
  private readonly scope: string;
  private readonly unit: string;

  constructor(options: AirthingsClientOptions = {}) {
    this.fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);
    this.scope = options.scope ?? DEFAULT_SCOPE;
    this.unit = options.unit ?? DEFAULT_UNITS;
  }

  async getApiStatus(): Promise<ClientResponse<ApiStatus>> {
    const statusResponse = await getApiStatus(this.fetchImpl);
    let statusValue = 'unknown';

    if (isRecord(statusResponse) && Array.isArray(statusResponse.included)) {
      const items: unknown[] = statusResponse.included;
      for (const item of items) {
        if (!isRecord(item) || item.type !== 'status_page_resource') continue;

        const attributes = isRecord(item.attributes) ? item.attributes : undefined;
        const name = attributes && attributes.public_name;
        if (item.id !== '8578889' &&
          !(typeof name === 'string' && name.trim() === 'API Integrations')) continue;

        if (attributes && typeof attributes.status === 'string') {
          statusValue = attributes.status.trim();
        }
        break;
      }
    }

    return {
      success: true,
      payload: {
        ok: statusValue === 'operational',
        statusText: statusValue,
        timestamp: new Date().toISOString(),
        version: pkg.version,
        copyright: pkg.copyright,
        license: pkg.license,
        author: pkg.author,
        description: pkg.description,
      },
    };
  }

  async getAccessToken(clientId: string, clientSecret: string): Promise<ClientResponse<string>> {
    return asResult(
      () => getAccessToken(this.fetchImpl, clientId, clientSecret, this.scope),
      (token) => typeof token === 'string' && token.length > 0,
      'Invalid access token',
    );
  }

  async getAccounts(accessToken: string): Promise<ClientResponse<AccountsPayload>> {
    return asResult(
      () => listAccounts(this.fetchImpl, accessToken),
      (payload) => isRecord(payload) && Array.isArray(payload.accounts),
      'Invalid accounts response payload',
    );
  }

  async getDevices(accessToken: string, accountId: string): Promise<ClientResponse<DevicesPayload>> {
    return asResult(
      () => listDevices(this.fetchImpl, accessToken, accountId),
      (payload) => isRecord(payload) && Array.isArray(payload.devices),
      'Invalid devices response payload',
    );
  }

  async readDeviceValues(accessToken: string, accountId: string, sensors: string[]): Promise<ClientResponse<DeviceReadingsPayload>> {
    return asResult(
      () => readSensors(this.fetchImpl, accessToken, accountId, sensors, this.unit),
      (payload) => isRecord(payload) && Array.isArray(payload.results)
        && typeof payload.hasNext === 'boolean' && typeof payload.totalPages === 'number',
      'Invalid device readings response payload',
    );
  }

  async readAccountValues(accessToken: string): Promise<ClientResponse<AccountReadingPayload>> {
    // Read all accounts, and then read the devices for each account, and then read the
    // values for each device within each account to construct the account reading payload.
    const accountsResult = await this.getAccounts(accessToken);
    if (!accountsResult.success) return accountsResult;

    const accountReadings: AccountReading[] = [];
    for (const account of accountsResult.payload.accounts) {
      const devicesResult = await this.getDevices(accessToken, account.id);
      if (!devicesResult.success) return devicesResult;

      const deviceReadings: DeviceSensorReadings[] = [];
      for (const device of devicesResult.payload.devices) {
        const sensorsResult = await this.readDeviceValues(accessToken, account.id, [device.serialNumber]);
        if (!sensorsResult.success) return sensorsResult;

        const deviceReading = sensorsResult.payload.results.find(r => r.serialNumber === device.serialNumber);
        if (!deviceReading) continue;

        deviceReadings.push({
          serialNumber: device.serialNumber,
          home: device.home,
          name: device.name,
          type: device.type,
          productName: device.productName,
          sensorReadings: deviceReading.sensors,
          recordedAt: deviceReading.recordedAt,
          batteryPercentage: deviceReading.batteryPercentage,
        });
      }

      accountReadings.push({
        accountId: account.id,
        devices: deviceReadings,
      });
    }

    return { success: true, payload: { results: accountReadings } };
  }

  async listAccounts(clientId: string, clientSecret: string): Promise<ClientResponse<AccountsPayload>> {
    return this.withCredentials(clientId, clientSecret, (token) => this.getAccounts(token));
  }

  async getDevicesWithCredentials(clientId: string, clientSecret: string, accountId: string): Promise<ClientResponse<DevicesPayload>> {
    return this.withCredentials(clientId, clientSecret, (token) => this.getDevices(token, accountId));
  }

  async readDeviceValuesWithCredentials(clientId: string, clientSecret: string, accountId: string, sensors: string[]): Promise<ClientResponse<DeviceReadingsPayload>> {
    return this.withCredentials(clientId, clientSecret, (token) => this.readDeviceValues(token, accountId, sensors));
  }

  async readAccountValuesWithCredentials(clientId: string, clientSecret: string): Promise<ClientResponse<AccountReadingPayload>> {
    return this.withCredentials(clientId, clientSecret, (token) => this.readAccountValues(token));
  }

  private async withCredentials<T>(
    clientId: string,
    clientSecret: string,
    operation: (accessToken: string) => Promise<ClientResponse<T>>,
  ): Promise<ClientResponse<T>> {
    const token = await this.getAccessToken(clientId, clientSecret);
    return token.success ? operation(token.payload) : token;
  }
}
