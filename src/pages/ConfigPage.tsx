import { useEffect, useMemo, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { getHealthConfig, refreshHealthConfig, type HealthResponse } from '../services/pansouApi';
import { toast } from 'sonner';

type TabKey = 'channels' | 'plugins' | 'about';

export const ConfigPage = () => {
  const { isDarkMode } = useTheme();
  const [data, setData] = useState<HealthResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('channels');
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
  const [selectedPlugins, setSelectedPlugins] = useState<Set<string>>(new Set());

  const copyText = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.top = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      toast.success('已复制');
    } catch {
      toast.error('复制失败');
    }
  };

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await getHealthConfig();
      setData(res);
      setSelectedChannels(new Set(res?.channels || []));
      setSelectedPlugins(new Set(res?.plugins || []));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await refreshHealthConfig();
      setData(res);
      setSelectedChannels(new Set(res?.channels || []));
      setSelectedPlugins(new Set(res?.plugins || []));
      toast.success('已刷新');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const channels = useMemo(() => data?.channels || [], [data]);
  const plugins = useMemo(() => data?.plugins || [], [data]);
  const jsonText = JSON.stringify(data, null, 2);

  const currentItems = useMemo(() => {
    if (activeTab === 'channels') return channels;
    if (activeTab === 'plugins') return plugins;
    return [];
  }, [activeTab, channels, plugins]);

  const currentSelected = useMemo(() => {
    if (activeTab === 'channels') return selectedChannels;
    if (activeTab === 'plugins') return selectedPlugins;
    return new Set<string>();
  }, [activeTab, selectedChannels, selectedPlugins]);

  const selectedCount = currentSelected.size;
  const totalCount = currentItems.length;

  const toggleItem = (value: string) => {
    if (activeTab === 'channels') {
      setSelectedChannels(prev => {
        const next = new Set(prev);
        if (next.has(value)) next.delete(value);
        else next.add(value);
        return next;
      });
      return;
    }
    if (activeTab === 'plugins') {
      setSelectedPlugins(prev => {
        const next = new Set(prev);
        if (next.has(value)) next.delete(value);
        else next.add(value);
        return next;
      });
    }
  };

  const selectAll = () => {
    if (activeTab === 'channels') setSelectedChannels(new Set(channels));
    if (activeTab === 'plugins') setSelectedPlugins(new Set(plugins));
  };

  const clearAll = () => {
    if (activeTab === 'channels') setSelectedChannels(new Set());
    if (activeTab === 'plugins') setSelectedPlugins(new Set());
  };

  const copySelected = async () => {
    await copyText(Array.from(currentSelected).join(','));
  };

  const panelClass = `rounded-3xl border ${
    isDarkMode
      ? 'bg-surface-2/80 border-border-color shadow-2xl'
      : 'bg-white border-gray-200 shadow-sm shadow-black/5'
  }`;

  const badgeClass = `inline-flex items-center justify-center min-w-7 h-5 px-2 rounded-full text-xs border ${
    isDarkMode
      ? 'bg-surface-2 text-text-secondary border-border-color'
      : 'bg-white text-gray-600 border-gray-200'
  }`;

  const tabButtonClass = (active: boolean) => `w-full h-10 rounded-2xl border text-sm transition-colors flex items-center justify-center gap-2 ${
    active
      ? isDarkMode
        ? 'bg-surface-3 border-border-color text-text-primary'
        : 'bg-gray-50 border-gray-200 text-gray-900'
      : isDarkMode
        ? 'bg-surface-2/60 border-border-color text-text-secondary hover:text-text-primary'
        : 'bg-white border-gray-200 text-gray-600 hover:text-gray-900'
  }`;

  const actionBtnClass = (variant: 'primary' | 'default') => `h-9 px-3.5 rounded-2xl border text-sm transition-colors ${
    variant === 'primary'
      ? isDarkMode
        ? 'bg-accent-color border-transparent text-white hover:bg-accent-hover'
        : 'bg-gray-900 border-transparent text-white hover:bg-gray-800 shadow-sm shadow-black/10'
      : isDarkMode
        ? 'bg-surface-2/70 border-border-color text-text-primary hover:bg-surface-3'
        : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'
  }`;

  if (isLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className={`text-center text-sm ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
          加载配置中...
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            className={tabButtonClass(activeTab === 'channels')}
            onClick={() => setActiveTab('channels')}
          >
            TG 频道
            <span className={badgeClass}>{data?.channels_count ?? channels.length}</span>
          </button>
          <button
            type="button"
            className={tabButtonClass(activeTab === 'plugins')}
            onClick={() => setActiveTab('plugins')}
          >
            搜索插件
            <span className={badgeClass}>{data?.plugin_count ?? plugins.length}</span>
          </button>
          <button
            type="button"
            className={tabButtonClass(activeTab === 'about')}
            onClick={() => setActiveTab('about')}
          >
            配置来源
            <span className={badgeClass}>/health</span>
          </button>
        </div>

        <div className={`${panelClass} overflow-hidden`}>
          <div className={`px-5 py-4 border-b ${isDarkMode ? 'border-border-color' : 'border-gray-200'}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="text-sm">
                  {activeTab === 'channels' ? 'TG 频道配置' : activeTab === 'plugins' ? '搜索插件配置' : '配置说明'}
                </div>
                {activeTab !== 'about' && (
                  <div className={`text-xs ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
                    已选 {selectedCount} / {totalCount}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className={actionBtnClass('default')} onClick={handleRefresh} disabled={isRefreshing}>
                  {isRefreshing ? '刷新中...' : '刷新'}
                </button>
                <button type="button" className={actionBtnClass('default')} onClick={() => copyText(jsonText)}>
                  复制 JSON
                </button>
                {activeTab !== 'about' && (
                  <>
                    <button type="button" className={actionBtnClass('default')} onClick={selectAll}>
                      全选
                    </button>
                    <button type="button" className={actionBtnClass('default')} onClick={clearAll}>
                      取消全选
                    </button>
                    <button type="button" className={actionBtnClass('primary')} onClick={copySelected}>
                      复制选中
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {activeTab === 'about' ? (
            <div className="p-6 space-y-3">
              <div className={`text-sm ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
                当前页面展示的数据来自：<span className={isDarkMode ? 'text-text-primary' : 'text-gray-900'}>/api/health</span>
              </div>
              <div className={`text-sm ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
                说明：本页面的勾选仅用于筛选/复制导出，不会写回服务器。
              </div>
              <pre
                className={`text-xs leading-5 overflow-auto max-h-[420px] rounded-2xl p-4 border ${
                  isDarkMode
                    ? 'bg-bg-primary/40 border-border-color text-text-secondary'
                    : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}
              >
                {jsonText}
              </pre>
            </div>
          ) : (
            <div className="p-5">
              {!data ? (
                <div className={`text-sm ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
                  无法获取配置数据
                </div>
              ) : (
                <div className="max-h-[520px] overflow-auto pr-1">
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    {currentItems.map((item) => {
                      const checked = currentSelected.has(item);
                      return (
                        <label
                          key={item}
                          className={`group rounded-2xl border p-3 cursor-pointer transition-colors ${
                            checked
                              ? isDarkMode
                                ? 'border-accent-color/60 bg-accent-color/10'
                                : 'border-blue-500/40 bg-blue-50'
                              : isDarkMode
                                ? 'border-border-color bg-surface-2/50 hover:bg-surface-2/80'
                                : 'border-gray-200 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className={`text-xs ${isDarkMode ? 'text-text-primary' : 'text-gray-900'} truncate`} title={item}>
                              {item}
                            </div>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleItem(item)}
                              className="mt-0.5 h-4 w-4"
                            />
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
