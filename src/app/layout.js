
import Navbar from '@/components/navbar/navbar';
import './globals.css';
import Footer from '@/components/footer/footer';
import Script from 'next/script';
export default function RootLayout({ children })
{

  return (
    <html lang="en">
      <head>
        <link rel='shortcut icon' href='/favicon.png'></link>
        <meta name="google-site-verification" content="8n3wbuuPD_uMs1dXAcnxwnxAVeauqYYf9wFFArUr_mQ" />
        <meta name="revisit-after" content="1 days"></meta>
        <meta name="ROBOTS" content="index,follow"></meta>
        <meta name="googlebot" content="index,follow"></meta>
        <meta name="BingBOT" content="index,follow"></meta>
        <meta name="yahooBOT" content="index,follow"></meta>
        <meta name="slurp" content="index,follow"></meta>
        <meta name="msnbot" content="index,follow"></meta>
        <script async defer crossOrigin="anonymous" src="https://connect.facebook.net/vi_VN/sdk.js#xfbml=1&version=v20.0&appId=414923998207432" nonce="BTrvEv53"></script>
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-ZJZ2HDWQJX"></script>
        <script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-ZJZ2HDWQJX');
          `,
          }}>

        </script>
      </head>
      <body>
        <Navbar />
        <main>
          {children}
          <section>
            <Footer></Footer>
          </section>
        </main>
      </body>
    </html>
  );
}