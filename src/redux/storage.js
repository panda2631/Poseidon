import createWebStorage from 'redux-persist/lib/storage/createWebStorage';

// Storage seguro para SSR: en el servidor devuelve un no-op, en el cliente usa localStorage.

const createNoopStorage = () => ({
  getItem() {
    return Promise.resolve(null);
  },
  setItem(_key, value) {
    return Promise.resolve(value);
  },
  removeItem() {
    return Promise.resolve();
  }
});

const storage =
  typeof window !== 'undefined'
    ? createWebStorage('local')
    : createNoopStorage();

export default storage;
