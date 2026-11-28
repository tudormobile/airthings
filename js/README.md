# AIRTHINGS 
## Javascript Libraries
Several packages for Javascript clients are located under the `js/` folder as follows:
- `js/packages/client` - Client library for back-end workers
- `js/packges/vue` - UI components (VUE)
- `js/packages/shared` - Shared code and types

> [!NOTE]
> The `@tudormobile/airthings-shared` package is a dependency on both the client and vue packages. You can simply install either the `@tudormobile/airthings-client` or `@tudormobile/airthings-vue` package as approprite.

## Building Packages
Run npm install from the `js/` root to ensure packages are locked and linked consistently across all workspaces.

```sh
cd js
npm install

// Build packges
npm run build
```
## Consuming Packages
### Back-end Services and Workers
```sh
npm install @tudormobile/airthings-client
```
### Front-end UI (VUE) applications
```sh
npm install @tudormobile/airthings-vue
```
### Additional Considerations
You can build your own service and UI layer using just the types and `AirthingsClient` found in the `@tudormobile/airthings-client` package. Just be sure to avoid using the methods that utilize `clientId` and `clientSecret` unless you build your own secure mechanism to provide these values. Generally, you should develop a secure method for obtaining an `accessToken` and use **only** those methods that take the `accessToken` as an argument.

All packages are stored in the GitHub registry, not npm. Point your .npmrc file to look in GitHub for these items.

`@tudormobile/airthings-shared` owns the shared types. The backend
client and Vue package re-export the useful types for consumers. The shared packages must be built before the *client* or *vue* packages. Running the build from the *js/* folder performs this for you.

## Shared types

### Client Response
All client methods return a `ClientResponse<T>` which contains a flag to indicate success|failure. If successful, a payload of type T is returned. Otherwise, an error message is returned in the error property.

### Client Response Payloads
- `AccountsPayload` - collection of accounts from `getAccounts()`
- `DevicesPayload` - collection of devices from `getDevices()`
- `DeviceReadingsPayload` - collection of device sensor readings from `readDeviceValues()`
- `AccountReadingPayload` - collection of account readings from `readAccountValues()`

Most of the payloads come directly from the *Airthings Consumer API* results with the exception of the account readings. This `AccountReading` type is a collection of `DeviceSensorReadings`, along with the account identifier. The `DeviceSensorReadings` contain not only the `DeviceReading` from all of the devices sensors, but also the device metadata such as *name*, *home*, *serialNumber*, *type*, and *productName*. Furthermore, the `DeviceReading` includes all data from all sensors on all devices as well as the *batteryPercentage* and *recordedAt* time when the device was queried. This provides a convienient single-method call to obtain available data from devices associated with an account including sensor data, device data, device metadata, and the sample time.

### API status

`getApiStatus()` checks the public Airthings status page without any credentials. If the status cannot be determined, it returns a successful response with `ok: false` and `statusText: 'unknown'`. This method will always succeed. THe returned data will include client library metadata such as *copyright*, *licence*, *author*, *version*, and *description*.

## Client Authentication
The `AirthingsClient` class is generally intended for backends. However, it can be used in front-end applications if you provide your own secure methods of obtaining an ***accessToken*** and pass that token to the appropriate methods. In particular, do not use `getAccessToken(clientId, clientSecret)` in frontend apps where the client id and secret are visible. In backend applications it is also important to secure these values.

## Sample Payloads

Example json payload for the `getAccounts()` method returned from the Airthings API.
```json
{ "accounts": [ {"id": "00000000-0000-0000-0000-000000000000"} ] }
```
Example json payload for `getDevices()` method returned from the Airthings API.

```json
{
  "devices": [
    {
      "serialNumber": "0000000000",
      "home": "Brittany Oaks",
      "name": "Basement",
      "type": "VIEW_PLUS",
      "productName": "View Plus",
      "sensors": [
        "radonShortTermAvg",
        "temp",
        "humidity",
        "pressure",
        "co2",
        "voc",
        "pm1",
        "pm25"
      ]
    },
    {
      "serialNumber": "0000000000",
      "home": "Brittany Oaks",
      "name": "Kitchen",
      "type": "VIEW_RADON",
      "productName": "View Radon",
      "sensors": [
        "radonShortTermAvg",
        "temp",
        "humidity"
      ]
    }
  ]
}
```
Example json payload from the `readSensors()` method from the Airthings API.
```json
{
  "results": [
    {
      "serialNumber": "0000000000",
      "sensors": [
        {
          "sensorType": "radonShortTermAvg",
          "value": 9.41,
          "unit": "pci"
        },
        {
          "sensorType": "humidity",
          "value": 42,
          "unit": "pct"
        },
        {
          "sensorType": "temp",
          "value": 65.3,
          "unit": "f"
        },
        {
          "sensorType": "co2",
          "value": 443,
          "unit": "ppm"
        },
        {
          "sensorType": "voc",
          "value": 220,
          "unit": "ppb"
        },
        {
          "sensorType": "pressure",
          "value": 98904,
          "unit": "pa"
        },
        {
          "sensorType": "pm25",
          "value": 0,
          "unit": "mgpc"
        },
        {
          "sensorType": "pm1",
          "value": 0,
          "unit": "mgpc"
        }
      ],
      "recorded": "2026-11-27T13:17:30",
      "recordedAt": "2026-11-27T13:17:30Z",
      "batteryPercentage": 8
    },
    {
      "serialNumber": "0000000000",
      "sensors": [
        {
          "sensorType": "radonShortTermAvg",
          "value": 6.59,
          "unit": "pci"
        },
        {
          "sensorType": "humidity",
          "value": 42,
          "unit": "pct"
        },
        {
          "sensorType": "temp",
          "value": 68.1,
          "unit": "f"
        }
      ]
      "recorded": "2026-11-27T13:13:45",
      "recordedAt": "2026-11-27T13:13:45Z",
      "batteryPercentage": 90
    }
  ],
  "hasNext": false,
  "totalPages": 1
}
```
Example results, including payload, from the `readAccountValues()` convenience method providing both device and sensor data from all available accounts.

```json
{
  "success": true,
  "payload": {
    "results": [
      {
        "accountId": "00000000-0000-0000-0000-000000000000",
        "devices": [
          {
            "serialNumber": "1234567890",
            "home": "Brittany Oaks",
            "name": "Basement",
            "type": "VIEW_PLUS",
            "productName": "View Plus",
            "sensorReadings": [
              {
                "sensorType": "radonShortTermAvg",
                "value": 10,
                "unit": "pci"
              },
              {
                "sensorType": "humidity",
                "value": 44,
                "unit": "pct"
              },
              {
                "sensorType": "temp",
                "value": 64,
                "unit": "f"
              },
              {
                "sensorType": "co2",
                "value": 485,
                "unit": "ppm"
              },
              {
                "sensorType": "voc",
                "value": 178,
                "unit": "ppb"
              },
              {
                "sensorType": "pressure",
                "value": 98338,
                "unit": "pa"
              },
              {
                "sensorType": "pm25",
                "value": 0,
                "unit": "mgpc"
              },
              {
                "sensorType": "pm1",
                "value": 0,
                "unit": "mgpc"
              }
            ],
            "recorded": '2026-11-27T13:13:45',
            "recordedAt": '2026-11-27T13:13:45Z',
            "batteryPercentage": 90
          },
          {
            "serialNumber": "9876543210",
            "home": "Brittany Oaks",
            "name": "Kitchen",
            "type": "VIEW_RADON",
            "productName": "View Radon",
            "sensorReadings": [
              {
                "sensorType": "radonShortTermAvg",
                "value": 6.24,
                "unit": "pci"
              },
              {
                "sensorType": "humidity",
                "value": 44,
                "unit": "pct"
              },
              {
                "sensorType": "temp",
                "value": 68,
                "unit": "f"
              }
            ],
            "recorded": '2026-11-27T13:13:42',
            "recordedAt": '2026-11-27T13:13:42Z',
            "batteryPercentage": 6
          }
        ]
      }
    ]
  }
}
```
## Utilities
The `util/` folder contains several utilities that can be run on the command line to query the Airthings Consumer API using the client code. These expect client secret and identifier to be store in environment variables on your local development machine (with the exception of get-api-status.js). They can be run with node.
```sh
node get-api-status.js
```
The following are provided.
- `get-auth-token` - gets an *apiToken* using **AIRTHINGS_CLIENT_ID** and **AIRTHINGS_CLIENT_SECRET** from the process environment.
- `list-accounts` - lists accounts
- `list-devices` - lists devices
- `read-sensors` - reads sensor data
- `read-account-valies` - reads data for all accounts, all devices, all sensors

These utilities essentially exercise the entire api available surface area.
