const useStyles = () => ({});


export const GetPrioridad = (estado) => {
    const classes = useStyles();
    let prioridad = "SIN ETA";
    let classChip = classes.chipSinEta;

    if (estado) {
        if (estado === 'Urgente') {
            prioridad = 'Urgente'
            classChip = classes.chipUrgente
        } else if (estado === 'Poco Tiempo') {
            prioridad = 'Poco Tiempo'
            classChip = classes.chipRevision
        } else if (estado === 'Sin ETA') {
            prioridad = 'Sin ETA'
            classChip = classes.chipSinEta
        }
        else if (estado === 'Con Tiempo') {
            prioridad = 'Con Tiempo'
            classChip = classes.chipListo
        } else if (estado === 'Entregado') {
            prioridad = 'Entregado'
            classChip = classes.chipListo
        } else {
            prioridad = 'Llegado'
            classChip = classes.chipError
        }
    }

    return { prioridad, class: classChip }
}

export const GetDinAceptada = (dinAceptada) => {
    const classes = useStyles();

    let claseDin;
    let text;

    if (!dinAceptada) {
        claseDin = classes.chipSinEta;
        text = 'DIN Pendiente'
    }
    else if (dinAceptada === true) {
        text = 'DIN Aceptada';
        claseDin = classes.chipListo
    }

    return { claseDin, text }
}