import { FETCH_ADMINS } from '../actions';

export default (state = [], action) => {
  switch (action.type) {
    case FETCH_ADMINS: {
      const next =
        action.payload && Array.isArray(action.payload.data)
          ? action.payload.data
          : action.payload;
      return Array.isArray(next) ? next : state;
    }
    default:
      return state;
  }
};
