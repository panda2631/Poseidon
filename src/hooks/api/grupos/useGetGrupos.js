import { useState, useEffect } from 'react';
import clienteAxiosCloud from '@/config/axiosCloud';

export default function useGetGrupos(params) {
    const [data, setData] = useState(undefined)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)

    async function fetchData() {
        setLoading(true)
        const res = await clienteAxiosCloud.post('/grupos_usuarios/search_by', params);
        if (res.status === 200) {
            const usuarios = res.data.data
            setData(usuarios)
            setLoading(false)
            setError(false)
        } else {
            setError(true)
        }
    }

    useEffect(() => { 
        fetchData() 
    }, [])
    return { data, fetchData, loading, error }
}