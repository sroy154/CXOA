import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
export default defineConfig(({mode}) => {
  const env = loadEnv(mode, resolve(process.cwd(), '..'), '');
  const authorization = env.DEV_API_TOKEN ? `Bearer ${env.DEV_API_TOKEN}` : undefined;
  return {
    plugins:[react()],
    server:{
      port:5173,
      proxy:{
        '/api':{
          target:'http://127.0.0.1:3000',
          headers: authorization ? {Authorization:authorization} : undefined,
          configure(proxy) {
            proxy.on('proxyReq',(proxyReq) => {
              if (env.DEV_API_TOKEN) proxyReq.setHeader('Authorization',`Bearer ${env.DEV_API_TOKEN}`);
            });
          },
        },
      },
    },
  };
});
