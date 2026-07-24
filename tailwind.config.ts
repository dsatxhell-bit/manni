import type { Config } from 'tailwindcss';
export default {content:['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],theme:{extend:{colors:{ink:'#16212C',paper:'#F2F1EA',stamp:'#A8371F',verified:'#2E6B4F',amber:'#B8731A'},fontFamily:{display:['var(--font-archivo)'],sans:['var(--font-inter)'],mono:['var(--font-mono)']}}},plugins:[]} satisfies Config;
