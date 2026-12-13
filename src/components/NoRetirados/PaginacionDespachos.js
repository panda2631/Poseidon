import { FormControl, Grid, MenuItem, Pagination, Select, Typography } from "@mui/material"


const pageItems = [10, 25, 50, 100, 500, 1000];

export const PaginacionDespachos = ({ count = 0, handleChangeRowPerPage, handleChangePage, page, rowPerPage, cantidad }) => {


  return (
    <Grid
      alignItems={'center'}
      display={'flex'}
      justifyContent={'flex-end'}
      sx={theme => ({
        borderTop: "1px solid #f4f6f8",
        display: 'flex',
        paddingTop: '10px',
        [theme.breakpoints.down('md')]: {
          justifyContent: 'center',
        }
      })
      }
    >
      {cantidad === undefined &&
        <Grid
          alignItems={'center'}
          sx={theme => ({
            display: 'flex',
            [theme.breakpoints.down('md')]: {
              display: 'none'
            }
          })
          }>
          <Typography fontSize={'13px'}>
            Despachos por página:
          </Typography>
          <FormControl sx={{ m: 1 }} size="small">
            <Select
              id="select-item-page"
              value={rowPerPage}
              onChange={handleChangeRowPerPage}
            >
              {
                pageItems.map((pageItem, index) =>
                  <MenuItem key={index} value={pageItem}>{pageItem}</MenuItem>
                )
              }
            </Select>
          </FormControl>
        </Grid>
      }
      <Pagination
        boundaryCount={1}
        count={cantidad === undefined ? Math.round((count / rowPerPage) + 0.5) : 1}
        onChange={handleChangePage}
        page={page}
        showFirstButton
        showLastButton
      />
    </Grid>
  )
}
