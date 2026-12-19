import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import clienteAxios, { cloudEndpoint } from '@/config/axios';

const VisualizarTgr = () => {
    const { numero_despacho, numero_folio, rut } = useParams();

    useEffect(() => {
        async function consultarTgr() {
            const obj = {
                numero_despacho: numero_despacho,
                folio: numero_folio,
                rut: rut
            }
            const response = await clienteAxios.post(cloudEndpoint('/documento_tgr/unitario'), obj);
            if (response.status === 200) {
                const htmlDocumentoTgr = response.data;
                document.getElementById('iframeDataTgr').src = 'data:text/html;charset=utf-8,' + escape(htmlDocumentoTgr);
            }
        }
        consultarTgr();
    }, [numero_despacho, numero_folio, rut]);

    return (
        <iframe
            title="Documento TGR"
            id='iframeDataTgr'
            width={520}
            height={520}
            style={{ display: 'flex', marginLeft: 'auto', marginRight: 'auto' }}
        >
        </iframe>
    )
}

export default VisualizarTgr;

