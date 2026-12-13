# R Calculator (Rune)

Entry price, stop loss and take profit in; risk %, reward % and the R multiple out. Dark theme,
Long/Short toggle. Built with [Rune](https://github.com/anomalyco/rune), starting from `examples/hello`.

```sh
cargo run                                          # window
cargo run -- --snap screenshot.png --scene long    # headless PNG (scenes: long, short)
cargo test
```

With no GPU (e.g. a container), install Mesa's software Vulkan driver and point at it:

```sh
apt-get install -y mesa-vulkan-drivers libvulkan1
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json cargo run -- --snap screenshot.png
```

![screenshot](screenshot.png)
