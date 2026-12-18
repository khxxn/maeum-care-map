// @ts-expect-error @types/node 미설치(설정 파일 한 곳에서만 쓰여 의존성을 늘리지 않음)
import { existsSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// `pnpm dev:tablet`: 같은 와이파이 태블릿용 HTTPS(흔들기 센서·마이크는 HTTPS에서만 됨). 인증서는 web/.cert (만들기: openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj /CN=maeum-dev -keyout .cert/key.pem -out .cert/cert.pem)
const cert = (mode: string) =>
  mode === "tablet" && existsSync(".cert/key.pem") ? { key: readFileSync(".cert/key.pem"), cert: readFileSync(".cert/cert.pem") } : undefined;

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: { https: cert(mode), fs: { allow: [".."] }, proxy: { "/api": { target: "http://localhost:8000", rewrite: (p) => p.replace(/^\/api/, "") } } },
}));
