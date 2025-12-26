// app/layout.js
import { Ma_Shan_Zheng } from 'next/font/google';
import './globals.css';

export const metadata = {
  title: '词屿',
  description: '在词语的群岛间，发现微妙的回响',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
      </body>
    </html>
  );
}
