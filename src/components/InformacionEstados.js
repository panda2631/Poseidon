import { Grid, Typography } from "@mui/material"

import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import ErrorIcon from '@mui/icons-material/Error';


const InformacionEstados = () => {
    return (
        <Grid
            container
            direction={'row'}
            justifyContent={'center'}
            alignItems={'center'}
            sx={{ backgroundColor: '#F4F6F8', mb: 1, p: 1, borderRadius: '6px' }}
        >
            <Grid item >
                <Typography fontWeight={'bold'} fontSize={12}>Estados:</Typography>
            </Grid>
            <Grid item display={'flex'} sx={{ px: 2 }}>
                <FiberManualRecordIcon fontSize='10px' sx={{ color: '#BABABA', mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Con Tiempo</Typography>
            </Grid>
            <Grid item display={'flex'} >
                <FiberManualRecordIcon fontSize='10px' sx={{ color: '#FFB700', mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Poco Tiempo</Typography>
            </Grid>
            <Grid item display={'flex'} sx={{ px: 2 }}>
                <FiberManualRecordIcon fontSize='10px' sx={{ color: '#FF4842', mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Urgente</Typography>
            </Grid>
            <Grid item display={'flex'} >
                <FiberManualRecordIcon fontSize='10px' sx={{ color: '#E4810B', mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Llegado</Typography>
            </Grid>
            <Grid item display={'flex'} sx={{ px: 2 }} >
                <FiberManualRecordIcon fontSize='10px' sx={{ mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Revisión</Typography>
            </Grid>
            <Grid item display={'flex'} >
                <FiberManualRecordIcon fontSize='10px' sx={{ color: '#00AB55', mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Retirado</Typography>
            </Grid>
            <Grid item display={'flex'} sx={{ px: 2 }} >
                <ErrorIcon fontSize='10px' color='error' sx={{ mt: 'auto', mb: 'auto' }} />
                <Typography fontSize={12}>Anulado</Typography>
            </Grid>
        </Grid>
    )
}

export default InformacionEstados