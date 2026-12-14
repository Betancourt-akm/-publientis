import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axiosInstance from '../utils/axiosInstance';

export const DEFAULT_PLATFORM_FLAGS = {
  academicAndJobsEnabled: true,
  studentShowcaseEnabled: true,
  socialNetworkEnabled: false,
  marketplaceEnabled: false,
  updatedAt: null,
};

export const PlatformConfigContext = createContext({
  config: DEFAULT_PLATFORM_FLAGS,
  loading: true,
  error: null,
  isModuleEnabled: (flagName) => Boolean(DEFAULT_PLATFORM_FLAGS[flagName]),
  refreshConfig: async () => DEFAULT_PLATFORM_FLAGS,
  updateConfig: async () => ({ success: false }),
});

export const PlatformConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(DEFAULT_PLATFORM_FLAGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshConfig = useCallback(async () => {
    try {
      setError(null);
      const { data } = await axiosInstance.get('/api/platform/config');
      if (data?.success && data?.data) {
        const nextConfig = {
          ...DEFAULT_PLATFORM_FLAGS,
          ...data.data,
        };
        setConfig(nextConfig);
        return nextConfig;
      }
      return config;
    } catch (err) {
      setError(err?.response?.data?.message || 'No se pudo cargar la configuración de módulos.');
      return config;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  const updateConfig = useCallback(async (partialFlags) => {
    try {
      const { data } = await axiosInstance.put('/api/admin/platform/config', partialFlags);
      if (data?.success && data?.data) {
        const nextConfig = {
          ...DEFAULT_PLATFORM_FLAGS,
          ...data.data,
        };
        setConfig(nextConfig);
        return {
          success: true,
          message: data.message || 'Configuración guardada correctamente.',
          data: nextConfig,
        };
      }
      return {
        success: false,
        message: data?.message || 'No se pudo guardar la configuración.',
      };
    } catch (err) {
      return {
        success: false,
        message:
          err?.response?.data?.message ||
          'Error al guardar la configuración de módulos.',
      };
    }
  }, []);

  const isModuleEnabled = useCallback(
    (flagName) => {
      if (!flagName) return true;
      return Boolean(config[flagName]);
    },
    [config]
  );

  const value = useMemo(
    () => ({
      config,
      loading,
      error,
      isModuleEnabled,
      refreshConfig,
      updateConfig,
    }),
    [config, loading, error, isModuleEnabled, refreshConfig, updateConfig]
  );

  return (
    <PlatformConfigContext.Provider value={value}>
      {children}
    </PlatformConfigContext.Provider>
  );
};

export const usePlatformConfig = () => useContext(PlatformConfigContext);

export default PlatformConfigProvider;
