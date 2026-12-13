import { FormControl, Grid, MenuItem, Pagination, Select, Typography } from "@mui/material"
import { makeStyles } from '@/utils/makeStylesCompat';


const pageItems = [10, 25, 50, 100, 200, 500, 1000];

const paginationStyles = makeStyles((theme)=>({
  root: {
    [theme.breakpoints.up('xs')]: {
      display: 'none',
    },
    [theme.breakpoints.up('md')]: {
      display: 'flex',
    },
  },
}));
const paginationMobileStyles = makeStyles((theme)=>({
  root: {
    [theme.breakpoints.up('xs')]: {
      display: 'flex',
    },
    [theme.breakpoints.up('md')]: {
      display: 'none',
    },
  },
}));

export const PaginacionDespachos = ({ count = 0, handleChangeRowPerPage, handleChangePage, page, rowPerPage, cantidad }) => {


  const pagination = paginationStyles();
  const paginationMobile = paginationMobileStyles();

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
            display: 'flex'
          })
          }>
          <Typography fontSize={{xs: 10, sm:16}}>
            Despachos por pÃ¡gina:
          </Typography>
          <FormControl sx={{ m: 1 , display: {xs: 'none', md: 'flex'}}}>
            <Select
              id="select-item-page"
              value={rowPerPage}
              onChange={handleChangeRowPerPage}
            >
              {
                pageItems.map(pageItem =>
                  <MenuItem key={pageItem} value={pageItem}>{pageItem}</MenuItem>
                )
              }
            </Select>
          </FormControl>
          <FormControl sx={{ m: 0.5 , display: {xs: 'flex', md: 'none'}}} size='small'>
            <Select
              id="select-item-page"
              value={rowPerPage}
              onChange={handleChangeRowPerPage}
            >
              {
                pageItems.map(pageItem =>
                  <MenuItem key={pageItem} value={pageItem}>{pageItem}</MenuItem>
                )
              }
            </Select>
          </FormControl>
          <Pagination
            className={paginationMobile.root}
            siblingCount={0}
            size="small"
            count={cantidad === undefined ? Math.round((count / rowPerPage) + 0.5) : 1}
            onChange={handleChangePage}
            page={page}
            hidePrevButton
            hideNextButton
          />
        </Grid>
      }
      <Pagination
        className={pagination.root}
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

