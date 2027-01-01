import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteMobileNavigation from "./design/SiteMobileNavigation";
import SiteAnalytics from "./SiteAnalytics";
import GoogleAnalytics from "./GoogleAnalytics";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  verification: {
    other: process.env.NAVER_SITE_VERIFICATION ? { 'naver-site-verification': process.env.NAVER_SITE_VERIFICATION } : undefined,
    google: "h3W7OgtraEE4D4XDPv3IHXXD2ONBxWx98qf3wHYqOFM" },
  metadataBase: new URL("https://www.88esx.com"),
  title: "ESX — услуги и общение в Южной Корее",
  appleWebApp: { capable: true, title: "ESX", statusBarStyle: "default" },
  icons: { apple: "/esx-icon-192.png" },
  description: "Услуги, компании и специалисты в Южной Корее. Поиск по городу и языку обслуживания, общение с переводом в ESX.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{__html: `
          window.addEventListener('beforeinstallprompt', function(event) {
            if (window.matchMedia('(max-width: 720px)').matches) event.preventDefault();
            window.esxInstall = event;
          });
          window.addEventListener('appinstalled', function() { delete window.esxInstall; });
          if ('serviceWorker' in navigator && location.protocol === 'https:') {
            navigator.serviceWorker.register('/sw.js', {scope:'/'}).catch(console.warn);
          }
        `}} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6085368999303283"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Script id="initial-site-language" strategy="beforeInteractive">
          {`try {
            const store = localStorage;
            const key = 'esx-language';
            const previous = store.getItem('esx-home-extra-language') || store.getItem('esx-services-language');
            if (previous && (!store.getItem(key) || store.getItem(key) === 'en')) store.setItem(key, previous);
            store.removeItem('esx-home-extra-language');
            store.removeItem('esx-services-language');
            const route = location.pathname.split('/')[1];
            if (!store.getItem(key)) store.setItem(key, ['ru','en','zh','ko'].includes(route) ? route : 'ru');
            document.documentElement.lang = store.getItem(key);
            window.addEventListener('pageshow', event => {
              if (event.persisted && document.documentElement.lang !== store.getItem(key)) location.reload();
            });
          } catch {}`}
        </Script>
        {children}
        <SiteMobileNavigation />
        <SiteAnalytics />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
