import axios from "axios";
import type {
  SearchRequest,
  SearchResponse,
  ErrorResponse,
} from "../types/api";

// 使用代理URL
const API_BASE_URL = "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export type HealthResponse = {
  auth_enabled: boolean;
  channels: string[];
  channels_count: number;
  plugin_count: number;
  plugins: string[];
  plugins_enabled: boolean;
  status: string;
};

let cachedHealth: HealthResponse | null = null;
let healthPromise: Promise<HealthResponse | null> | null = null;

const fetchHealth = async (): Promise<HealthResponse | null> => {
  if (cachedHealth) return cachedHealth;
  if (healthPromise) return healthPromise;

  healthPromise = (async () => {
    try {
      const response = await api.get<HealthResponse>("/health");
      if (response.data?.status === "ok") {
        cachedHealth = response.data;
        return cachedHealth;
      }
      return null;
    } catch {
      return null;
    } finally {
      healthPromise = null;
    }
  })();

  return healthPromise;
};

export const getHealthConfig = async (): Promise<HealthResponse | null> => {
  return fetchHealth();
};

export const refreshHealthConfig = async (): Promise<HealthResponse | null> => {
  cachedHealth = null;
  healthPromise = null;
  return fetchHealth();
};

const getDefaultPlugins = async (): Promise<string[]> => {
  const health = await fetchHealth();
  return health?.plugins?.length ? health.plugins : DEFAULT_PLUGINS;
};

const getDefaultChannels = async (): Promise<string[]> => {
  const health = await fetchHealth();
  return health?.channels?.length ? health.channels : DEFAULTCHANNELS;
};

// 默认插件配置
//
const DEFAULT_PLUGINS = [
  "ddys",
  "erxiao",
  "hdr4k",
  "jutoushe",
  "labi",
  "libvio",
  "panta",
  "susu",
  "wanou",
  "xuexizhinan",
  "zhizhen",
  "ahhhhfs",
  "ash",
  "clxiong",
  "discourse",
  "djgou",
  "duoduo",
  "hdmoli",
  "huban",
  "leijing",
  "muou",
  "nsgame",
  "ouge",
  "panyq",
  "shandian",
  "xinjuc",
  "yunsou",
  "aikanzy",
  "bixin",
  "cldi",
  "clmao",
  "cyg",
  "fox4k",
  "gying",
  "haisou",
  "hunhepan",
  "jikepan",
  "miaoso",
  "nyaa",
  "pan666",
  "pansearch",
  "panwiki",
  "pianku",
  "quark4k",
  "quarksoo",
  "qupanshe",
  "qupansou",
  "sdso",
  "sousou",
  "thepiratebay",
  "wuji",
  "xb6v",
  "xdpan",
  "xdyh",
  "xiaoji",
  "xiaozhang",
  "xys",
  "yuhuage",
  "javdb",
  "u3c3",
];
const DEFAULTCHANNELS = [
  "tgsearchers3",
  "Aliyun_4K_Movies",
  "bdbdndn11",
  "yunpanx",
  "bsbdbfjfjff",
  "yp123pan",
  "sbsbsnsqq",
  "yunpanxunlei",
  "tianyifc",
  "BaiduCloudDisk",
  "txtyzy",
  "peccxinpd",
  "gotopan",
  "PanjClub",
  "kkxlzy",
  "baicaoZY",
  "MCPH01",
  "bdwpzhpd",
  "ysxb48",
  "jdjdn1111",
  "yggpan",
  "MCPH086",
  "zaihuayun",
  "Q66Share",
  "ucwpzy",
  "shareAliyun",
  "alyp_1",
  "dianyingshare",
  "Quark_Movies",
  "XiangxiuNBB",
  "ydypzyfx",
  "ucquark",
  "xx123pan",
  "yingshifenxiang123",
  "zyfb123",
  "tyypzhpd",
  "tianyirigeng",
  "cloudtianyi",
  "hdhhd21",
  "Lsp115",
  "oneonefivewpfx",
  "qixingzhenren",
  "taoxgzy",
  "Channel_Shares_115",
  "tyysypzypd",
  "vip115hot",
  "wp123zy",
  "yunpan139",
  "yunpan189",
  "yunpanuc",
  "yydf_hzl",
  "leoziyuan",
  "pikpakpan",
  "Q_dongman",
  "yoyokuakeduanju",
  "TG654TG",
  "WFYSFX02",
  "QukanMovie",
  "yeqingjie_GJG666",
  "movielover8888_film3",
  "Baidu_netdisk",
  "D_wusun",
  "FLMdongtianfudi",
  "KaiPanshare",
  "QQZYDAPP",
  "rjyxfx",
  "PikPak_Share_Channel",
  "btzhi",
  "newproductsourcing",
  "cctv1211",
  "duan_ju",
  "QuarkFree",
  "yunpanNB",
  "kkdj001",
  "xxzlzn",
  "pxyunpanxunlei",
  "jxwpzy",
  "kuakedongman",
  "liangxingzhinan",
  "xiangnikanj",
  "solidsexydoll",
  "guoman4K",
  "zdqxm",
  "kduanju",
  "cilidianying",
  "CBduanju",
  "SharePanFilms",
  "dzsgx",
  "BooksRealm",
  "Oscar_4Kmovies",
];

export const searchPanSou = async (
  params: SearchRequest
): Promise<SearchResponse> => {
  try {
    const defaultPlugins = await getDefaultPlugins();
    const defaultChannels = await getDefaultChannels();
    const requestParams = {
      ...params,
      plugins: params.plugins || defaultPlugins,
      channels: params.channels || defaultChannels,
    };
    const response = await api.post<SearchResponse>("/search", requestParams);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorResponse = error.response?.data as ErrorResponse;
      throw new Error(errorResponse?.message || "搜索失败，请稍后重试");
    }
    throw new Error("网络错误，请检查网络连接");
  }
};

export const searchPanSouGet = async (
  keyword: string,
  params?: Partial<SearchRequest>
): Promise<SearchResponse> => {
  try {
    const defaultChannels = await getDefaultChannels();
    const defaultPlugins = await getDefaultPlugins();
    const searchParams = new URLSearchParams({
      kw: keyword,
      refresh: "false",
      res: "merge",
      src: "all",
      channels: defaultChannels.join(","),
      plugins: defaultPlugins.join(","),
      ...(params?.refresh !== undefined && {
        refresh: params.refresh.toString(),
      }),
      ...(params?.res && { res: params.res }),
      ...(params?.src && { src: params.src }),
      ...(params?.plugins && { plugins: params.plugins.join(",") }),
    });

    const url = `/search?${searchParams.toString()}`;
    const response = await api.get<SearchResponse>(url);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const errorResponse = error.response?.data as ErrorResponse;
      throw new Error(errorResponse?.message || "搜索失败，请稍后重试");
    }
    throw new Error("网络错误，请检查网络连接");
  }
};

export const checkHealth = async (): Promise<boolean> => {
  try {
    const health = await fetchHealth();
    return health?.status === "ok";
  } catch {
    return false;
  }
};
