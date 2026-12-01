# Radiograph Lab

A browser-based React workspace for academic comparison of chest X-ray contrast enhancement. All image processing runs locally in the browser.

## Run

With Node.js 22.12 or later, run these commands from this directory.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` to check the algorithms and `npm run build` to create the static site in `dist/`. Use `npm run preview` to serve that build.

## Evaluate

1. Use the bundled radiograph or upload a PNG or JPEG. The browser converts the working copy to 8-bit grayscale and limits its longest edge to 1600 pixels.
2. Select CLAHE. Vary the clip limit while holding the tile grid fixed, then vary the grid while holding the limit fixed.
3. Select histogram matching. Use the synthetic midtone reference or upload a second radiograph. Record the reference used.
4. Compare the original and processed images side by side or with the adjustable overlay. Record mean intensity, RMS contrast and entropy, then export the enhanced PNG.
5. Repeat on the same source for each condition. Higher contrast or entropy alone does not establish diagnostic value.

## MVC organization

| Layer | Location | Responsibility |
| --- | --- | --- |
| Model | src/models | Grayscale decoding, CLAHE, CDF matching, image statistics and canvas rendering |
| View | src/views and src/main.jsx | Image comparison, controls, plots, measurements and methodology |
| Controller | src/controllers/useLab.js | Loading, parameter state, enhancement selection and export |

The on-screen Methodology tab describes the processing and evaluation procedure. The bundled image credit is in public/sample-credit.txt.

For an offline demonstration, run `npm run standalone` and open **Radiograph Lab.html** in a browser. This file includes React, the sample image and its credit.
# parthdigi
