"""Analytic finite schedules under explicit assumptions; no actual jobs are launched."""

generation, verification = [9, 1], [1, 9]
per_job_overlap = max(g + v for g, v in zip(generation, verification))
global_stage_barriers = max(generation) + max(verification)
print("per-job / global stages", per_job_overlap, global_stage_barriers)  # 10, 18

batch_size, slow_probability = 64, .01
any_slow = 1 - (1 - slow_probability) ** batch_size
expected_barrier = 1 + 9 * any_slow
print("P(any slow), E(max)", round(any_slow, 4), round(expected_barrier, 4))
# Approximately .4744 and 5.2696; iid two-point durations, not latency percentiles.

for name, batches in [("mixed", [(1, 9), (1, 9)]),
                      ("bucketed", [(1, 1), (9, 9)])]:
    elapsed = sum(max(batch) for batch in batches)
    useful = sum(sum(batch) for batch in batches)
    occupancy = useful / (2 * elapsed)
    print(name, elapsed, round(occupancy, 4))  # 18/.5556, 10/1.0

# One dedicated continuously active worker/domain, deterministic service times,
# completions counted in (0, 8], no overhead or cancellation.
fast, slow = 8 // 1, 8 // 4
print("completion mix", fast / (fast + slow), slow / (fast + slow))  # .8, .2
# Changing worker allocation, quota/barrier policy or resource sharing changes
# these results. No unbiasedness or real GPU utilization claim follows.
