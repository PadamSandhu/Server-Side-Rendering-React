const DEFAULT_USERS = [
  { id: 1, name: 'Leanne Graham' },
  { id: 2, name: 'Ervin Howell' },
  { id: 3, name: 'Clementine Bauch' },
  { id: 4, name: 'Patricia Lebsack' },
  { id: 5, name: 'Chelsey Dietrich' }
];

const DEFAULT_ADMINS = [
  { id: 1, name: 'Kurtis Weissnat' },
  { id: 2, name: 'Nicholas Runolfsdottir' },
  { id: 3, name: 'Glenna Reichert' },
  { id: 4, name: 'Moriah Stanton' },
  { id: 5, name: 'Rey Padberg' }
];

function cloneList(items) {
  return items.map(item => ({ ...item }));
}

function sanitizeAccount(account) {
  if (!account) {
    return null;
  }
  const plain = typeof account.toJSON === 'function' ? account.toJSON() : account;
  return {
    id: String(plain.id || plain._id),
    googleId: plain.googleId,
    displayName: plain.displayName || '',
    role: plain.role || 'user'
  };
}

function createMemoryUserStore(seed = {}) {
  const directoryUsers = cloneList(seed.users || DEFAULT_USERS);
  const directoryAdmins = cloneList(seed.admins || DEFAULT_ADMINS);
  const accounts = new Map();
  let sequence = 1;

  (seed.accounts || []).forEach(account => {
    const id = String(account.id || sequence++);
    accounts.set(id, {
      id,
      googleId: String(account.googleId),
      displayName: account.displayName || '',
      role: account.role || 'user'
    });
  });

  return {
    async findById(id) {
      return sanitizeAccount(accounts.get(String(id)) || null);
    },
    async findByGoogleId(googleId) {
      for (const account of accounts.values()) {
        if (account.googleId === String(googleId)) {
          return sanitizeAccount(account);
        }
      }
      return null;
    },
    async createUser({ googleId, displayName = '', email = '', role = 'user' }) {
      if (!googleId || typeof googleId !== 'string') {
        throw new Error('Valid googleId is required');
      }
      const id = String(sequence++);
      const record = { id, googleId, displayName, email, role };
      accounts.set(id, record);
      return sanitizeAccount(record);
    },
    async listUsers() {
      return cloneList(directoryUsers);
    },
    async listAdmins() {
      return cloneList(directoryAdmins);
    }
  };
}

function createMongooseUserStore(UserModel, seed = {}) {
  const directoryUsers = cloneList(seed.users || DEFAULT_USERS);
  const directoryAdmins = cloneList(seed.admins || DEFAULT_ADMINS);

  return {
    async findById(id) {
      const user = await UserModel.findById(id);
      return sanitizeAccount(user);
    },
    async findByGoogleId(googleId) {
      const user = await UserModel.findOne({ googleId: String(googleId) });
      return sanitizeAccount(user);
    },
    async createUser({ googleId, displayName = '', email = '', role = 'user' }) {
      const created = await new UserModel({
        googleId: String(googleId),
        displayName,
        email,
        role
      }).save();
      return sanitizeAccount(created);
    },
    async listUsers() {
      return cloneList(directoryUsers);
    },
    async listAdmins() {
      return cloneList(directoryAdmins);
    }
  };
}

module.exports = {
  DEFAULT_USERS,
  DEFAULT_ADMINS,
  createMemoryUserStore,
  createMongooseUserStore
};
