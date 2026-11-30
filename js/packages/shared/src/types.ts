// Airthings API shared types
//
// Note that these types are governed by the Airthings API specifications. They are
// included in the shared types project because they are sometimes used as the payloads
// in the client api response messages (particularyly low-level methods).

export interface Account {
  id: string;
}

export interface AccountsPayload {
  accounts: Account[];
}

export interface Device {
  serialNumber: string;
  home: string;
  name: string;
  type: string;
  productName: string;
  sensors: string[];
}

export interface DevicesPayload {
  devices: Device[];
}

export interface SensorReading {
  sensorType: string;
  value: number | null | undefined;
  unit: string;
}

export interface DeviceReading {
  serialNumber: Device['serialNumber'];
  sensors: SensorReading[];
  recorded: string;
  recordedAt: string;
  batteryPercentage: number;
}

export interface DeviceReadingsPayload {
  results: DeviceReading[];
  hasNext: boolean;
  totalPages: number;
}

// Client Api types
// These types are used specifically by the client API and may not directly correspond to the 
// Airthings API payloads. For example, the device readings will include useful information
// about the devices themselves, not just the raw sensor readings. That allows for more 
// convenient and comprehensive handling of device data within the client API, such as
// combining device queries with their respective readings.

export type ClientResponse<T> =
  | { success: true; payload: T }
  | { success: false; error: string };

export interface DeviceSensorReadings {
  serialNumber: Device['serialNumber'];
  home: Device['home'];
  name: Device['name'];
  type: Device['type'];
  productName: Device['productName'];
  sensorReadings: DeviceReading['sensors'];
  recordedAt: string;
  batteryPercentage: number;
}

export interface AccountReading {
  accountId: Account['id'];
  devices: DeviceSensorReadings[];
}

export interface AccountReadingPayload {
  results: AccountReading[];
}

export interface ApiStatus {
  ok: boolean;
  statusText: string;
  timestamp: string;
  version: string;
  copyright: string;
  license: string;
  author: string;
  description: string;
}


