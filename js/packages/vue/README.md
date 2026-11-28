# AIRTHINGS 
## VUE Package Library
The `@tudormobile/airthings-vue` provides simple UI composable elements that you can incorporate into your VUE front end applications.

## Sample Application
THe package includes a complete VUE router application that is intended as a sample for using the included components.

## Consumer Project Setup

```sh
npm install @tudormobile/airthings-vue
```
Import types and components into your application.
```ts
import type { ApiStatus } from '@tudormobile/airthings-vue';
import {ApiStatusBadge} from '@tudormobile/airthings-vue';

const status = ref<ApiStatus | null>(null);
```
And in your application
```html
<ApiStatusBadge :status="status" :loading="loading" />
```
Happy coding!

