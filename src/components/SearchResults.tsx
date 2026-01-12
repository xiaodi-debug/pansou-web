import { useMemo } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ResultCard } from './ResultCard';
import Select from 'react-select';
import type { GroupBase, SingleValue, StylesConfig } from 'react-select';
import type { SearchResult } from '../types/api';

type FilterOption = {
  value: string;
  label: string;
};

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

  const filterOptions: FilterOption[] = (() => {
    const options: FilterOption[] = [
      { value: 'all', label: `全部网盘（${getTypeCount('all')}）` },
      { value: 'baidu', label: `百度网盘（${getTypeCount('baidu')}）` },
      { value: 'aliyun', label: `阿里网盘（${getTypeCount('aliyun')}）` },
      { value: 'quark', label: `夸克网盘（${getTypeCount('quark')}）` },
    ];
    if (otherTypes.length > 0) {
      options.push({ value: 'other', label: `其他网盘（${getTypeCount('other')}）` });
      if (showOtherTypes) {
        otherTypes.forEach(type => {
          options.push({ value: type, label: `${getTypeDisplayName(type)}（${getTypeCount(type)}）` });
        });
      }
    }
    return options;
  })();

  const groupedFilterOptions = useMemo<Array<GroupBase<FilterOption>>>(() => {
    const main = ['all', 'baidu', 'aliyun', 'quark'];
    const other = filterOptions.filter(o => !main.includes(o.value));
    return [
      {
        label: '主要网盘',
        options: filterOptions.filter(o => main.includes(o.value)),
      },
      ...(other.length > 0 ? [{ label: '其他', options: other }] : []),
    ];
  }, [filterOptions]);

  const selectedOption = useMemo<FilterOption>(() => {
    return filterOptions.find(o => o.value === selectedType) || filterOptions[0];
  }, [filterOptions, selectedType]);

  const selectStyles = useMemo<StylesConfig<FilterOption, false, GroupBase<FilterOption>>>(() => {
    return {
      control: (base, state) => ({
        ...base,
        minHeight: 40,
        borderRadius: 16,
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
        paddingLeft: 12,
        paddingRight: 8,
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
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: isDarkMode ? 'rgba(28,28,30,0.98)' : '#ffffff',
        boxShadow: isDarkMode
          ? '0 12px 40px rgba(0,0,0,0.45)'
          : '0 12px 40px rgba(15,23,42,0.12)',
      }),
      menuList: (base) => ({
        ...base,
        paddingTop: 8,
        paddingBottom: 8,
      }),
      groupHeading: (base) => ({
        ...base,
        fontSize: 12,
        color: isDarkMode ? '#9ca3af' : '#6b7280',
        padding: '8px 12px',
      }),
      option: (base, state) => ({
        ...base,
        padding: '10px 12px',
        fontSize: 14,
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
        fontSize: 14,
      }),
      placeholder: (base) => ({
        ...base,
        color: isDarkMode ? '#9ca3af' : '#9ca3af',
        fontSize: 14,
      }),
      input: (base) => ({
        ...base,
        color: isDarkMode ? '#ebebf5' : '#111827',
      }),
    };
  }, [isDarkMode]);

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
          <h2 className={`text-xl font-medium ${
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
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className={`text-sm font-medium ${
            isDarkMode ? 'text-text-secondary' : 'text-gray-600'
          }`}>
            筛选：
          </span>
          <div className="w-full sm:w-[320px]">
            <Select
              instanceId="pansou-filter"
              isSearchable
              options={groupedFilterOptions}
              value={selectedOption}
              onChange={(opt: SingleValue<FilterOption>) => opt?.value && handleTypeSelect(opt.value)}
              styles={selectStyles}
              classNamePrefix="pansou-select"
              placeholder="选择网盘类型"
            />
          </div>
        </div>
      </div>

      {/* 搜索结果列表 */}
      {results.length > 0 ? (
        <div className="space-y-4">
          {results.map((result, index) => (
            <div
              key={`${result.unique_id}-${index}`}
              className={`animate-fade-in rounded-2xl border overflow-hidden transition-all duration-200 ${
                isDarkMode
                  ? 'border-gray-800 bg-gray-900/20'
                  : 'border-gray-200 bg-white shadow-sm shadow-black/5 hover:shadow-md hover:shadow-black/10'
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