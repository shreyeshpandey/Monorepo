import React, { useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import styles from './CollapsibleSection.module.scss';

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, children, defaultExpanded = true }) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className={styles.section}>
      <button
        className={styles.header}
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span>{title}</span>
        <span className={styles.icon}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </span>
      </button>
      {expanded && <div className={styles.content}>{children}</div>}
    </div>
  );
};

export default CollapsibleSection;
