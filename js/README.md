Always run npm install from js/: Run npm install inside the js/ root folder—never inside individual packages. Running it at js/ generates a single js/package-lock.json and links the workspace packages locally.

Only in separate consumer repositories (for example, your future Cloudflare Worker repo or a separate web app repo) when those projects run npm install @tudormobile/airthings-client:
• In those downstream repos, a one-line .npmrc (@tudormobile:registry=https://npm.pkg.github.com) tells npm to look on GitHub Packages instead of public npmjs.org for @tudormobile/* packages.

At the js folder
```sh
npm install
```

At the js folder
```sh
npm run build
```

### Shared types

`@tudormobile/airthings-shared` owns the shared `ApiStatus` type. The backend
client and Vue package re-export it for existing consumers, while Vue does not
depend on the backend client. Build the shared package before building either
dependent package; the root build does this automatically. Publish the shared
package before publishing packages that depend on it.

### API status

`getApiStatus()` checks the public Airthings status page without credentials.
If the status cannot be determined, it returns a successful response with
`ok: false` and `statusText: 'unknown'`.

### Client authentication

The client is intended for backends. Keep client credentials out of browser
applications. All methods return `{ success: true, payload }` or
`{ success: false, error }`. Responses are checked for the expected top-level
fields; nested API data is trusted, not validated.

Use `getAccessToken(clientId, clientSecret)` to obtain a token and manage its
lifetime in your application, then pass it to `getAccounts(token)`,
`getDevices(token, accountId)`, or `readDeviceValues(token, accountId, sensors)`.
The token is returned as `payload` and is not included in data-operation results.
The API wrapper currently returns only the token string, not its expiration.

Alternatively, `listAccounts(clientId, clientSecret)`,
`getDevicesWithCredentials(clientId, clientSecret, accountId)`, and
`readDeviceValuesWithCredentials(clientId, clientSecret, accountId, sensors)`
request a new token on each call. The client does not cache or refresh tokens.
The Vue demo uses a simulated status and does not use the backend client.

```js
const token = await client.getAccessToken(clientId, clientSecret);
if (!token.success) throw new Error(token.error);

const accounts = await client.getAccounts(token.payload);
if (!accounts.success) throw new Error(accounts.error);
console.log(accounts.payload);
```

The former `serviceStatus` method has been removed: obtaining a token does
not establish the status of the rest of the API.

`node util/read-sensors.js` prompts for an account ID, comma-separated device
serial numbers, and units (`imperial` by default). Set `AIRTHINGS_AUTH_TOKEN`
before running it.

json responses

```json
{ "accounts": [ {"id": "00000000-0000-0000-0000-000000000000"} ] }
```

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
