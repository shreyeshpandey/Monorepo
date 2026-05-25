import React from 'react';
import { useAzureDevOpsImageBlob } from '../hooks/useAzureDevOpsImageBlob';

export const AzureDevOpsImage: React.FC<{ src: string }> = ({ src }) => {
  const { blobUrl, loading, error } = useAzureDevOpsImageBlob(src);

  if (loading) return <div>Loading Azure DevOps image...</div>;
  if (error) return <div style={{ color: '#856404' }}>⚠️ Image could not be loaded</div>;
  if (!blobUrl) return null;

  return (
    <img
      src={blobUrl}
      alt="Azure DevOps"
      style={{
        maxWidth: '100%',
        height: 'auto',
        borderRadius: 4,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        margin: '10px 0',
        display: 'block',
      }}
    />
  );
};
