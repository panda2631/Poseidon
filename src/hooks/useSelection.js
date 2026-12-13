import { useState } from "react";

export default function useSelection(data) {

  const [selected, setSelected] = useState([]);

  // all selection
  const handleSelectAllClick = ({ target: { checked } }) => {

    if (checked) {
      const newSelecteds = data?.data.map((value) => value);
      return setSelected(newSelecteds);
    }
    setSelected([]);

  };

  // one selection
  const handleClickSelected = (event, value) => {

    const selectedIndex = selected.indexOf(value);

    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, value);

    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));

    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));

    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }
    setSelected(newSelected);

  };

  const isSelected = (value) => selected.indexOf(value) !== -1;

  return { handleSelectAllClick, handleClickSelected, selected, isSelected, setSelected }
}
