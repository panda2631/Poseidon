import axios from 'axios';

// ----------------------------------------------------------------------

const clienteAxiosCloud = axios.create({
  baseURL: '/api/cloud'
});

export default clienteAxiosCloud;
