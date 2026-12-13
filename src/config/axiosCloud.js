import axios from 'axios';
import tenant from '@/tenants';

// ----------------------------------------------------------------------

const clienteAxiosCloud = axios.create({
  baseURL: tenant.api.cloudURL,
  headers: { api_key: tenant.api.apiKey }
});

export default clienteAxiosCloud;
