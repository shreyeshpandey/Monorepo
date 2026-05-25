import { Box, Typography } from '@mui/material';
import styles from './Footer.module.scss';

const Footer = () => {
  return (
    <Box className={styles.footer}>
      <Typography variant="body2">© 2025 TestLensAI</Typography>
    </Box>
  );
};

export default Footer;
