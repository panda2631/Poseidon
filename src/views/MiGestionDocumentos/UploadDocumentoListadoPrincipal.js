'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  CircularProgress
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import clienteAxios from '@/config/axios';

const UploadDocumentoListadoPrincipal = ({ titulo, nroDespacho, documentosIniciales = [], documentosNuevos = [], onDocumentosChange }) => {
  const [docsNuevos, setDocsNuevos] = useState(documentosNuevos);
  const cantidadPrevios = documentosIniciales.filter(doc => doc.cargadoPreviamente).length;

  useEffect(() => {
    setDocsNuevos(documentosNuevos);
  }, [documentosNuevos]);

  const actualizarEstado = (actualizados) => {
    setDocsNuevos(actualizados);
    onDocumentosChange(titulo, [...documentosIniciales, ...actualizados]);
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    const nuevosDocs = acceptedFiles.map(file => {
      const [fileName, extension] = file.name.split(/\.(?=[^.]+$)/);
      return {
        file,
        nombre: file.name,
        fileName,
        extension,
        fecha: new Date().toLocaleDateString(),
        url: null,
        status: 'uploading',
        cargadoPreviamente: false
      };
    });

    setDocsNuevos(prev => {
      const combinados = [...prev, ...nuevosDocs];
      onDocumentosChange(titulo, [...documentosIniciales, ...combinados]);
      return combinados;
    });

    for (const doc of nuevosDocs) {
      const formData = new FormData();
      formData.append('file', doc.file);
      formData.append('fileName', doc.fileName);
      formData.append('extension', doc.extension);
      formData.append('nroDespacho', nroDespacho);

      try {
        const res = await clienteAxios.post(
          'file/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        setDocsNuevos(prev => {
          const updated = prev.map(d =>
            d.nombre === doc.nombre && !d.url
              ? { ...d, url: res.data?.url || null, status: res.data?.url ? 'uploaded' : 'error' }
              : d
          );
          onDocumentosChange(titulo, [...documentosIniciales, ...updated]);
          return updated;
        });
      } catch (e) {
        console.error(e);
        setDocsNuevos(prev => {
          const updated = prev.map(d =>
            d.nombre === doc.nombre && !d.url
              ? { ...d, status: 'error' }
              : d
          );
          onDocumentosChange(titulo, [...documentosIniciales, ...updated]);
          return updated;
        });
      }
    }
  }, [nroDespacho, documentosIniciales, titulo, onDocumentosChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const eliminarDoc = (index) => {
    const copia = [...docsNuevos];
    copia.splice(index, 1);
    actualizarEstado(copia);
  };

  return (
    <Paper variant="outlined" sx={{ mb: 2, p: 2, borderRadius: 2 }}>
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
        {titulo}
      </Typography>

      {cantidadPrevios > 0 && (
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1, fontWeight: 'bold' }}>
          Este titulo ya tiene <strong>{cantidadPrevios}</strong> documento(s) cargado(s).
        </Typography>
      )}

      <Box
        {...getRootProps()}
        sx={{
          border: '2px dashed #ccc',
          borderRadius: 2,
          p: 2,
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? '#f0f0f0' : '#fafafa',
          color: '#666',
          mb: 2
        }}
      >
        <input {...getInputProps()} />
        <Typography variant="body2">
          {isDragActive ? 'Suelta los archivos aquí...' : 'Arrastra y suelta archivos o haz clic para subir'}
        </Typography>
      </Box>

      {docsNuevos.length > 0 && (
        <Box>
          <Box display="flex" px={1} py={0.5} sx={{ backgroundColor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
            <Box flex={1}><strong>Nombre</strong></Box>
            <Box width={120}><strong>Fecha</strong></Box>
            <Box width={60}></Box>
          </Box>
          {docsNuevos.map((doc, index) => (
            <Box
              key={doc.url || `${doc.nombre}-${index}`}
              display="flex"
              alignItems="center"
              px={1}
              py={1}
              sx={{ borderBottom: '1px solid #eee', fontSize: '0.9rem' }}
            >
              <Box flex={1}>
                {doc.url
                  ? <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#1976d2' }}>{doc.nombre}</a>
                  : doc.nombre}
              </Box>
              <Box width={120}>{doc.fecha}</Box>
              <Box width={60} display="flex" justifyContent="flex-end" alignItems="center">
                {doc.status === 'uploading' ? (
                  <CircularProgress size={20} />
                ) : (
                  doc.status === 'uploaded' && <CheckCircleIcon color="success" fontSize="small" sx={{ mr: 1 }} />
                )}
                <IconButton size="small" color="error" onClick={() => eliminarDoc(index)}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  );
};

export default UploadDocumentoListadoPrincipal;
