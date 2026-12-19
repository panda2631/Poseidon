import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import tenant from '@/tenants';
import clienteAxios from '@/config/axios';

const VisualizarDin = () => {
    const { numero_despacho, numero_folio } = useParams();

    useEffect(() => {
        async function consultarDin() {
            const obj = {
                numero_despacho: numero_despacho,
                folio: numero_folio
            }
            const response = await clienteAxios.post('/despachos/doc_din_unitario', obj);
            if (response.status === 200) {
                let htmlDocumentoDin = response.data;
                htmlDocumentoDin = htmlDocumentoDin.replace(
                    "href='/DespachadoresWeb/resources/css/estilo.css'",
                    `href='${tenant.endpoints.aduanaDocumentsBaseUrl}/DespachadoresWeb/resources/css/estilo.css'`
                );
                htmlDocumentoDin = htmlDocumentoDin.replace(
                    "src='/DespachadoresWeb/resources/images/logo_aduana.jpg'",
                    `src='${tenant.endpoints.aduanaDocumentsBaseUrl}/DespachadoresWeb/resources/images/logo_aduana.jpg'`
                );
                htmlDocumentoDin = htmlDocumentoDin.replace(
                    "src='/DespachadoresWeb/resources/images/logo_aduana.jpg'",
                    `src='${tenant.endpoints.aduanaDocumentsBaseUrl}/DespachadoresWeb/resources/images/logo_aduana.jpg'`
                );
                document.getElementById('iframeData').src = 'data:text/html;charset=utf-8,' + escape(htmlDocumentoDin);
            }
        }
        consultarDin();
    }, [numero_despacho, numero_folio]);

    return (
        <iframe
            title="Documento Din"
            id='iframeData'
            width={780}
            height={'100%'}
            style={{ display: 'flex', marginLeft: 'auto', marginRight: 'auto' }}
        >
        </iframe>
    )
}

export default VisualizarDin;

