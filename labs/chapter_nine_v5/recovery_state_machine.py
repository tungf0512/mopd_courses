"""Sequential in-memory state-machine illustration, not a durable service.

The method below models an ATOMIC effect-plus-dedup commit as an assumption.
It cannot establish crash safety, concurrency safety or exactly-once delivery.
"""


class CounterService:
    def __init__(self):
        self.value = 0
        self.completed = {}

    def increment(self, operation_id, amount):
        if operation_id in self.completed:
            old_amount, result = self.completed[operation_id]
            if old_amount != amount:
                raise ValueError("Same ID with different intent")
            return result
        self.value += amount
        self.completed[operation_id] = (amount, self.value)
        return self.value


service = CounterService()
first = service.increment("request-7/op-1", 1)
# Suppose caller loses this reply, while the modeled server commit survives.
retry = service.increment("request-7/op-1", 1)
second_intended_action = service.increment("request-7/op-2", 1)
print(first, retry, second_intended_action, service.value)  # 1, 1, 2, 2
# Same payload with a NEW intent ID is allowed to create another effect.

durable_tokens = [11, 22, 33]
cache_prefix_length = 5
if cache_prefix_length > len(durable_tokens):
    recovery_plan = "discard mismatched cache; prefill durable prefix"
else:
    recovery_plan = "replay missing suffix before next-token generation"
print(recovery_plan)
# Cached results alone cannot reconstruct a lost sandbox filesystem or process.
