"use client";

//React
import { useState } from 'react';

//Material-ui
import {
  TableRow,
  TableCell,
  Container,
  Grid,
  LinearProgress,
  Table,
  TableBody,
  TableContainer,
  Typography,
  Paper,
  Chip,
  chipClasses
} from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WarningIcon from '@mui/icons-material/Warning';
import { styled } from '@mui/material/styles';

//Custom hooks
import { usePagination } from '@/hooks/usePagination';
import useSort from '@/hooks/useSort';
import useSelection from '@/hooks/useSelection';
import useGetRecepcionData from '@/hooks/api/home/useGetRecepcionData';

//Componentes
import { TableHeader } from '@/components/gestionRecepcion/TableHeader';
import { RowDespachosRecepcion } from '@/components/gestionRecepcion/RowDespachosRecepcion';
import { TableToolbar } from '@/components/gestionRecepcion/TableToolbar';
import { shadowContainer } from '@/components/containerStyle';
import { FiltroContainerRecepcion } from '@/components/FiltroV4/FiltroContainerRecepcion';
import { PaginacionDespachos } from '@/components/ResumenDespachoV3/PaginacionDespachos';
import Page from '@/components/Page';

//Complementos
import { getUsuarioLogeado } from '@/utils/getUsuarioLogeado';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import InformacionEstados from '@/components/InformacionEstados';

const MiGestionRecepcion = () => {
  const { _id: idUsuarioLogeado } = (typeof getUsuarioLogeado === 'function' ? getUsuarioLogeado() : getUsuarioLogeado) || {}
  const routeParams = useParams();
  const idSolicitud = Array.isArray(routeParams?.idSolicitud) ? routeParams.idSolicitud[0] : routeParams?.idSolicitud;

  // initial params
  const [params, setParams] = useState({
    calendario: false,
    considerar: [],
    nave: [],
    aduana: [],
    limit: 50,
    numero_despacho: "",
    _id: idSolicitud,
    estado: "Pendiente",
    skip: 0,
    id_usuario: idUsuarioLogeado,
    sort_fecha_solicitud: -1
  });

  // useEffect(() => {
  //   if(idSolicitud){
  //     setParams({...params, _id: idSolicitud, estado: ""})  
  //   }
  // }, [idSolicitud])

  const [impresos, setImpresos] = useState(0)
  const [pendientes, setPendientes] = useState(0)
  const [total, setTotal] = useState(0)

  // fetching data
  const { data, isFetching, isLoading, fetchData } = useGetRecepcionData(params, setImpresos, setPendientes, setTotal);

  // filter
  const [paramsFilter, setParamsFilter] = useState({});

  // selection
  const { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected } = useSelection(data)

  // sort
  const { ordenarPor, orden, setSorted } = useSort(setParams);

  // pagination
  const { handleChangeRowPerPage, handleChangePage, page, rowPerPage } = usePagination(params, setParams);

  const handleChangeFilter = (filter) => {
    setParams({ ...params, estado: filter, numero_despacho: "", _id: undefined })
  }

  const PaperOutlined = styled(Paper)({ ...(params.estado === 'Pendiente' && { borderWidth: 2, borderColor: 'red' }) });
  const PaperInfo = styled(Paper)({ ...(params.estado === 'Aprobado' && { borderWidth: 2, borderColor: '#00AB55' }) });
  const PaperTotal = styled(Paper)({ ...(params.estado === '' && { borderWidth: 2, borderColor: 'gray' }) });
  const ChipAlert = styled(Chip)({ ...(pendientes > 0 && { backgroundColor: 'red', color: 'white' }), marginLeft: 15, padding: 15, ...(pendientes === 0 && { backgroundColor: 'yellow', color: 'blackk' }) });
  const ChipInfo = styled(Chip)({ backgroundColor: '#00AB55', color: 'black', marginLeft: 15, padding: 15 });
  const ChipTotal = styled(Chip)({ backgroundColor: 'lightgray', color: 'black', marginLeft: 15, padding: 15 });

  return (
    <>
      <Page title="Mi GestiÃ³n Recepcion">
        <Container maxWidth="xl">
          {
            (idSolicitud === undefined || idSolicitud === "") ?

              <FiltroContainerRecepcion
                name="Mi GestiÃ³n RecepciciÃ³n"
                perfil={'recepcion'}
                params={params}
                setParams={setParams}
                paramsFilter={paramsFilter}
                setParamsFilter={setParamsFilter}
              />
              : <></>
          }
          {
            (idSolicitud === undefined || idSolicitud === "") ?
              <Grid container>
                <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={6}>
                  <PaperOutlined sx={{ marginRight: 1, cursor: 'pointer'}} variant={'outlined'} onClick={() => handleChangeFilter('Pendiente')}>
                    <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                      <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Pendientes de impresiÃ³n:
                        <ChipAlert
                          sx={{
                            [`& .${chipClasses.icon}`]: {
                              color: "white"
                            }
                          }}
                          icon={pendientes > 0 ? <WarningIcon /> : <></>} label={pendientes} />
                      </Typography>
                    </Grid>
                  </PaperOutlined>
                </Grid>
                <Grid item sx={{ alignItems: 'center', justifyContent: 'center', marginBottom: 1, flexDirection: 'row' }} xs={6}>
                  <PaperInfo sx={{ borderRadius: '8px', cursor: 'pointer', marginRight: 1 }} variant={'outlined'} onClick={() => handleChangeFilter('Aprobado')}>
                    <Grid container sx={{ justifyContent: 'space-evenly', alignItems: 'center' }}>
                      <Typography xs={3} pl={2} py={2} sx={{ fontSize: '18px', fontWeight: 600 }} color='text.primary'>Impresos:
                        <ChipInfo label={impresos} />
                      </Typography>

                    </Grid>
                  </PaperInfo>
                </Grid>
              </Grid> : <></>
          }

          {/* table */}
          <Grid container sx={{ ...shadowContainer }}>
            <Grid item xs={12}>
              {isFetching && <LinearProgress />}

              {!params.estado && <InformacionEstados />}

              <TableToolbar numSelected={selected.length} selected={selected} setSelected={setSelected} />
              <TableContainer sx={isFetching ? { opacity: 0.5 } : {}}>
                <Table>
                  <TableHeader
                    ordenarPor={ordenarPor}
                    orden={orden}
                    setSorted={setSorted}
                    numSelected={selected?.length}
                    rowCount={data?.data?.length}
                    onSelectAllClick={handleSelectAllClick}
                    modulo={params.estado ? "recepcion" : undefined}
                    refreshTable={fetchData}
                  />
                  <TableBody>
                    {data?.data?.map((despacho, i) =>
                      <RowDespachosRecepcion
                        key={despacho._id}
                        despacho={despacho}
                        info={despacho}
                        isSelected={isSelected}
                        onClickSelected={handleClickSelected}
                        modulo={params.estado ? "recepcion" : undefined}
                        fetch={fetchData}
                      />
                    )}

                    {!isFetching && !isLoading && Array.isArray(data?.data) && data?.data?.length < 1 &&
                      <TableRow>
                        <TableCell colSpan={12} align={'center'}>
                          <SearchOffIcon />
                          <Typography>No se encontraron coincidencias</Typography>
                        </TableCell>
                      </TableRow>
                    }

                    {!data &&
                      <TableRow>
                        <TableCell colSpan={12} align={'center'}>
                          <Typography>Cargando...</Typography>
                        </TableCell>
                      </TableRow>
                    }
                  </TableBody>
                </Table>

                <PaginacionDespachos
                  count={data?.cantidad_despachos}
                  handleChangeRowPerPage={handleChangeRowPerPage}
                  handleChangePage={handleChangePage}
                  page={page}
                  rowPerPage={rowPerPage}
                />
              </TableContainer>
            </Grid>
          </Grid>
        </Container>
      </Page>
    </>
  )
}

export default MiGestionRecepcion;




