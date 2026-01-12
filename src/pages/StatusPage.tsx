import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { statusService } from '../services/statusService';
import type { StatusPageData } from '../types/status';

function getBarColor(uptime: number) {
  if (uptime >= 99) return 'bg-green-500';
  if (uptime >= 95) return 'bg-yellow-400';
  return 'bg-red-500';
}

export const StatusPage = () => {
  const { isDarkMode } = useTheme();
  const [statusData, setStatusData] = useState<StatusPageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [nextCheckTime, setNextCheckTime] = useState<Date | null>(null);

  useEffect(() => {
    loadStatusData();
    // 启动监控，每1分钟检查一次
    statusService.startMonitoring(60000);
    
    // 设置下次检查时间
    const now = new Date();
    const nextCheck = new Date(now.getTime() + 60000);
    setNextCheckTime(nextCheck);
    
    // 更新下次检查时间
    const timeInterval = setInterval(() => {
      const now = new Date();
      const nextCheck = new Date(now.getTime() + 60000);
      setNextCheckTime(nextCheck);
    }, 60000);

    return () => {
      statusService.stopMonitoring();
      clearInterval(timeInterval);
    };
  }, []);

  const loadStatusData = async () => {
    setIsLoading(true);
    try {
      const data = statusService.getStatusData();
      setStatusData(data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await statusService.checkApiHealth();
      const data = statusService.getStatusData();
      setStatusData(data);
      
      // 更新下次检查时间
      const now = new Date();
      const nextCheck = new Date(now.getTime() + 60000);
      setNextCheckTime(nextCheck);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (isLoading || !statusData) {
    return (
      <div className={`py-12 flex items-center justify-center ${
        isDarkMode 
          ? 'bg-bg-primary text-text-primary' 
          : 'bg-gradient-to-b from-gray-50 to-white heropattern-topography-gray-100 text-gray-900'
      }`}>
        <div className="text-center">
          <div className={`w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4 ${
          isDarkMode ? 'border-gray-500' : 'border-blue-500'
        }`}></div>
          <p className={isDarkMode ? 'text-text-secondary' : 'text-gray-600'}>加载状态信息...</p>
        </div>
      </div>
    );
  }

  const { currentStatus, uptime } = statusData;
  const barColor = getBarColor(uptime);
  const barBg = isDarkMode ? 'bg-surface-2' : 'bg-gray-200';
  const statusText = currentStatus.isHealthy ? '在线' : '离线';

  return (
    <div className={`${
      isDarkMode 
        ? 'bg-gradient-to-b from-slate-950 to-slate-900 heropattern-topography-gray-900 text-text-primary' 
        : 'bg-gradient-to-b from-gray-50 to-white heropattern-topography-gray-100 text-gray-900'
    }`}> 
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* 顶部标题与描述 */}
        <div className="mb-8 text-center">
          <h1 className={`text-3xl md:text-4xl font-medium mb-2 ${
          isDarkMode 
            ? 'text-white' 
            : 'text-gray-900'
        }`}>
            API 状态监控
          </h1>
          <p className={`text-base md:text-lg ${
            isDarkMode ? 'text-text-secondary' : 'text-gray-600'
          }`}>
            实时监控 PanSou API 服务可用性
          </p>
        </div>

        {/* 主卡片 */}
        <div className={`w-full max-w-3xl mx-auto rounded-3xl p-6 sm:p-8 border ${
          isDarkMode
            ? 'bg-surface-2/80 border-border-color shadow-2xl'
            : 'bg-white border-gray-200 shadow-sm shadow-black/5'
        }`}> 
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <div className={`text-lg font-medium mb-1 ${
                isDarkMode ? 'text-text-primary' : 'text-gray-900'
              }`}>
                PanSou API
              </div>
              <div className="mt-1">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                  currentStatus.isHealthy
                    ? isDarkMode
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : isDarkMode
                      ? 'bg-red-500/15 text-red-300 border border-red-500/20'
                      : 'bg-red-50 text-red-700 border border-red-100'
                }`}>{statusText}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className={`px-4 py-2 rounded-2xl font-medium transition-all duration-200 border ${
                  isRefreshing
                    ? isDarkMode 
                      ? 'bg-surface-2 text-text-secondary cursor-not-allowed border-border-color' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200'
                    : isDarkMode 
                      ? 'bg-accent-color hover:bg-accent-hover text-white border-transparent' 
                      : 'bg-gray-900 hover:bg-gray-800 text-white border-transparent shadow-sm shadow-black/10'
                }`}
              >
                {isRefreshing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block mr-2"></div>
                    刷新中...
                  </>
                ) : (
                  <>刷新</>
                )}
              </button>
              <div className={`text-xs ${
                isDarkMode ? 'text-text-secondary' : 'text-gray-400'
              }`}>
                上次检查：{currentStatus.lastChecked.toLocaleString('zh-CN')}
              </div>
            </div>
          </div>

          {/* 进度条与百分比 */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${
                isDarkMode ? 'text-text-secondary' : 'text-gray-600'
              }`}>
                可用率
              </span>
              <span className={`text-sm font-medium ${
                isDarkMode ? 'text-text-primary' : 'text-gray-900'
              }`}>
                {uptime.toFixed(2)}%
              </span>
            </div>
            <div className={`w-full h-2.5 rounded-full ${barBg} overflow-hidden`}>
              <div
                className={`h-2.5 rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${uptime}%` }}
              ></div>
            </div>
          </div>

          {/* 响应时间与错误 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-6">
            <div className={`text-sm ${
              isDarkMode ? 'text-text-secondary' : 'text-gray-600'
            }`}>
              响应时间：<span className={`${
                isDarkMode ? 'text-text-primary' : 'text-gray-900'
              }`}>
                {currentStatus.responseTime} ms
              </span>
            </div>
            {currentStatus.error && (
              <div className={`text-sm ${isDarkMode ? 'text-red-300' : 'text-red-600'}`}>{currentStatus.error}</div>
            )}
          </div>

          {/* 监控状态 */}
          <div className={`mt-6 pt-4 border-t ${
            isDarkMode ? 'border-border-color' : 'border-gray-200'
          }`}>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className={isDarkMode ? 'text-text-secondary' : 'text-gray-600'}>
                  自动监控已启用
                </span>
              </div>
              <div className={isDarkMode ? 'text-text-secondary' : 'text-gray-500'}>
                检查间隔：1分钟
              </div>
            </div>
            {nextCheckTime && (
              <div className={`text-xs mt-1 ${
                isDarkMode ? 'text-text-secondary' : 'text-gray-400'
              }`}>
                下次检查：{nextCheckTime.toLocaleString('zh-CN')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}; 