import { getRouteURL, recursiveRoutes } from '@/utils/configModules';
import type { RouteRecordRaw } from 'vue-router';


const components = require.context('./modules',false,/\.ts$/);
const routesCofig: Array<RouteRecordRaw> =recursiveRoutes(components);

const defaultRoute: RouteRecordRaw = {
  path: '/default',
  name: 'default',
  component:()=> import('@/layouts/default/index.vue'),
  meta: {
    title: '',
    keepAlive: true,
  },
  redirect: getRouteURL(routesCofig[0]?.path, '/default'),
  children: routesCofig,
};

export default defaultRoute;
