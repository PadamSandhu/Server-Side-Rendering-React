export const FETCH_USERS = 'fetch_users';
export const FETCH_CURRENT_USER = 'fetch_current_user';
export const FETCH_ADMINS = 'fetch_admins';

export const fetchUsers = () => async (dispatch, getState, api) => {
  const res = await api.get('/users');
  const users = res && Array.isArray(res.data) ? res.data : [];

  dispatch({
    type: FETCH_USERS,
    payload: users
  });

  return users;
};

export const fetchCurrentUser = () => async (dispatch, getState, api) => {
  const res = await api.get('/current_user');
  const user = (res && res.data) || false;

  dispatch({
    type: FETCH_CURRENT_USER,
    payload: user
  });

  return user;
};

export const fetchAdmins = () => async (dispatch, getState, api) => {
  const res = await api.get('/admins');
  const admins = res && Array.isArray(res.data) ? res.data : [];

  dispatch({
    type: FETCH_ADMINS,
    payload: admins
  });

  return admins;
};
