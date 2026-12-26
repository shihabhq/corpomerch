import Script from "next/script";

/** Public id. The container holds the Google Analytics tag. */
const CONTAINER_ID = "GTM-MQ6ZQD3V";

/** Google Tag Manager, on the live site only, so previews are not counted. */
export function GoogleTag() {
  if (process.env.VERCEL_ENV !== "production") return null;

  return (
    <>
      <Script id="google-tag">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtm.js?id=${CONTAINER_ID}`}
      />
    </>
  );
}
