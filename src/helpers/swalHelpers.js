import Swal from "sweetalert2";


export const timedSwal = (type, title, text) => {
  Swal.fire({
    icon: type,
    title: title,
    text: text,
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
  })
}


export const askSwal = (title, text, fn, confirmText = 'Si', cancelButton = 'No', icon = 'info') => {
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    showCancelButton: true,
    confirmButtonColor: "#2CBA73",
    confirmButtonText: confirmText,
    cancelButtonColor: "#76828E",
    cancelButtonText: cancelButton,
  }).then((result) => {
    if (result.isConfirmed) {
      fn()
    }
  });
}

export const askSwalSinCancel = (title, text, fn, confirmText = 'Ok') => {
  Swal.fire({
    title: title,
    text: text,
    icon: "info",
    showCancelButton: false,
    confirmButtonColor: "#2CBA73",
    confirmButtonText: confirmText,
  })
}

export const redirectSwal = (icon, title, text, history, path) => {
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    confirmButtonColor: "#2CBA73",
    confirmButtonText: "Volver a mi gestión",
  }).then((result) => {
    history.push(path)
  });
}

export const reloadSwal = (icon, title, text) => {
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    confirmButtonColor: "#2CBA73",
    confirmButtonText: "Volver",
  }).then((result) => {
    window.location.reload();
  });
}

export function NumberFormatCustom(props) {
  const { inputRef, onChange, ...other } = props;

  return (
    <input
      {...other}
      ref={inputRef}
      inputMode="numeric"
      onChange={(event) => {
        onChange({
          target: {
            name: props.name,
            value: event.target.value,
          },
        });
      }}
    />
  );
}