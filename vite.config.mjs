import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
// Dev: run `npm run dev:server` (port 3000) and `npm run dev` (port 5173).
export default defineConfig({plugins:[react()],server:{proxy:{'/ws':{target:'ws://localhost:3000',ws:true}}}})
