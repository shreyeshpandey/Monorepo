import { AppBar, Toolbar, Typography } from '@mui/material';
import styles from './Header.module.scss';

const Header = () => {
  return (
    <AppBar position="static" color="inherit" elevation={1} className={styles.header}>
      <Toolbar className={styles.toolbar}>
        <Typography variant="h6" className={styles.title}>
          Dashboard
        </Typography>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
