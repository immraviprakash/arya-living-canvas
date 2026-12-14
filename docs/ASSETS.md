# Source and image quality

All content comes from the supplied 13-page PDF in public/portfolio.pdf. The original 1440 × 810 point pages move from black to gray behind highly condensed white lettering and a blue, silver and cyan form. The website keeps that hierarchy, with more space for individual works. Artist and role appear beneath the title. Contact links appear at the end. No external artwork was used.

PyMuPDF extracted 46 distinct placed image objects, with 43 portfolio images including the portrait, two decorative sculpture resources and one 1-pixel object. Three associated masks are stored separately. The PDF places image 173 twice on page 6. Both transformations are recorded and one gallery entry is shown. Repeated references are deduplicated by object number. The full PDF remains available for its original layouts.

manifest.json records page, title, source hashes, masks, original width and height, placement bounds in PDF points, transform matrices, source color space, file paths and replacement flags. The display pair gives thumbnail and full candidate widths in pixels. CSS scales images proportionally. The originals contain compression and baked-in text. No missing layers, fine details or higher-resolution art have been reconstructed. The full JPG files are byte copies. Small WebP versions use Sharp. The portrait is unretouched. The two fallback WebP files are transparent stills rendered from the procedural shader.

The embedded subset faces are Anton Regular and Poppins Regular/Bold. The font subsets have no usable browser character map. Heading outlines were recovered from PDF paths, with accessible heading text. The Next.js body uses packaged Poppins Regular. The offline preview uses an available system fallback. The source wording, including unusual punctuation and the mixed-script spelling on page 10, is retained. Whitespace and heading breaks are normalized. Page 4 and 6 headings use the names in the supplied work.

## Rebuild or replace

The archived V2.9.2 project contains the historical extraction and restoration tools. All approved outputs are included here. Run `npm run preview` to rebuild without extracting or recompressing the art.

For higher-resolution files, leave masters and the PDF untouched. Put the approved original in public/art under a new filename. Update the relevant manifest web path, original dimensions and display widths to match the new delivery source, retaining the prior dimensions and hash as provenance in a separate revision record. Regenerate that ID's proportional 480px WebP with Sharp, keep the ID and alt text stable and rerun preview, tests and build. Do not rerun the original extractor or image generator over replacements without adapting its mapping.

## V2.8 header

Next.js requests Latin Poppins at 400 and 500 from the existing fontsource package. The portable preview uses installed Poppins when available. Otherwise header.ttf supplies the embedded Poppins Regular capital letters from PDF object 55 with a reconstructed uppercase character map and slight CSS stroke to approximate medium weight. Missing uppercase X in INDEX falls back to the system sans serif. No other typography relies on this subset.

## V2.9 BakBak derivatives

Page 3 contains six campaign images with object IDs 104, 77, 109, 100, 87 and 82. The additional large image is shared decoration. The sole vector drawing is page-sized. After unwrapping the outer Flate compression, all six DCT streams matched the corresponding JPEG masters byte for byte. No higher quality project stream, separate lettering or vector logo was found.

The historical restoration adjusted only luminance edges at the native pixel dimensions. It ignores low contrast differences, limits any correction to six levels per channel, applies the same offset to all channels and prevents overshoot beyond adjacent local samples. No project image has an alpha mask. Each derivative was decoded again and checked against the processed pixel buffer. Masters are preserved. Unused web copies have been omitted. The main artwork template prefers displayCopy.web and then restored.web.

The poster, both logos, yellow cup, wrap and steaming mockup were compared in matched crops. The changes are intentionally small. Fine print remains limited by the PDF. No text or decoration was reconstructed.

## Cinematic Identity display copy

Noodle Party is object 104. Its original JPEG and the prior native-resolution WebP correction are retained. The approved V2.9 resampling produced public/art/104-print.webp, a 908 by 1370 pixel display copy. A six-tap separable Lanczos filter limits interpolated values to the neighboring range to constrain ringing. The source still has 454 by 685 pixels of information. No lettering or packaging details were reconstructed. The existing comparison sheet documents the native V2.9 restoration before display resampling.
