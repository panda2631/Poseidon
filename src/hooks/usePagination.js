import { useState } from "react";

export const usePagination = (params, setParams) => {

  const [rowPerPage, setRowPerPage] = useState(params.limit - params.skip);
  const [page, setPage] = useState(1);

  function handleChangeRowPerPage({ target: { value } }) {
    setRowPerPage(value);
    setPage(1)
    setParams({
      ...params,
      limit: value,
      skip: 0,
      buscar: true,
    });
  };

  const handleChangePage = (event, value) => {
    setPage(value);
    setParams({
      ...params,
      limit: value * rowPerPage,
      skip: value * rowPerPage - rowPerPage,
      buscar: true,
    });
  };

  return { handleChangeRowPerPage, handleChangePage, page, rowPerPage, setPage }
}
