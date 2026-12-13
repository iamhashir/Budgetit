# Budgetit launcher artwork

The purple-to-pink wallet and checkmark uses the existing brand palette (#A64FD1, #E15B9F, #1A111C and #FFF8FF). No text or tiny decoration. `icon.png` is the square opaque 1024px icon for Expo/iOS; Android adaptive and monochrome assets are transparent 1024px layers with the mark inside the central safe region. The monochrome mark has transparent checkmark and seam cutouts for system tinting.

Expo prebuild consumes the three assets through app.json. The committed Android project has matching legacy density PNGs, adaptive XML for API 26+, and monochrome support for API 33+. Do not use Expo's default generated icon in local builds. When replacing artwork, update both sets of assets and keep their background colors aligned. Splash screen behavior is not changed.
