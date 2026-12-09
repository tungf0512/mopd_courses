"""Finite accounting fixtures, not measured Nemotron costs; no training or simulation."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Recipe:
    updates: int
    prompts: int
    responses_per_prompt: int
    mean_length: int
    seconds_per_update: int

    def generated_tokens(self):
        return self.updates * self.prompts * self.responses_per_prompt * self.mean_length

    def update_seconds(self):
        return self.updates * self.seconds_per_update


def observed_target(costs, scores, target, consecutive=1):
    """Return confirmation cost; None means not confirmed in the observed window."""
    if len(costs) != len(scores) or consecutive < 1:
        raise ValueError("Aligned observations and a positive persistence count required")
    streak = 0
    for cost, score in zip(costs, scores):
        streak = streak + 1 if score >= target else 0
        if streak >= consecutive:
            return cost
    return None


a = Recipe(30, 128, 1, 1000, 40)
b = Recipe(100, 32, 1, 200, 5)
for name, recipe in [("A", a), ("B", b)]:
    print(name, recipe.updates, recipe.generated_tokens(), recipe.update_seconds())
# A: 30 updates, 3,840,000 generated tokens, 1,200 update seconds.
# B: 100 updates, 640,000 generated tokens, 500 update seconds.
costs, scores = [0, 10, 20, 30], [70, 81, 79, 83]
print("first observed hit", observed_target(costs, scores, 80))  # 10
print("two-hit confirmation", observed_target(costs, scores, 80, 2))  # None
for students in [1, 9]:
    print("amortized cost", students, 900 / students + 100)  # 1000, 200
# These axes exclude all work not in the fixture: teacher creation, scoring,
# evaluation, synchronization, etc. Real timing contracts must declare them.
