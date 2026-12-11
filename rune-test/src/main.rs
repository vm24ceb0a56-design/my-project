//! `cargo run` opens the window; `cargo run -- --snap shot.png --scene long` renders it headless.

fn main() {
    rune::run(r_calculator::spec());
}
