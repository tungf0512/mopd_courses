"""Finite eligibility/weighting/return fixtures, no actual partial rollout execution."""
completion_iterations = {"P": [1, 3], "Q": [2, 2]}
for iteration in [1, 2, 3]:
    newly_eligible = [prompt for prompt, finishes in completion_iterations.items()
                      if max(finishes) == iteration]
    print("iteration", iteration, "new all-K eligible groups", newly_eligible)
# Q eligible at2, P at3; no singleton group statistics invented at1.

chunks = [[2.0], [0.0, 0.0, 0.0]]
token_mean = sum(sum(chunk) for chunk in chunks) / sum(len(chunk) for chunk in chunks)
equal_chunk_mean = sum(sum(chunk) / len(chunk) for chunk in chunks) / len(chunks)
print("pooled token mean", token_mean, "equal chunk mean", equal_chunk_mean)  # .5,1

reward_before_pause, gamma, continuation_value = 0.0, .9, 1.0
print("artificial pause target", reward_before_pause + gamma * continuation_value)  # .9
print("mislabelled terminal target", reward_before_pause)  # 0
# Continuation value is given for this two-transition toy. A learned critic is
# not assumed exact; this is not an assertion that Kimi OPD uses a critic.
