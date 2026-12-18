# PDF Studio

A PDF editor that runs in the browser. `index.html` is password protected with StatiCrypt.

## Use it as your default PDF app (Windows)

1. Open the PDF Studio page in Microsoft Edge or Google Chrome and unlock it.
2. Install it: in Edge, menu (…) > Apps > Install this site as an app. In Chrome, the install icon at the right of the address bar, or menu > Cast, save and share > Install page as app.
3. Windows Settings > Apps > Default apps, search for `.pdf`, and choose PDF Studio.
4. Double-click any PDF. The first time, allow PDF Studio to open .pdf files.

## Updating the app

Build the published page from the plain (unencrypted) HTML:

```
node tools/build.mjs path/to/plain.html
```

It adds the install and file-opening pieces, encrypts with the project's StatiCrypt settings (it asks for the password), and writes `index.html`. Never commit the plain HTML or the password.
