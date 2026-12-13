import axios from 'axios';
import tenant from '@/tenants';

// ----------------------------------------------------------------------

const clienteAxios = axios.create({
  baseURL: tenant.api.baseURL,
  headers: { api_key: tenant.api.apiKey }
});

export default clienteAxios;
