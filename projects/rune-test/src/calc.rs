//! The trade math, free of any UI: risk %, reward % and the R multiple.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Side {
    Long,
    Short,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Outcome {
    pub risk_pct: f64,
    pub reward_pct: f64,
    pub r: f64,
}

/// Why a set of inputs gives no answer, phrased for the user.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Problem {
    NotANumber,
    StopOnWrongSide,
    TargetOnWrongSide,
}

impl Problem {
    pub fn message(self, side: Side) -> &'static str {
        match (self, side) {
            (Problem::NotANumber, _) => "Enter positive prices",
            (Problem::StopOnWrongSide, Side::Long) => "Stop must be below entry",
            (Problem::StopOnWrongSide, Side::Short) => "Stop must be above entry",
            (Problem::TargetOnWrongSide, Side::Long) => "Target must be above entry",
            (Problem::TargetOnWrongSide, Side::Short) => "Target must be below entry",
        }
    }
}

fn price(s: &str) -> Option<f64> {
    s.trim()
        .parse::<f64>()
        .ok()
        .filter(|v| v.is_finite() && *v > 0.0)
}

pub fn compute(side: Side, entry: &str, stop: &str, target: &str) -> Result<Outcome, Problem> {
    let (Some(e), Some(s), Some(t)) = (price(entry), price(stop), price(target)) else {
        return Err(Problem::NotANumber);
    };
    let sign = match side {
        Side::Long => 1.0,
        Side::Short => -1.0,
    };
    let risk = sign * (e - s);
    let reward = sign * (t - e);
    if risk <= 0.0 {
        return Err(Problem::StopOnWrongSide);
    }
    if reward <= 0.0 {
        return Err(Problem::TargetOnWrongSide);
    }
    Ok(Outcome {
        risk_pct: risk / e * 100.0,
        reward_pct: reward / e * 100.0,
        r: reward / risk,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn close(a: f64, b: f64) -> bool {
        (a - b).abs() < 1e-9
    }

    #[test]
    fn long_trade_gives_risk_reward_and_r() {
        let o = compute(Side::Long, "100", "95", "115").unwrap();
        assert!(close(o.risk_pct, 5.0) && close(o.reward_pct, 15.0) && close(o.r, 3.0));
    }

    #[test]
    fn short_trade_mirrors_long() {
        let o = compute(Side::Short, "100", "104", "90").unwrap();
        assert!(close(o.risk_pct, 4.0) && close(o.reward_pct, 10.0) && close(o.r, 2.5));
    }

    #[test]
    fn stop_on_wrong_side_is_reported() {
        assert_eq!(
            compute(Side::Long, "100", "105", "115"),
            Err(Problem::StopOnWrongSide)
        );
        assert_eq!(
            compute(Side::Short, "100", "95", "90"),
            Err(Problem::StopOnWrongSide)
        );
    }

    #[test]
    fn target_on_wrong_side_is_reported() {
        assert_eq!(
            compute(Side::Long, "100", "95", "90"),
            Err(Problem::TargetOnWrongSide)
        );
    }

    #[test]
    fn blank_zero_or_garbage_inputs_are_not_numbers() {
        for bad in ["", "abc", "0", "-3", "inf"] {
            assert_eq!(
                compute(Side::Long, bad, "95", "115"),
                Err(Problem::NotANumber),
                "{bad:?}"
            );
        }
    }
}
