#!/usr/bin/env python3
"""Inner radius for an element nested in a rounded box (ariakitjs 'nested corners' rule)."""
import sys


def inner_radius(R, d, r0=None):
    """R: outer radius at its outside edge; d: border + padding between the edges; r0: inner's own radius (defaults to R)."""
    r0 = R if r0 is None else r0
    half = R / 2
    if d <= half:
        return R - d                      # concentric
    if d <= 1.5 * R:
        return half                       # hold at half the outer radius
    if d < 2 * R:
        return half + (r0 - half) * (d - 1.5 * R) / (0.5 * R)  # blend back
    return r0                             # far apart: own radius


def _test():
    assert inner_radius(12, 4) == 8
    assert inner_radius(12, 5) == 7       # 1px border + 4 padding
    assert inner_radius(12, 6) == 6
    assert inner_radius(12, 12) == 6
    assert inner_radius(12, 23) == 11     # frame 1:47 of the reel
    assert inner_radius(12, 24) == 12
    assert inner_radius(12, 40, 8) == 8
    print("ok")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["--test"]:
        _test()
    elif len(a) in (2, 3):
        print(f"{inner_radius(*map(float, a)):g}")
    else:
        sys.exit("usage: radius.py R d [r0] | --test")
