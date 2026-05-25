'use client';

import React, { useState } from 'react';
import {
  Dialog, DialogActions, DialogContent, DialogTitle,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Typography,
  TextField,
  Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  Dashboard,
  Settings,
  AccountCircle,
  Info,
} from '@mui/icons-material';

import styles from './Sidebar.module.scss';

const drawerWidth = 200;
const collapsedWidth = 70;

interface SidebarProps {
  open: boolean;
  toggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, toggle }) => {
  const [apiKey, setAPIKey] = useState<string>(localStorage.getItem("apiKey") || "")
  const [keysDialog, setKeysDialog] = useState<boolean>(false);

  return (
    <><Drawer
      variant="permanent"
      className={styles.drawer}
      sx={{
        width: open ? drawerWidth : collapsedWidth,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : collapsedWidth,
          transition: 'width 0.3s ease',
          overflowX: 'hidden',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        },
      }}
    >
      <Box textAlign={'center'}>
        {/* 🔷 Logo Section */}
        <Box  className={styles.logoSection}>
          <Box className={styles.logoBox}>
            <Typography variant="h6" className={styles.logoText}>
              {open ? 'TestLensAI' : 'T'}
            </Typography>
          </Box>
          <IconButton onClick={toggle} className={styles.toggleBtn}>
            <MenuIcon />
          </IconButton>
        </Box>

        {/* 🔷 Menu Section */}
        <List>
          {[
            { icon: <Home />, text: 'Home' },
            { icon: <Dashboard />, text: 'Dashboard' },
            { icon: <Info />, text: 'About' },
          ].map(({ icon, text }, i) => (
            <Tooltip key={i} title={!open ? text : ''} placement="right">
              <ListItem>
                <ListItemIcon>{icon}</ListItemIcon>
                {open && <ListItemText primary={text} />}
              </ListItem>
            </Tooltip>
          ))}
        </List>
      </Box>

      {/* 🔷 Bottom Profile Section */}
      <Box>
        <Divider />
        <List>
          {[
            { icon: <AccountCircle />, text: 'Profile' },
            { icon: <Settings />, text: 'Settings' },
          ].map(({ icon, text }, i) => (
            <Tooltip key={i} title={!open ? text : ''} placement="right">
              <ListItem onClick={() => setKeysDialog(true)}>
                <ListItemIcon>{icon}</ListItemIcon>
                {open && <ListItemText primary={text} />}
              </ListItem>
            </Tooltip>
          ))}
        </List>
      </Box>
    </Drawer>
    <Dialog open={keysDialog} onClose={() => setKeysDialog(false)}>
                <DialogTitle>Set Up AI Keys</DialogTitle>
                <DialogContent>
                    <TextField
                        label="COHERE API KEY"
                        placeholder="Enter your Cohere API key here..."
                        fullWidth
                        margin="dense"
                        value={apiKey}
                        onChange={(e) => setAPIKey(e.target.value)}
                        type="password"
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        This key will be used for AI Powered Test Case Generation and Desk Checks.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setKeysDialog(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => {
                            localStorage.setItem('apiKey', apiKey);
                            setKeysDialog(false)
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
    </>
  );
};

export default Sidebar;
