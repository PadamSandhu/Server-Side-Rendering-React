import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import axios from 'axios';
import reducers from '../client/reducers';

export default (req, options = {}) => {
  const cookieHeader =
    req && typeof req.get === 'function' ? req.get('cookie') || '' : '';

  const axiosInstance =
    options.apiClient ||
    axios.create({
      baseURL:
        options.apiBaseUrl ||
        process.env.API_BASE_URL ||
        'http://localhost:5000',
      timeout: Number(
        options.timeoutMs || process.env.API_TIMEOUT_MS || 5000
      ),
      headers: {
        cookie: cookieHeader
      }
    });

  return createStore(
    reducers,
    options.initialState || {},
    applyMiddleware(thunk.withExtraArgument(axiosInstance))
  );
};
