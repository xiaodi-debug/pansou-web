import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { SearchBox } from './components/SearchBox';
import { SearchResults } from './components/SearchResults';
import { ErrorMessage } from './components/ErrorMessage';
import { LoadingState } from './components/LoadingState';
import { EmptyState } from './components/EmptyState';
import { StatusPage } from './pages/StatusPage';
import { ConfigPage } from './pages/ConfigPage';
import { useState, useMemo } from 'react';
import { Toaster } from 'sonner';
import Select from 'react-select';
import type { GroupBase, SingleValue, StylesConfig } from 'react-select';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { searchPanSouGet } from './services/pansouApi';
import { handleApiError, getErrorMessage } from './utils/errorHandler';
import type { SearchResult } from './types/api';

type PageSizeOption = {
  value: number;
  label: string;
};

const Navigation = () => {
  const { isDarkMode } = useTheme();
  const location = useLocation();
  const isStatusPage = location.pathname === '/status';
  const isConfigPage = location.pathname === '/config';

  return (
    <nav className={`border-b sticky top-0 z-50 ${
      isDarkMode ? 'border-border-color bg-bg-primary/80' : 'border-gray-200 bg-white/80'
    } backdrop-blur-lg`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl p-[1px] bg-gradient-to-br from-fuchsia-500 via-sky-500 to-emerald-400 shadow-sm shadow-black/20">
                <div className={`relative w-full h-full rounded-2xl overflow-hidden flex items-center justify-center border ${
                  isDarkMode
                    ? 'bg-surface-2/80 border-border-color'
                    : 'bg-white border-gray-200'
                }`}>
                  <div className={`absolute inset-0 ${
                    isDarkMode
                      ? 'heropattern-topography-gray-800 opacity-60'
                      : 'heropattern-topography-gray-200 opacity-70'
                  }`} />
                  <div className={`absolute inset-0 ${
                    isDarkMode
                      ? 'bg-gradient-to-br from-white/10 via-transparent to-transparent'
                      : 'bg-gradient-to-br from-white/60 via-transparent to-transparent'
                  }`} />
                  <span className={`relative ${isDarkMode ? 'text-white/90' : 'text-gray-900'}`}>
                    <Sparkles size={18} />
                  </span>
                </div>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-medium leading-tight">PanSou</h1>
                <p className={`hidden sm:block text-[13px] leading-tight ${isDarkMode ? 'text-text-secondary' : 'text-gray-500'}`}>
                  网盘资源搜索 · API 状态监控
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center justify-start">
            <div className="flex items-center gap-6">
              <Link
                to="/"
                className={`relative py-2 text-sm font-medium transition-colors ${
                  !isStatusPage && !isConfigPage
                    ? isDarkMode
                      ? 'text-text-primary'
                      : 'text-gray-900'
                    : isDarkMode
                      ? 'text-text-secondary hover:text-text-primary'
                      : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                搜索
                {!isStatusPage && !isConfigPage && (
                  <span
                    className={`absolute left-0 -bottom-1 h-0.5 w-full rounded-full ${
                      isDarkMode ? 'bg-accent-color' : 'bg-blue-500'
                    }`}
                  />
                )}
              </Link>

              <Link
                to="/status"
                className={`relative py-2 text-sm font-medium transition-colors ${
                  isStatusPage
                    ? isDarkMode
                      ? 'text-text-primary'
                      : 'text-gray-900'
                    : isDarkMode
                      ? 'text-text-secondary hover:text-text-primary'
                      : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                状态监控
                {isStatusPage && (
                  <span
                    className={`absolute left-0 -bottom-1 h-0.5 w-full rounded-full ${
                      isDarkMode ? 'bg-accent-color' : 'bg-blue-500'
                    }`}
                  />
                )}
              </Link>

              <Link
                to="/config"
                className={`relative py-2 text-sm font-medium transition-colors ${
                  isConfigPage
                    ? isDarkMode
                      ? 'text-text-primary'
                      : 'text-gray-900'
                    : isDarkMode
                      ? 'text-text-secondary hover:text-text-primary'
                      : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                配置
                {isConfigPage && (
                  <span
                    className={`absolute left-0 -bottom-1 h-0.5 w-full rounded-full ${
                      isDarkMode ? 'bg-accent-color' : 'bg-blue-500'
                    }`}
                  />
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const FloatingThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleTheme();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={toggleTheme}
      onKeyDown={handleKeyDown}
      className={`fixed right-5 bottom-5 z-50 h-12 w-12 rounded-full border backdrop-blur-md transition-all duration-200 shadow-lg flex items-center justify-center ${
        isDarkMode
          ? 'border-border-color bg-surface-2/80 text-yellow-400 hover:bg-surface-3'
          : 'border-gray-200 bg-white/90 text-gray-700 hover:bg-gray-50'
      }`}
      title={isDarkMode ? '切换到亮色模式' : '切换到暗色模式'}
      aria-label={isDarkMode ? '切换到亮色模式' : '切换到暗色模式'}
    >
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </div>
  );
};

const SearchPage = () => {
  const { isDarkMode } = useTheme();
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showOtherTypes, setShowOtherTypes] = useState(false);

  // 动态提取所有出现过的网盘类型
  const allTypes = useMemo(() => {
    const typeSet = new Set<string>();
    searchResults.forEach(result => {
      result.links.forEach(link => {
        if (link.type) typeSet.add(link.type);
      });
    });
    return Array.from(typeSet).sort();
  }, [searchResults]);

  // 其他类型
  const otherTypes = useMemo(() => {
    const MAIN_TYPES = ['aliyun', 'baidu', 'quark'];
    return allTypes.filter(type => !MAIN_TYPES.includes(type));
  }, [allTypes]);

  // 根据筛选条件过滤结果
  const filteredResults = useMemo(() => {
    if (selectedType === 'all') return searchResults;
    if (selectedType === 'other') {
      return searchResults.filter(result => 
        result.links.some(link => otherTypes.includes(link.type))
      );
    }
    return searchResults.filter(result => 
      result.links.some(link => link.type === selectedType)
    );
  }, [searchResults, selectedType, otherTypes]);

  // 分页处理
  const totalPages = Math.ceil(filteredResults.length / pageSize);
  const pagedResults = filteredResults.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setError(null);
      setCurrentPage(1);
      setSelectedType('all');
      setShowOtherTypes(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentPage(1);
    setSelectedType('all');
    setShowOtherTypes(false);

    try {
      const response = await searchPanSouGet(query.trim(), {
        res: 'results',
        src: 'all',
      });

      if (response.code === 0 && response.data) {
        let results = response.data.results || [];
        // 按时间降序排序
        results = results
          .slice()
          .sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());
        setSearchResults(results);
      } else {
        throw new Error(response.message || '搜索失败');
      }
    } catch (err) {
      const appError = handleApiError(err);
      setError(getErrorMessage(appError));
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理筛选类型选择
  const handleTypeSelect = (type: string) => {
    const MAIN_TYPES = ['all', 'baidu', 'aliyun', 'quark'];
    
    if (type === 'other') {
      setShowOtherTypes(true);
      setSelectedType('other');
    } else if (MAIN_TYPES.includes(type)) {
      // 选择主要网盘类型时，隐藏其他网盘类型
      setShowOtherTypes(false);
      setSelectedType(type);
    } else {
      // 选择具体的其他网盘类型时，保持其他网盘类型可见
      setShowOtherTypes(true);
      setSelectedType(type);
    }
    
    setCurrentPage(1); // 重置到第一页
  };

  // 分页大小选择器
  const PageSizeSelector = () => {
    const options: PageSizeOption[] = [
      { value: 10, label: '10条' },
      { value: 20, label: '20条' },
      { value: 50, label: '50条' },
      { value: 100, label: '100条' },
    ];

    const selected = options.find(o => o.value === pageSize) || options[1];

    const styles: StylesConfig<PageSizeOption, false, GroupBase<PageSizeOption>> = {
      control: (base, state) => ({
        ...base,
        minHeight: 36,
        borderRadius: 14,
        borderColor: isDarkMode ? '#38383a' : state.isFocused ? '#cbd5e1' : '#e5e7eb',
        backgroundColor: isDarkMode ? 'rgba(44,44,46,0.8)' : '#ffffff',
        boxShadow: state.isFocused
          ? isDarkMode
            ? '0 0 0 3px rgba(10,132,255,0.25)'
            : '0 0 0 3px rgba(59,130,246,0.10)'
          : '0 1px 2px rgba(0,0,0,0.05)',
        ':hover': {
          borderColor: isDarkMode ? '#4a4a4c' : '#d1d5db',
        },
      }),
      valueContainer: (base) => ({
        ...base,
        paddingLeft: 10,
        paddingRight: 6,
      }),
      indicatorsContainer: (base) => ({
        ...base,
        paddingRight: 6,
      }),
      dropdownIndicator: (base) => ({
        ...base,
        color: isDarkMode ? '#9ca3af' : '#9ca3af',
        ':hover': { color: isDarkMode ? '#d1d5db' : '#6b7280' },
      }),
      indicatorSeparator: () => ({ display: 'none' }),
      menu: (base) => ({
        ...base,
        borderRadius: 14,
        overflow: 'hidden',
        backgroundColor: isDarkMode ? 'rgba(28,28,30,0.98)' : '#ffffff',
        boxShadow: isDarkMode
          ? '0 12px 40px rgba(0,0,0,0.45)'
          : '0 12px 40px rgba(15,23,42,0.12)',
      }),
      menuList: (base) => ({
        ...base,
        paddingTop: 6,
        paddingBottom: 6,
      }),
      option: (base, state) => ({
        ...base,
        padding: '8px 10px',
        fontSize: 13,
        color: isDarkMode ? '#ebebf5' : '#111827',
        backgroundColor: state.isSelected
          ? isDarkMode
            ? 'rgba(10,132,255,0.25)'
            : 'rgba(59,130,246,0.10)'
          : state.isFocused
            ? isDarkMode
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(15,23,42,0.04)'
            : 'transparent',
        ':active': {
          backgroundColor: state.isSelected
            ? isDarkMode
              ? 'rgba(10,132,255,0.30)'
              : 'rgba(59,130,246,0.14)'
            : isDarkMode
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(15,23,42,0.06)',
        },
      }),
      singleValue: (base) => ({
        ...base,
        color: isDarkMode ? '#ebebf5' : '#111827',
        fontSize: 13,
      }),
      placeholder: (base) => ({
        ...base,
        color: isDarkMode ? '#9ca3af' : '#9ca3af',
        fontSize: 13,
      }),
      input: (base) => ({
        ...base,
        color: isDarkMode ? '#ebebf5' : '#111827',
      }),
    };

    return (
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <span className={`text-sm ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
          每页显示：
        </span>
        <div className="w-full sm:w-[120px]">
          <Select
            instanceId="pansou-page-size"
            isSearchable={false}
            menuPlacement="top"
            menuPosition="fixed"
            options={options}
            value={selected}
            onChange={(opt: SingleValue<PageSizeOption>) => {
              if (!opt) return;
              setPageSize(opt.value);
              setCurrentPage(1);
            }}
            styles={styles}
          />
        </div>
      </div>
    );
  };

  // 分页控件
  const Pagination = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const maxVisible = 7;
      
      if (totalPages <= maxVisible) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 4) {
          for (let i = 1; i <= 5; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 3) {
          pages.push(1);
          pages.push('...');
          for (let i = totalPages - 4; i <= totalPages; i++) {
            pages.push(i);
          }
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(totalPages);
        }
      }
      
      return pages;
    };

    return (
      <div className="mt-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <PageSizeSelector />

          <div className="flex items-center gap-2">
            <button
              className={`px-3 py-1.5 rounded-xl border text-sm transition-all duration-200 ${
                currentPage === 1
                  ? 'opacity-50 cursor-not-allowed'
                  : isDarkMode 
                    ? 'border-border-color text-text-secondary hover:bg-surface-2' 
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-sm shadow-black/5'
              }`}
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              上一页
            </button>

            <div className="flex-1 min-w-0 overflow-x-auto scrollbar-hide">
              <div className="flex items-center justify-center gap-2 px-1">
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    className={`px-3 py-1.5 rounded-xl border text-sm transition-all duration-200 whitespace-nowrap ${
                      page === '...'
                        ? isDarkMode ? 'text-gray-400' : 'text-gray-500'
                        : page === currentPage
                          ? isDarkMode 
                            ? 'bg-accent-color text-white border-accent-color shadow-lg'
                            : 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/25'
                          : isDarkMode 
                            ? 'border-border-color text-text-secondary hover:bg-surface-2' 
                            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-sm shadow-black/5'
                    }`}
                    disabled={page === '...'}
                    onClick={() => typeof page === 'number' && setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
            </div>

            <button
              className={`px-3 py-1.5 rounded-xl border text-sm transition-all duration-200 ${
                currentPage === totalPages
                  ? 'opacity-50 cursor-not-allowed'
                  : isDarkMode 
                    ? 'border-border-color text-text-secondary hover:bg-surface-2' 
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-sm shadow-black/5'
              }`}
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              下一页
            </button>
          </div>
        </div>

        <div className={`text-sm text-center sm:text-right ${isDarkMode ? 'text-text-secondary' : 'text-gray-600'}`}>
          第 {currentPage} 页，共 {totalPages} 页
        </div>
      </div>
    );
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="space-y-6">
        <SearchBox onSearch={handleSearch} />
          
        {error && <ErrorMessage message={error} />}
          
        {isLoading && (
          <LoadingState message="搜索中..." />
        )}
          
        {!isLoading && pagedResults.length > 0 && (
          <>
            <SearchResults 
              results={pagedResults} 
              totalResults={searchResults.length} 
              allResults={searchResults}
              selectedType={selectedType}
              onTypeSelect={handleTypeSelect}
              otherTypes={otherTypes}
              showOtherTypes={showOtherTypes}
            />
            <Pagination />
          </>
        )}
          
        {!isLoading && !error && searchResults.length === 0 && (
          <EmptyState 
            title="输入关键词开始搜索"
            description="支持搜索阿里云盘、百度网盘、夸克网盘等资源"
          />
        )}
      </div>
    </main>
  );
};

const AppContent = () => {
  const { isDarkMode } = useTheme();

  return (
    <>
      <Toaster
        theme={isDarkMode ? 'dark' : 'light'}
        position="top-right"
        richColors
        closeButton
      />
      <div className={`min-h-screen transition-colors duration-300 ${
        isDarkMode
          ? 'bg-gradient-to-b from-slate-950 to-slate-900 heropattern-topography-gray-900 text-text-primary'
          : 'bg-gradient-to-b from-gray-50 to-white heropattern-topography-gray-100 text-gray-900'
      }`}>
        <Router>
          <Navigation />
          <Routes>
            <Route path="/" element={<SearchPage />} />
            <Route path="/status" element={<StatusPage />} />
            <Route path="/config" element={<ConfigPage />} />
          </Routes>
        </Router>
      </div>
      <FloatingThemeToggle />
    </>
  );
};

export const App = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};
