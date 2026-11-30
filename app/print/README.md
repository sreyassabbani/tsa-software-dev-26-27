The printed QR for the Torn QR demo (`public/print/torn-qr-still-readable.svg`) is a static file, so the page needs no runtime dependency and works offline.

Regenerate it (and check it decodes) with a throwaway install outside the repo:

```sh
bun add qrcode jsqr pngjs   # in a scratch folder
# QRCode.toString("Still readable. You scribbled on this, and it still read.",
#   { type: "svg", errorCorrectionLevel: "H", margin: 4 })
```

If you change the text, change `QR_TEXT` in `app/routes/print.torn-qr.tsx` too, then scan the printed page.
