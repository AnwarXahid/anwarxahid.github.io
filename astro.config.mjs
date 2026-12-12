import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
export default defineConfig({site:'https://anwarzahid.tech',base:'/',output:'static',integrations:[react()],devToolbar:{enabled:false}});
