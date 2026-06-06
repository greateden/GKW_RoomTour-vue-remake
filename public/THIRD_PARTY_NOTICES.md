# Third-Party Notices

This project is designed for self-hosted distribution. It does not depend on
the superspl.at hosted publishing service for production assets.

## PlayCanvas Engine

- Package: `playcanvas`
- Repository: https://github.com/playcanvas/engine
- License: MIT
- Usage: WebGL/WebGPU engine runtime for the interactive scene.

The MIT license text is retained in the installed package and production
dependency records. Keep the package license notice when redistributing builds.

## SuperSplat Viewer

- Package: `@playcanvas/supersplat-viewer`
- Repository: https://github.com/playcanvas/supersplat-viewer
- License: MIT
- Usage: Self-hosted viewer compatibility/reference package for Gaussian splat
  workflows. This prototype keeps game movement and room transitions in local
  application code.

The MIT license text is retained in the installed package and production
dependency records. Keep the package license notice when redistributing builds.

## splat-transform

- Package: `@playcanvas/splat-transform`
- Repository: https://github.com/playcanvas/splat-transform
- License: MIT
- Usage: Offline conversion/compression pipeline for publishable Gaussian splat
  assets. Source `.ply` files must not be served directly in production.

The MIT license text is retained in the installed package and production
dependency records. Keep the package license notice when redistributing builds.

## Compliance Notes

- Do not use PlayCanvas or SuperSplat names, logos, or trade dress in a way that
  suggests endorsement.
- Do not upload production splat assets to hosted third-party services unless
  those service terms have been reviewed and accepted.
- Review `public/content/asset-register.json` before release. Every published
  splat must have source, rights, sensitivity, and approval information.
- This notice is an engineering compliance aid, not legal advice.
