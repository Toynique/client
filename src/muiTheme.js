import { createTheme } from '@mui/material/styles'

// Material UI forms (log in, sign up) in the same colours and type as the rest of the store.
export default createTheme({
  palette: {
    primary: { main: '#3D6890' },
    text: { primary: '#4A2312', secondary: '#80583F' },
    background: { default: '#FDF3E0', paper: '#FFF8E8' },
    divider: '#E3C58E'
  },
  typography: {
    fontFamily: "'Nunito', sans-serif",
    h5: { fontFamily: "'Young Serif', Georgia, serif", fontSize: '1.75rem' },
    button: { fontWeight: 800, textTransform: 'none', fontSize: '1rem' }
  },
  shape: { borderRadius: 14 }
})
