"""Synthetic 0/1-coded factorial cell means; not paper measurements."""
from math import isfinite


def factorial_effects(cells):
    if set(cells) != {(0, 0), (1, 0), (0, 1), (1, 1)}:
        raise ValueError("All four OPD/ORM cells required")
    if not all(isfinite(value) for value in cells.values()):
        raise ValueError("Finite scores on one declared scale required")
    base = cells[0, 0]
    opd_without_orm = cells[1, 0] - base
    orm_without_opd = cells[0, 1] - base
    interaction = cells[1, 1] - cells[1, 0] - cells[0, 1] + base
    return {
        "base": base,
        "ORM given no OPD": orm_without_opd,
        "ORM given OPD": cells[1, 1] - cells[1, 0],
        "OPD given no ORM": opd_without_orm,
        "OPD given ORM": cells[1, 1] - cells[0, 1],
        "interaction": interaction,
        "additive prediction": base + opd_without_orm + orm_without_opd,
    }


scores = {(0, 0): 50., (1, 0): 58., (0, 1): 54., (1, 1): 65.}
for label, value in factorial_effects(scores).items():
    print(label, value)
# Means fit a saturated model; no run-level variance can be learned from them alone.
# Cell00's training action and budget must be defined before real data collection.
