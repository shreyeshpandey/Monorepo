import { useEffect, useState } from 'react';
import axios from 'axios';
import { getAuthHeader } from '../utils';

export function useAzureDevOpsImageBlob(src: string) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let url: string | null = null;
    setLoading(true);
    setError(null);
    setBlobUrl(null);

    async function fetchImage() {
      try {
        const authHeader = getAuthHeader();
        let imageUrl = src;
        if (src.includes('/_apis/wit/attachments/') && !src.includes('api-version=')) {
          imageUrl = src + (src.includes('?') ? '&' : '?') + 'api-version=7.1';
        }
        const response = await axios.get(imageUrl, {
          headers: { Authorization: `Basic ${authHeader}`, 'Accept': 'image/*,*/*' },
          responseType: 'blob',
          timeout: 30000,
        });
        const blob = new Blob([response.data], { type: response.headers['content-type'] || 'image/png' });
        url = URL.createObjectURL(blob);
        if (isMounted) {
          setBlobUrl(url);
          setLoading(false);
        }
      } catch {
        if (isMounted) {
          setError('Image could not be loaded');
          setLoading(false);
        }
      }
    }
    fetchImage();
    return () => {
      isMounted = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  return { blobUrl, loading, error };
}
