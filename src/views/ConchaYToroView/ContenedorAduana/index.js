'use client';

import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';

import {
  Box,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';

import LoadingScreen from '@/components/LoadingScreen';
import Page from '@/components/Page';
import { shadowContainer } from '@/components/containerStyle';
import { getContenedorAduana } from '@/api';

const CHUNK_SIZE = 2;

const ContenedorAduana = () => {
  const uploadInputRef = useRef(null);
  const [archivoExcel, setArchivoExcel] = useState(null);
  const [nombreHoja, setNombreHoja] = useState('');
  const [headersExcel, setHeadersExcel] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [busquedaState, setBusquedaState] = useState({
    pendientes: [],
    chunkIndex: 0,
    completados: 0,
    totales: 0
  });

  const buscarChunk = async (pendientes, chunkIdx) => {
    const start = chunkIdx * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, pendientes.length);
    const chunk = pendientes.slice(start, end);

    if (chunk.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const response = await getContenedorAduana({ num_dus: chunk });
      const respuestaMap = new Map(
        response.map(({ num_dus, res }) => [num_dus, res || ''])
      );

      setData((prevData) =>
        (prevData || []).map((row) => {
          const res = respuestaMap.get(row.PEDIDO?.toString());
          return res !== undefined ? { ...row, CONTENEDOR: res } : row;
        })
      );

      setBusquedaState((prev) => ({
        ...prev,
        completados: Math.min(end, pendientes.length),
        chunkIndex: chunkIdx + 1
      }));

      buscarChunk(pendientes, chunkIdx + 1);
    } catch (error) {
      console.error('Error al obtener contenedor:', error);
      setLoading(false);
    }
  };

  const iniciarBusqueda = (pendientes) => {
    setBusquedaState({
      pendientes,
      chunkIndex: 0,
      completados: 0,
      totales: pendientes.length
    });
    setLoading(true);
    buscarChunk(pendientes, 0);
  };

  const handleFileUpload = (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;

      setArchivoExcel(file);
      setLoading(true);

      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        try {
          const workbook = XLSX.read(loadEvent.target.result, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const sheetData = XLSX.utils.sheet_to_json(sheet, {
            defval: '',
            raw: false
          });

          if (sheetData.length === 0) {
            alert('El archivo está vacío o no tiene datos válidos.');
            setLoading(false);
            return;
          }

          setData(sheetData);
          setHeadersExcel(Object.keys(sheetData[0] || {}));
          setNombreHoja(sheetName);
          setLoading(false);
        } catch (error) {
          console.error(error);
          setLoading(false);
        }
      };

      reader.readAsBinaryString(file);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const exportarExcel = () => {
    if (!data) return;

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, nombreHoja || 'Hoja1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', archivoExcel?.name || 'resultado.xlsx');
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Page title="Viña Concha y Toro: CONTENEDOR ADUANA | POSEIDON Moya">
      {!loading && (
        <Grid container sx={{ justifyContent: 'center', alignItems: 'center' }}>
          <Grid item lg={10}>
            <Grid container sx={shadowContainer}>
              <Grid item xs={12}>
                <Typography variant="h6">
                  Viña Concha y Toro: CONTENEDOR ADUANA
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="contained"
                  onClick={() => {
                    if (uploadInputRef.current) {
                      uploadInputRef.current.click();
                    }
                  }}
                >
                  Cargar archivo excel
                </Button>
                <input
                  ref={uploadInputRef}
                  style={{ display: 'none' }}
                  type="file"
                  accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                  onChange={handleFileUpload}
                />
              </Grid>
            </Grid>

            {data && (
              <Grid container sx={shadowContainer}>
                <Grid item xs={8}>
                  <h4>Archivo cargado: {archivoExcel?.name}</h4>
                </Grid>
                <Grid item xs={2}>
                  <Button
                    variant="contained"
                    onClick={() => {
                      const pendientes = data
                        .filter(
                          (row) =>
                            !row.CONTENEDOR ||
                            row.CONTENEDOR.toString().trim().length === 0
                        )
                        .map((row) => row.PEDIDO.toString());

                      if (pendientes.length > 0) {
                        iniciarBusqueda(pendientes);
                      } else {
                        alert('No hay registros pendientes por completar.');
                      }
                    }}
                  >
                    Completar CONTENEDOR
                  </Button>
                </Grid>
                <Grid item xs={2}>
                  <Button variant="outlined" onClick={exportarExcel}>
                    Descargar
                  </Button>
                </Grid>

                <Grid item xs={12}>
                  <TableContainer sx={{ maxHeight: 480 }}>
                    <Table stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell>#</TableCell>
                          {headersExcel.map((header, index) => (
                            <TableCell key={`th-${index}`}>{header}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.map((row, rowIndex) => (
                          <TableRow key={`tr-${rowIndex}`}>
                            <TableCell>{rowIndex + 1}</TableCell>
                            {headersExcel.map((header, headerIndex) => (
                              <TableCell key={`td-${rowIndex}-${headerIndex}`}>
                                {row[header]}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            )}
          </Grid>
        </Grid>
      )}

      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <LoadingScreen />
          <Typography sx={{ ml: '60px' }}>
            Completados {busquedaState.completados} de {busquedaState.totales}
          </Typography>
        </Box>
      )}
    </Page>
  );
};

export default ContenedorAduana;
