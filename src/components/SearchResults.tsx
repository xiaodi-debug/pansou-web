import { useMemo } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ResultCard } from './ResultCard';
import type { SearchResult } from '../types/api';

interface SearchResultsProps {
  results: SearchResult[];
  totalResults: number;
  allResults: SearchResult[];
  selectedType: string;
  onTypeSelect: (type: string) => void;
  otherTypes: string[];
  showOtherTypes: boolean;
}

export const SearchResults = ({ 
  results, 
  totalResults, 
  allResults, 
  selectedType, 
  onTypeSelect, 
  otherTypes,
  showOtherTypes
}: SearchResultsProps) => {
  const { isDarkMode } = useTheme();

  const displayResults = useMemo(() => {
    return results.filter(result =>
      result.links.some(link => ['aliyun', 'baidu', 'quark'].includes(link.type))
    );
  }, [results]);

  // 生成筛选项
  const typeOptions = useMemo(() => {
    return [
      { value: 'all', label: '全部网盘' },
      { value: 'baidu', label: '百度网盘' },
      { value: 'aliyun', label: '阿里网盘' },
      { value: 'quark', label: '夸克网盘' }
    ];
  }, []);

  const getTypeCount = (type: string) => {
    if (type === 'all') return totalResults;
    if (type === 'other') {
      return allResults.filter(result => 
        result.links.some(link => otherTypes.includes(link.type))
      ).length;
    }
    return allResults.filter(result => 
      result.links.some(link => link.type === type)
    ).length;
  };

  // 处理筛选类型选择
  const handleTypeSelect = (type: string) => {
    onTypeSelect(type);
  };

  // 获取网盘类型显示名称
  function getTypeDisplayName(type: string): string {
    const nameMap: Record<string, string> = {
      'aliyun': '阿里云盘',
      'baidu': '百度网盘',
      'quark': '夸克网盘',
      'tianyi': '天翼云盘',
      'uc': 'UC网盘',
      'mobile': '移动云盘',
      '115': '115网盘',
      'pikpak': 'PikPak',
      'xunlei': '迅雷网盘',
      '123': '123网盘',
      'magnet': '磁力链接',
      'ed2k': '电驴链接',
      'lanzou': '蓝奏云',
      'weiyun': '微云'
    };
    return nameMap[type] || type;
  }

  return (
    <div className="space-y-6">
      {/* 结果统计和筛选 */}
      <div className="space-y-4">
        {/* 结果统计 */}
        <div className="flex items-center gap-4">
          <h2 className={`text-xl font-bold ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            搜索结果
          </h2>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            isDarkMode 
              ? 'bg-accent-color/20 text-accent-color border border-accent-color/30' 
              : 'bg-gray-100 text-gray-700'
          }`}>
            共 {totalResults} 个结果
          </span>
        </div>

        {/* 网盘类型筛选 */}
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${
            isDarkMode ? 'text-text-secondary' : 'text-gray-600'
          }`}>
            筛选：
          </span>
          <div
            className={`flex flex-nowrap max-w-4xl p-1 rounded-2xl border ${
              isDarkMode
                ? 'bg-gray-900/20 border-gray-800'
                : 'bg-white border-gray-200'
            }`}
          >
            {typeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleTypeSelect(option.value)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap focus:outline-none ${
                  selectedType === option.value
                    ? isDarkMode
                      ? 'bg-accent-color text-white shadow-sm shadow-black/20'
                      : 'bg-blue-500 text-white shadow-sm shadow-blue-500/25'
                    : isDarkMode
                      ? 'text-text-secondary hover:bg-gray-900/30'
                      : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {option.label}
                <span
                  className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                    selectedType === option.value
                      ? 'bg-white/20 text-white'
                      : isDarkMode
                        ? 'bg-gray-800 text-gray-300'
                        : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {getTypeCount(option.value)}
                </span>
              </button>
            ))}
          </div>

          {otherTypes.length > 0 && (
            <div className="relative">
              <select
                value={selectedType}
                onChange={(e) => handleTypeSelect(e.target.value)}
                className={`h-[38px] pl-3 pr-9 rounded-xl border text-sm font-medium outline-none transition-colors appearance-none ${
                  isDarkMode
                    ? 'bg-gray-900/20 border-gray-800 text-text-secondary hover:border-gray-700 focus:border-gray-700'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 focus:border-gray-300'
                }`}
              >
                <option value="all">{showOtherTypes ? '其他网盘（展开）...' : '其他网盘...'}</option>
                {otherTypes.map(type => (
                  <option key={type} value={type}>
                    {getTypeDisplayName(type)}（{getTypeCount(type)}）
                  </option>
                ))}
              </select>

              <svg
                className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 ${
                  isDarkMode ? 'text-gray-500' : 'text-gray-400'
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* 搜索结果列表 */}
      {displayResults.length > 0 ? (
        <div className="space-y-4">
          {displayResults.map((result, index) => (
            <div
              key={`${result.unique_id}-${index}`}
              className={`animate-fade-in rounded-2xl border overflow-hidden ${
                isDarkMode
                  ? 'border-gray-800 bg-gray-900/20'
                  : 'border-gray-200 bg-white'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <ResultCard result={result} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
          }`}>
            <svg className={`w-8 h-8 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33" />
            </svg>
          </div>
          <p className={`text-lg font-medium mb-2 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            没有找到相关结果
          </p>
          <p className={`text-sm ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            尝试使用其他关键词或检查筛选条件
          </p>
        </div>
      )}
    </div>
  );
}; 