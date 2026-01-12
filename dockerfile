# 安装Node.js
FROM docker.m.daocloud.io/library/node:23.11.1 AS builder

# 创建工作目录
WORKDIR /app

# 启用pnpm并安装pnpm@9.15.9
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate

# 将package.json和pnpm-lock.yaml复制到工作目录
COPY package.json pnpm-lock.yaml ./

# 安装依赖
RUN pnpm install

# 将所有文件复制到工作目录
COPY . .

# 编译Vite项目
RUN pnpm build

# 产生静态文件
FROM docker.m.daocloud.io/library/nginx:stable-alpine AS runner

# 复制nginx配置文件
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制静态文件
COPY --from=builder /app/dist /usr/share/nginx/html

# 暴露端口
EXPOSE 80

# 设置默认命令
CMD ["nginx", "-g", "daemon off;"]
