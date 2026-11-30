# Share image

`og-image.html` is the source of `public/og-image.png`, the 1200x630 picture that social media and chat apps show when the site is linked.
After changing it, render it again from the project root:

```sh
CH=$(find ~/Library/Caches/ms-playwright -name chrome-headless-shell -type f | head -1)
"$CH" --headless --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=3000 \
  --screenshot="$PWD/public/og-image.png" "file://$PWD/og/og-image.html"
```

Any Chrome works the same way (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless ...`).
