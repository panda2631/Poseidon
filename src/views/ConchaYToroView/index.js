'use client';

import { useEffect, useRef, useState } from 'react';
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

const ConchaYToro = () => {
  const uploadInputRef = useRef(null);
  const [archivoExcel, setArchivoExcel] = useState(null);
  const [nombreHoja, setNombreHoja] = useState('');
  const [headersExcel, setHeadersExcel] = useState([]);
  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState({
    completados: 0,
    totales: 0,
    index: -1,
    next: '',
    data: []
  });

  useEffect(() => {
    if (searchData.next && searchData.next.length > 0) {
      getFechaStacking({ num_dus: [searchData.next] })
        .then((response) => {
          setData((prevData) => {
            const newData = [...(prevData || [])];

            response.forEach((found) => {
              newData.forEach((row, index) => {
                if (row.PEDIDO?.toString() === found.num_dus) {
                  if (found.res) {
                    const [fecha, hora] = found.res.split('T');
                    const [year, month, day] = fecha.split('-');
                    const [hours, minutes] = hora.split(':');
                    newData[index] = {
                      ...newData[index],
                      'DIA STK': `${day}.${month}.${year} ${hours}:${minutes}`,
                      'NO STACKING': ''
                    };
                  } else {
                    newData[index] = {
                      ...newData[index],
                      'DIA STK': '',
                      'NO STACKING': 'X'
                    };
                  }
                }
              });
            });

            return newData;
          });

          let contador = 1;
          for (; searchData.index + contador < searchData.data.length; contador += 1) {
            if (searchData.data[searchData.index + contador] !== searchData.next) {
              break;
            }
          }

          setSearchData((prev) => ({
            ...prev,
            completados: prev.completados + contador,
            index: prev.index + contador
          }));
        })
        .catch((error) => {
          console.error(error);
          setLoading(false);
        });
    }
  }, [searchData.next]);

  useEffect(() => {
    if (searchData.index >= 0 && searchData.index < searchData.data.length) {
      setSearchData((prev) => ({
        ...prev,
        next: prev.data[prev.index]
      }));
    } else if (searchData.index >= searchData.data.length && searchData.index > -1) {
      setLoading(false);
      setSearchData((prev) => ({
        ...prev,
        index: -1
      }));
    }
  }, [searchData.index]);

  return (
    <Page title="Viña Concha y Toro: Día STK | Workflow Moya">
      {searchData.index < 0 && (
        <Grid container sx={{ justifyContent: 'center', alignItems: 'center' }}>
          <Grid item lg={10}>
            <Grid container sx={shadowContainer}>
              <Grid item xs={12}>
                <Typography variant="h6">Viña Concha y Toro: Día STK</Typography>
              </Grid>
              <Grid item xs={6}>
                <Button
                  variant="contained"
                  onClick={() => {
                    if (uploadInputRef.current) {
                      uploadInputRef.current.click();
                      setLoading(true);
                    }
                  }}
                >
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
                      if (!file) {
                        setLoading(false);
                        return;
                      }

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
                          setLoading(false);
                        } catch (fileError) {
                          console.error(fileError);
                          setLoading(false);
                        }
                      };

                      reader.readAsBinaryString(file);
                    } catch (error) {
                      console.error(error);
                      setLoading(false);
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
                  <Button
                    variant="contained"
                    onClick={() => {
                      const busqueda = (data || []).filter(
                        (row) => !row['DIA STK'] || row['DIA STK'].toString().trim().length === 0
                      );

                      if (busqueda.length > 0) {
                        setLoading(true);
                        setSearchData({
                          completados: 0,
                          totales: busqueda.length,
                          data: busqueda.map((row) => row.PEDIDO.toString()),
                          index: 0,
                          next: ''
                        });
                      }
                    }}
                  >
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
          {searchData.index >= 0 && (
            <Typography sx={{ ml: '60px' }}>
              Completados {searchData.completados} de {searchData.totales}
            </Typography>
          )}
        </Box>
      )}
    </Page>
  );
};

export default ConchaYToro;
