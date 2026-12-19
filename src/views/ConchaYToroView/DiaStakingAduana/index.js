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
import { getFechaStacking } from '@/api';

const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

const formatFecha = (datetime) => {
  if (!datetime) return '';
  const [fecha, hora] = datetime.split('T');
  const [year, month, day] = fecha.split('-');
  const [hours, minutes] = hora.split(':');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
};

const DiaStakingAduana = () => {
  const uploadInputRef = useRef(null);
  const [archivoExcel, setArchivoExcel] = useState(null);
  const [nombreHoja, setNombreHoja] = useState('');
  const [headersExcel, setHeadersExcel] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progreso, setProgreso] = useState({ completados: 0, totales: 0 });

  const handleCompleteStk = async () => {
    const registrosFaltantes = (data || []).filter(
      (row) => !row['DIA STK'] || row['DIA STK'].toString().trim().length === 0
    );

    if (registrosFaltantes.length === 0) return;

    const chunkedData = chunkArray(
      registrosFaltantes.map((row) => row.PEDIDO.toString()),
      20
    );

    setLoading(true);
    setProgreso({ completados: 0, totales: chunkedData.length });

    for (const chunk of chunkedData) {
      try {
        const response = await getFechaStacking({ num_dus: chunk });

        setData((prevData) => {
          const updatedData = [...(prevData || [])];
          response.forEach((found) => {
            updatedData.forEach((row, index) => {
              if (row.PEDIDO?.toString() === found.num_dus) {
                updatedData[index] = {
                  ...row,
                  'DIA STK': found.res ? formatFecha(found.res) : '',
                  'NO STACKING': found.res ? '' : 'X'
                };
              }
            });
          });
          return updatedData;
        });

        setProgreso((prev) => ({
          completados: prev.completados + 1,
          totales: prev.totales
        }));
      } catch (error) {
        console.error(`Error procesando el lote: ${chunk}`, error);
      }
    }

    setLoading(false);
  };

  return (
    <Page title="Viña Concha y Toro: Día STK | Workflow Moya">
      {!loading && (
        <Grid container sx={{ justifyContent: 'center', alignItems: 'center' }}>
          <Grid item lg={10}>
            <Grid container sx={shadowContainer}>
              <Grid item xs={12}>
                <Typography variant="h6">Viña Concha y Toro: Día STK</Typography>
              </Grid>
              <Grid item xs={6}>
                <Button variant="contained" onClick={() => uploadInputRef.current?.click()}>
                  Cargar archivo excel
                </Button>
              </Grid>
              <Grid item xs={6}>
                <input
                  ref={uploadInputRef}
                  style={{ visibility: 'hidden' }}
                  type="file"
                  accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                  onChange={(event) => {
                    try {
                      const file = event.target.files[0];
                      if (!file) return;

                      setArchivoExcel(file);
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

                          setData(sheetData);
                          setHeadersExcel(Object.keys(sheetData[0] || {}));
                          setNombreHoja(sheetName);
                        } catch (fileError) {
                          console.error(fileError);
                        }
                      };

                      reader.readAsBinaryString(file);
                    } catch (error) {
                      console.error(error);
                    }
                  }}
                />
              </Grid>
            </Grid>

            {archivoExcel && (
              <Grid container sx={shadowContainer}>
                <Grid item xs={8}>
                  <h4>Archivo cargado: {archivoExcel.name}</h4>
                </Grid>
                <Grid item xs={2}>
                  <Button variant="contained" onClick={handleCompleteStk}>
                    Completar DIA STK
                  </Button>
                </Grid>
                <Grid item xs={2}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      const worksheet = XLSX.utils.json_to_sheet(data || []);
                      const workbook = XLSX.utils.book_new();
                      XLSX.utils.book_append_sheet(workbook, worksheet, nombreHoja || 'Hoja1');
                      const excelBuffer = XLSX.write(workbook, {
                        bookType: 'xlsx',
                        type: 'array'
                      });
                      const blob = new Blob([excelBuffer], {
                        type: 'application/octet-stream'
                      });

                      const url = URL.createObjectURL(blob);
                      const link = document.createElement('a');
                      link.href = url;
                      link.setAttribute('download', archivoExcel.name);
                      link.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    Descargar
                  </Button>
                </Grid>

                {data && (
                  <Grid item xs={12}>
                    <TableContainer sx={{ maxHeight: 480 }}>
                      <Table stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            {headersExcel.map((header, headerIndex) => (
                              <TableCell key={`tr-th-${headerIndex}`}>{header}</TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.map((row, rowIndex) => (
                            <TableRow
                              key={`tr-${rowIndex}`}
                              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                            >
                              <TableCell>{rowIndex + 1}</TableCell>
                              {headersExcel.map((header, headerIndex) => (
                                <TableCell key={`tr-${rowIndex}-td-${headerIndex}`}>
                                  {row[header] || ''}
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                )}
              </Grid>
            )}
          </Grid>
        </Grid>
      )}

      {loading && (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <LoadingScreen />
          <Typography sx={{ ml: '60px' }}>
            Lotes completados: {progreso.completados} de {progreso.totales}
          </Typography>
        </Box>
      )}
    </Page>
  );
};

export default DiaStakingAduana;
