
export const formateoFecha = (fecha) => {
    if(!fecha) return 'Sin fecha';
    return  new Date(fecha.replace(/-/g, '/').replace(/T.+/, '')).toLocaleDateString();
}