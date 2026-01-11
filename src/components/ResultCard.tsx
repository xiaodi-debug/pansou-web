import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { getPanTypeName, getPanTypeColor, cleanUrl } from '../utils/helpers';
import type { SearchResult } from '../types/api';

interface ResultCardProps {
  result: SearchResult;
}

export const ResultCard = ({ result }: ResultCardProps) => {
  const { isDarkMode } = useTheme();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (url: string, index: number) => {
    try {
      const cleanUrlStr = cleanUrl(url);
      await navigator.clipboard.writeText(cleanUrlStr);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  const handleOpen = (url: string) => {
    const cleanUrlStr = cleanUrl(url);
    window.open(cleanUrlStr, '_blank');
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // 过滤支持的网盘类型
  const supportedLinks = result.links.filter(link => 
    ['aliyun', 'baidu', 'quark'].includes(link.type)
  );

  if (supportedLinks.length === 0) {
    return null;
  }

  return (
    <div
      className={`px-5 py-4 ${
        isDarkMode ? 'hover:bg-gray-900/30' : 'hover:bg-gray-50'
      } transition-colors duration-200`}
    >
      {/* 标题和内容 */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3
            className={`text-[15px] font-semibold mb-1 line-clamp-1 ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
            title={result.title}
          >
            {result.title}
          </h3>
          <p
            className={`text-sm leading-5 line-clamp-2 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-600'
            }`}
          >
            {result.content}
          </p>
        </div>

        {/* 右侧元信息 */}
        <div className="shrink-0 text-right">
          <div
            className={`text-xs ${
              isDarkMode ? 'text-gray-500' : 'text-gray-500'
            }`}
          >
            {formatDate(result.datetime)}
          </div>
          <div
            className={`text-xs mt-1 ${
              isDarkMode ? 'text-gray-500' : 'text-gray-500'
            }`}
          >
            {result.channel}
          </div>
        </div>
      </div>

      {/* 标签 */}
      {result.tags && result.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {result.tags.slice(0, 5).map((tag, index) => (
            <span
              key={index}
              className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                isDarkMode 
                  ? 'bg-gray-700 text-gray-300' 
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* 网盘链接 */}
      <div
        className={`mt-3 rounded-xl border overflow-hidden ${
          isDarkMode
            ? 'border-gray-800 bg-gray-950/10'
            : 'border-gray-200 bg-gray-50'
        }`}
      >
        {supportedLinks.map((link, index) => (
          <div
            key={`${result.unique_id}-${link.type}-${index}`}
            className={`flex items-center justify-between gap-3 px-3 py-2 ${
              isDarkMode
                ? 'hover:bg-gray-900/30'
                : 'hover:bg-white'
            } ${index === 0 ? '' : isDarkMode ? 'border-t border-gray-800' : 'border-t border-gray-200'} transition-colors`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${getPanTypeColor(
                  link.type
                )}`}
              >
                {getPanTypeName(link.type)}
              </div>

              {link.password && (
                <div
                  className={`px-2 py-0.5 rounded-md text-[11px] ${
                    isDarkMode
                      ? 'bg-yellow-900/30 text-yellow-300'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  提取码 {link.password}
                </div>
              )}

              <span
                className={`text-xs truncate font-mono ${
                  isDarkMode ? 'text-gray-500' : 'text-gray-600'
                }`}
                title={cleanUrl(link.url)}
              >
                {cleanUrl(link.url)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleCopy(link.url, index)}
                className={`h-8 w-8 inline-flex items-center justify-center rounded-md transition-colors ${
                  copiedIndex === index
                    ? isDarkMode
                      ? 'bg-success-color text-white'
                      : 'bg-green-500 text-white'
                    : isDarkMode
                      ? 'bg-surface-3 hover:bg-surface-2 text-text-secondary'
                      : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'
                }`}
                title="复制链接"
              >
                {copiedIndex === index ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                )}
              </button>

              <button
                onClick={() => handleOpen(link.url)}
                className={`h-8 w-8 inline-flex items-center justify-center rounded-md transition-colors ${
                  isDarkMode
                    ? 'bg-blue-500 hover:bg-blue-600 text-white'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
                title="打开链接"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
 