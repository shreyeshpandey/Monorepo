"use client";

import { useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, Modal } from '@mui/material';
import styles from './Dashboard.module.scss';
import {
  NewLabelOutlined,
  SmartToyOutlined,
  PlayCircleOutline
} from '@mui/icons-material';
import TestCaseGenerator from '../components/test-case-generator/TestCaseGenerator';  
import FeatureExplorer from '../components/feature-explorer/FeatureExplorer';
import DeskCheck from '../components/desk-check/DeskCheck';

const Dashboard = () => {
  const [activeComponent, setActiveComponent] = useState<'desk-check' | 'test-case' | 'feature-explorer' | null>(null);
  const [testGeneratorInitialData, setTestGeneratorInitialData] = useState<{
    areaPath?: string;
    sprint?: string;
    stories?: Array<{
      id: string;
      title: string;
      description: string;
    }>;
  } | undefined>(undefined);

  const handleOpen = (component: 'test-case' | 'desk-check' | 'feature-explorer') => {
    setActiveComponent(component);
    // Clear any previous navigation data when opening manually
    if (component === 'test-case') {
      setTestGeneratorInitialData(undefined);
    }
  };
  
  const handleClose = () => {
    setActiveComponent(null);
    setTestGeneratorInitialData(undefined);
  };
  
  const handleNavigateToTestGenerator = (data: {
    areaPath: string;
    sprint: string;
    stories: Array<{
      id: string;
      title: string;
      description: string;
    }>;
  }) => {
    console.log('Handling navigation with data:', data);
    setTestGeneratorInitialData(data);
    setActiveComponent('test-case');
  };

  return (
    <>
      <Box className={styles.container}>
        <Grid container spacing={2}>
          <Grid size={{xs: 12}}>
            <Card className={styles.pageTitleCard}>
              <CardContent>
                <Typography variant="h5" className={styles.pageTitle}>Hello, User 👋</Typography>
                <Typography variant="body2" className={styles.pageSubtitle}>Welcome back to your dashboard</Typography>
                <Grid container spacing={3}>
                  {[
                    { icon: <SmartToyOutlined />, title: "AI Powered Test Case Generation", action: () => handleOpen('test-case') },
                    { icon: <NewLabelOutlined />, title: "Desk Check", action: () => handleOpen('desk-check') },
                  ].map((item, index) => (
                    <Grid key={index} size={{xs: 12, sm: 6, md: 4, lg: 6}}>
                      <Card className={styles.pageMenu} onClick={item.action}>
                        <div className={styles.pageMenuContent}>
                          <div className={styles.pageTitleIcon}>{item.icon}</div>
                          <CardContent className={styles.pageMenuText}>{item.title}</CardContent>
                        </div>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* {["Live Test", "Test Case", "Grouping Failure"].map((item) => (
            <Grid size={{xs:12, sm:6, md:4}} key={item}>
              <Card className={styles.infoCard}>
                <CardContent>
                  <Typography variant="h6">{item}</Typography>
                  <Typography variant="body2">Some quick info here.</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {["Program Dashboard", "Release Trend - Product", "Release Trend - Test Case"].map((item) => (
            <Grid size={{xs:12, sm:6, md:4}} key={item}>
              <Card className={styles.infoCard}>
                <CardContent>
                  <Typography variant="h6">{item}</Typography>
                  <Typography variant="body2">.</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))} */}
        </Grid>
      </Box>
      
      {/* Modals */}
      {activeComponent === 'desk-check' && (
        <Modal open={true} onClose={handleClose}>
          <DeskCheck 
            handleClose={handleClose}
            handleNavigateToTestGenerator={handleNavigateToTestGenerator}
          />
        </Modal>
      )}
      
      {activeComponent === 'test-case' && (
        <Modal open={true} onClose={handleClose}>
          <TestCaseGenerator 
            handleClose={handleClose}
            initialData={testGeneratorInitialData}
          />
        </Modal>
      )}

      {activeComponent === 'feature-explorer' && (
        <Modal open={true} onClose={handleClose}>
          <FeatureExplorer 
            handleClose={handleClose}
            onGenerateTestCases={(data) => {
              setTestGeneratorInitialData({
                areaPath: data.areaPath,
                sprint: data.sprint,
                stories: data.stories
              });
              setActiveComponent('test-case');
            }}
            onDeskCheck={() => {
              // Navigate to desk check with feature data
              setActiveComponent('desk-check');
            }}
          />
        </Modal>
      )}
    </>
  );
};

export default Dashboard;
