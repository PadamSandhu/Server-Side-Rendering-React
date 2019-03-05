import { matchRoutes } from 'react-router-config';
import Routes from '../client/Routes';

export default function loadRouteData(store, pathname, routes = Routes) {
  // Settle each matched route loader independently so one upstream rejection cannot abort SSR rendering.
  const loaders = matchRoutes(routes, pathname)
    .map(({ route, match }) =>
      typeof route.loadData === 'function' ? route.loadData(store, match) : null
    )
    .filter(Boolean)
    .map(promise =>
      Promise.resolve(promise).then(
        value => ({ status: 'fulfilled', value }),
        reason => ({ status: 'rejected', reason })
      )
    );

  return Promise.all(loaders);
}
