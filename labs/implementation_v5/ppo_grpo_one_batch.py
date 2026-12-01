"""R3/R4/R10/GRPO: declare every axis, mask and reduction of a toy batch.
Population group std is used here intentionally; not an upstream-default claim.
"""
import math
import torch


def group_advantages(rewards, group_ids, eps=1e-8):
    out = torch.zeros_like(rewards)
    for group in torch.unique(group_ids):
        ix = group_ids == group
        values = rewards[ix]
        if len(values) < 2:
            # Explicit fallback: no relative policy signal for a singleton.
            continue
        centered = values - values.mean()
        scale = values.std(unbiased=False)
        if scale > eps:
            out[ix] = centered / scale
    return out.detach()


def sequence_mean(values, mask):
    counts = mask.sum(dim=-1)
    if torch.any(counts <= 0):
        raise ValueError('Every response must have at least one valid token')
    return ((values * mask).sum(dim=-1) / counts).mean()


def clipped_loss(logp, old_logp, advantages, mask, eps=0.2):
    ratio = (logp - old_logp.detach()).exp()
    raw = ratio * advantages.detach()
    clipped = ratio.clamp(1 - eps, 1 + eps) * advantages.detach()
    return -sequence_mean(torch.minimum(raw, clipped), mask)


def k3_sample(logp, reference_logp):
    delta = reference_logp.detach() - logp
    return torch.expm1(delta) - delta


def gae(deltas, trace_masks, gamma=0.9, lam=1.0):
    # deltas already include a separate bootstrap mask; this argument is TRACE only.
    out = torch.zeros_like(deltas)
    carry = torch.zeros((), dtype=deltas.dtype)
    for t in reversed(range(len(deltas))):
        carry = deltas[t] + gamma * lam * trace_masks[t] * carry
        out[t] = carry
    return out


def main():
    dtype = torch.float64
    rewards, groups = torch.tensor([1., 0.], dtype=dtype), torch.tensor([0, 0])
    advantage = group_advantages(rewards, groups)
    mask = torch.tensor([[1., 1., 0.], [1., 1., 0.]], dtype=dtype)
    logits = torch.nn.Parameter(torch.zeros((2, 3, 2), dtype=dtype))
    optimizer = torch.optim.SGD([logits], lr=.1)
    logp = logits.log_softmax(-1)[..., 0]
    ratios = torch.tensor([[1.3, .7, 10.], [1.3, .7, 10.]], dtype=dtype)
    # Defines valid old selected-action probabilities .5/ratio (<1 for this fixture).
    old_logp = (logp - ratios.log()).detach()
    loss = clipped_loss(logp, old_logp, advantage[:, None], mask)
    loss.backward()
    print('advantages / clipped policy loss:', advantage.tolist(), loss.item())
    torch.testing.assert_close(loss.detach(), torch.tensor(.05, dtype=dtype))
    torch.testing.assert_close(logits.grad[:, 2], torch.zeros((2, 2), dtype=dtype))
    before_update = logits.detach().clone()
    optimizer.step()
    with torch.no_grad():
        after_logp = logits.log_softmax(-1)[..., 0]
        print('one SGD update max displacement:', (logits - before_update).abs().max().item())
        print('ratios after update, old probabilities remain frozen:', (after_logp - old_logp).exp().tolist())
    # For the four-case table, lp is an independent log-ratio coordinate,
    # not a claim that a positive scalar is a normalized log-probability.
    for a in [1., -1.]:
        for r in [.7, 1.3]:
            lp = torch.tensor([[math.log(r)]], dtype=dtype, requires_grad=True)
            value = clipped_loss(lp, torch.zeros_like(lp), torch.tensor([[a]], dtype=dtype), torch.ones_like(lp))
            value.backward()
            print('A / ratio / loss / dloss_dlogp:', a, r, value.item(), lp.grad.item())
    print('constant group:', group_advantages(torch.ones(2), groups).tolist())
    print('singleton fallback:', group_advantages(torch.ones(1), torch.zeros(1, dtype=torch.long)).tolist())
    deltas = torch.tensor([4.6, 100.], dtype=dtype)
    for lam in [.5, 1.]:
        print('lambda / correct trace / leaking trace:', lam,
              gae(deltas, torch.tensor([0., 0.]), lam=lam)[0].item(),
              gae(deltas, torch.tensor([1., 0.]), lam=lam)[0].item())
    # A KL penalty is a separate objective term. Do not infer zero total gradient
    # from a zero relative-reward advantage, or unbiased KL from arbitrary old samples.
    print('k3 at delta .2:', k3_sample(torch.tensor([math.log(.5) - .2]), torch.tensor([math.log(.5)])).item())


if __name__ == '__main__':
    main()
