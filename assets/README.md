# Budgetit brand artwork

One stacked-banknotes cash mark, using purple #A64FD1, pink #E15B9F, deep plum #1A111C and white #FFF8FF. No checkmark or alternative wallet logo.

`icon.png` is the opaque square 1024px image shared by Expo/iOS and the in-app StartupScreen. The Android adaptive and monochrome images use the same cash geometry in the central safe area; system masks and tint can change their appearance. The committed native launcher PNGs match this mark at all density sizes. Expo prebuild reads app.json; the tracked native launch background uses the same deep plum rather than a second bitmap logo. Android's system splash uses the launcher icon where supported. Keep these assets synchronized; normal loading readiness and font preloading remain unchanged.
