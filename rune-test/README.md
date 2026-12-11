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

## In a browser (incl. phones)

Rune compiles the same app to WebAssembly (`src/lib.rs` has the web entry point). From a Rune
checkout at the pinned rev:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.129 --locked
bash <rune-checkout>/scripts/web-build.sh r-calculator --out web
python3 -m http.server -d web 8000   # then open http://localhost:8000
```

![screenshot](screenshot.png)
