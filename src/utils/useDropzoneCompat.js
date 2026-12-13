"use client";

export function useDropzone({ onDrop, multiple = false } = {}) {
  const getRootProps = (props = {}) => props;
  const getInputProps = () => ({
    type: 'file',
    multiple,
    style: { display: 'none' },
    onChange: (event) => {
      const files = Array.from(event.target.files || []);
      if (onDrop) onDrop(files);
    }
  });
  return { getRootProps, getInputProps, isDragActive: false };
}
