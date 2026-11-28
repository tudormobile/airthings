# AIRTHINGS
[![Build and Deploy](https://github.com/tudormobile/airthings/actions/workflows/dotnet.yml/badge.svg)](https://github.com/tudormobile/airthings/actions/workflows/dotnet.yml)
[![Publish Docs](https://github.com/tudormobile/airthings/actions/workflows/docs.yml/badge.svg)](https://github.com/tudormobile/airthings/actions/workflows/docs.yml)
![GitHub Issues](https://img.shields.io/github/issues/tudormobile/airthings)  

[![JS Build](https://github.com/tudormobile/airthings/actions/workflows/js-build.yml/badge.svg)](https://github.com/tudormobile/airthings/actions/workflows/js-build.yml) [![Publish JS Packages](https://github.com/tudormobile/airthings/actions/workflows/js-package.yml/badge.svg)](https://github.com/tudormobile/airthings/actions/workflows/js-package.yml)

Airthings Consumer Api

## Overview
An Airthings client library, a proxy web service library, and a proxy client for accessing the Airthings consumer API using ***javacript***, ***dotnet*** and ***vue*** components. 

`/docs` - Documentation  
`/samples` - Sample proxy client applications  
`/src` - Dotnet source for base library and proxy service  
`/js` - Javascript client and UI (vue) library  

`/vue-airthings` - Vue component library  (deprecated)

### Releases
Production releases include nuget packages (2), npm packages (2), VUE component (1), and zip archive as well as documentation deployed to [Github Pages](https://tudormobile.github.io/airthings/).

## Building Apps
In order to build apps with the Airthings Consumer API, you need to register the app on the Airthings website.
- `Client Id` = YOUR_CLIENT_ID
- `Client Secret` = YOUR_CLIENT_SECRET

## Building a Proxy Service
To build a proxy service in `dotnet`, include the `Airthings.Service` library to expose the following endpoints:

/home/airthings/v1  
- `/status` - Display service status and version information
- `/devices` - Lists all available devices
- `/samples` - Latest data from all devices
- `/summary` - Summary data for all devices

All endpoints are cached for 30-60 minutes. Application identifier and client secret are used only in the proxy service configuration.

```cs
using Tudormobile.Airthings.Service;

var builder = WebApplication.CreateBuilder(args);
builder.Services.Service(builder.Configuration);

var app = builder.Build();
app.UseAirthingsService();

app.Run();
```
To build a proxy service in `javascript`, include the `airthings-client` package.
```sh
npm install @tudormobile/airthings-client
```
No dependencies. This client (all methods) is suitable for use in back-end applications (such as Cloudflare Workers). It is possible to utilize this library in front-end applications by passing in an authorization token that is mananged by other, secure means.

> [!WARNING]
> Some of the `AirthingsClient` methods require both the *clientId* and *clientSecret* values. These should not be used in front-end applications where these values can be exposed. Avoid their use in front-end applications, restricting all calls to methods that use an *accessToken*, which you can obtain by other (presumably secure) means. Do not utilize the `*getAccessToken()*` method on this client. 

To build a front-end UI, include the airthings-vue package.
```sh
npm install @udormobile/airthings-vue
```
A number of UI composables are available for displaying sensor data including radon levels, temperature, and humidity.

## Proxy Clients

`samples\SimpleConsoleApp` - Proxy client sample in ***dotnet***.  
`samples\vue-app` - Proxy client sample in ***Vue***.