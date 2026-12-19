import { storageDocumentUrl } from '@/config/axios';

export function DocumentoNuevaVentana(url) {
   if (url) {
      let name_url = url.split('/o/').pop().split('?').shift();
      let visualizar_url = storageDocumentUrl(decodeURIComponent(
         name_url.split("/o/").pop().split("?").shift()
      ))
      window.open(visualizar_url, '_blank').focus();
   }
}