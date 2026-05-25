'use client';

import React, { useState } from 'react';
import { Box, createTheme, CssBaseline, ThemeProvider } from '@mui/material';
import styles from './Layout.module.scss';
import Sidebar from '../side-bar/Sidebar';
import Header from '../header/Header';
import Footer from '../footer/Footer';

interface LayoutProps {
  children: React.ReactNode;
}

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
  components: {
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          color: '#000033', // 🔵 Set your global icon color here
        },
      },
    },
  },
});

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <ThemeProvider theme={theme}>
    <CssBaseline />
    <Box className={styles.layout}>
      <Sidebar open={sidebarOpen} toggle={async () => setSidebarOpen(!sidebarOpen)} />
      <Box className={styles.mainContent}>
        <Header />
        <Box component="main" className={styles.contentArea}>
          {children}
        </Box>
        <Footer />
      </Box>
    </Box>
    </ThemeProvider>
  );
};

export default Layout;