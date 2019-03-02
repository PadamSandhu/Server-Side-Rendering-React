import { FETCH_CURRENT_USER } from '../actions';

export default function authReducer(state = null, action) {
  switch (action.type) {
    case FETCH_CURRENT_USER: {
      const value =
        action.payload && Object.prototype.hasOwnProperty.call(action.payload, 'data')
          ? action.payload.data
          : action.payload;
      return value || false;
    }
    default:
      return state;
  }
}
