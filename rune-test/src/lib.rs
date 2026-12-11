//! R Calculator: entry, stop loss and take profit in; risk %, reward % and the R multiple out.
//! Shared by the desktop binary (`src/main.rs`) and the web build (`start`, via wasm-bindgen).

#![forbid(unsafe_code)]

mod calc;

use calc::{Side, compute};
use rune::tok::{self, Theme, radius, type_};
use rune::{AppSpec, Color, Cx, El, TextEdit, TextStyle, col, oklch, row, text, text_input};

pub struct State {
    side: Side,
    entry: TextEdit,
    stop: TextEdit,
    target: TextEdit,
}

impl Default for State {
    fn default() -> Self {
        State {
            side: Side::Long,
            entry: TextEdit::new("100"),
            stop: TextEdit::new("95"),
            target: TextEdit::new("115"),
        }
    }
}

const BIG: TextStyle = TextStyle::new(56.0, 700.0);
const STAT: TextStyle = TextStyle::new(18.0, 600.0);

fn green() -> Color {
    oklch(0.75, 0.15, 150.0)
}
fn red() -> Color {
    oklch(0.68, 0.18, 25.0)
}

fn view(s: &State, _: &mut Cx<State>) -> El {
    let t = tok::theme(true);
    col()
        .w_full()
        .h_full()
        .padding(24.0)
        .gap(16.0)
        .fill(t.bg)
        .child(
            row()
                .w_full()
                .justify_between()
                .center_y()
                .child(
                    text("R Calculator")
                        .font(TextStyle::new(20.0, 700.0))
                        .color(t.text),
                )
                .child(side_toggle(s.side, t)),
        )
        .child(field("Entry price", "entry", &s.entry, |s| &mut s.entry, t))
        .child(field("Stop loss", "stop", &s.stop, |s| &mut s.stop, t))
        .child(field(
            "Take profit",
            "target",
            &s.target,
            |s| &mut s.target,
            t,
        ))
        .child(result_card(s, t))
}

fn side_toggle(side: Side, t: Theme) -> El {
    let option = |label: &'static str, this: Side| {
        let on = side == this;
        let tint = if this == Side::Long { green() } else { red() };
        text(label)
            .key(label)
            .role("radio")
            .checked(on)
            .focusable(true)
            .font(type_::TITLE)
            .color(if on { t.bg } else { t.text_secondary })
            .px(16.0)
            .py(6.0)
            .radius(radius::SM)
            .fill(if on { tint } else { Color::TRANSPARENT })
            .on_press(move |s: &mut State| s.side = this)
    };
    row()
        .key("side")
        .label("Direction")
        .padding(3.0)
        .gap(2.0)
        .radius(radius::SM + 3.0)
        .fill(t.card)
        .child(option("Long", Side::Long))
        .child(option("Short", Side::Short))
}

fn field(
    label: &'static str,
    key: &'static str,
    edit: &TextEdit,
    pick: fn(&mut State) -> &mut TextEdit,
    t: Theme,
) -> El {
    let input = text_input(edit, type_::BODY.mono())
        .key(key)
        .label(label)
        .single_line()
        .color(t.text)
        .placeholder("0.00", t.text_secondary)
        .grow(1.0)
        .on_edit(move |s: &mut State| pick(s));
    row()
        .w_full()
        .h(40.0)
        .px(14.0)
        .gap(12.0)
        .center_y()
        .radius(radius::SM)
        .fill(t.card)
        .border(1.0, t.card_border)
        .child(
            text(label)
                .font(type_::LABEL)
                .color(t.text_secondary)
                .w(96.0),
        )
        .child(input)
}

fn result_card(s: &State, t: Theme) -> El {
    let (big, big_color, risk, reward) =
        match compute(s.side, &s.entry.text, &s.stop.text, &s.target.text) {
            Ok(o) => (
                format!("{:.1}R", o.r),
                if o.r >= 1.0 { green() } else { t.text },
                format!("{:.2}%", o.risk_pct),
                format!("{:.2}%", o.reward_pct),
            ),
            Err(p) => (
                p.message(s.side).to_string(),
                t.text_secondary,
                "—".into(),
                "—".into(),
            ),
        };
    let big_font = if big.ends_with('R') { BIG } else { STAT };
    let stat = |name: &'static str, value: String, c: Color| {
        col()
            .gap(2.0)
            .center()
            .child(text(name).font(type_::SECTION).color(t.text_secondary))
            .child(text(value).key(name).font(STAT).color(c))
    };
    col()
        .key("card")
        .w_full()
        .grow(1.0)
        .min_h(180.0)
        .center()
        .gap(14.0)
        .radius(radius::SM * 2.0)
        .fill(t.card)
        .border(1.0, t.card_border)
        .child(text(big).key("r").font(big_font).color(big_color))
        .child(row().gap(40.0).child(stat("RISK", risk, red())).child(stat(
            "REWARD",
            reward,
            green(),
        )))
}

pub fn spec() -> AppSpec<State> {
    AppSpec::<State> {
        scenes: &[
            ("long", |_| {}),
            ("short", |s| {
                s.side = Side::Short;
                s.entry = TextEdit::new("100");
                s.stop = TextEdit::new("104");
                s.target = TextEdit::new("90");
            }),
        ],
        ..AppSpec::new("R Calculator", (380.0, 440.0), State::default, view)
    }
}

/// Web entry point: wasm-bindgen calls this when the page loads.
#[cfg_attr(target_arch = "wasm32", wasm_bindgen::prelude::wasm_bindgen(start))]
pub fn start() {
    rune::App::new(spec()).run();
}

#[cfg(test)]
mod tests {
    use super::*;
    use rune::{Env, Runtime};

    #[test]
    fn tapping_short_flips_the_side_and_the_long_setup_becomes_invalid() {
        let env = Env {
            system_dark: true,
            scale: 2.0,
        };
        let mut rt = Runtime::new(State::default(), view, (380.0, 440.0), env);
        rt.frame(0.0);
        assert_eq!(rt.state.side, Side::Long);

        let (x, y) = rt.find("Short").unwrap();
        rt.pointer_down(x, y);
        rt.pointer_up(x, y);
        rt.frame(1.0 / 60.0);

        assert_eq!(rt.state.side, Side::Short);
        // 100 / 95 / 115 is a long setup: as a short, the stop sits on the wrong side.
        let shown = compute(
            rt.state.side,
            &rt.state.entry.text,
            &rt.state.stop.text,
            &rt.state.target.text,
        );
        assert_eq!(shown, Err(calc::Problem::StopOnWrongSide));
    }
}
