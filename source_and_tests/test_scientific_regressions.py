"""Numerical checks for mistakes found during the course-wide scientific review."""

import math

import pytest
import torch
from playwright.sync_api import expect

from browser_helpers import go_to_lesson


def example_namespace(page, lesson_id, title_fragment):
    code = page.evaluate("""({id,title}) => LESSONS.find(l=>l.id===id).blocks
        .find(b=>b.t==='code' && b.title.toLowerCase().includes(title.toLowerCase())).solution""",
        {'id': lesson_id, 'title': title_fragment})
    namespace = {}
    exec(compile(code, f'{lesson_id}-example.py', 'exec'), namespace)
    return namespace


def test_pipeline_idle_fraction_is_not_overhead_ratio(page):
    ns = example_namespace(page, 'sys-parallel', 'pipeline')
    assert ns['bubble_overhead'](4, 1) == 3
    assert ns['idle_fraction'](4, 1) == pytest.approx(0.75)
    for stages in [1, 2, 4, 8]:
        for microbatches in [1, 4, 8, 32]:
            assert 0 <= ns['idle_fraction'](stages, microbatches) < 1
    go_to_lesson(page, 'sys-parallel')
    widget = page.locator('.viz[data-viz="bubble"]')
    widget.locator('input[type="range"]').evaluate(
        "el=>{el.value='1';el.dispatchEvent(new Event('input',{bubbles:true}));}")
    expect(widget.locator('.viz-note')).to_contain_text('75')
    cy = float(widget.locator('.viz-svg > circle').get_attribute('cy'))
    assert 0 <= cy <= 170, 'A fraction above 100% pushed the point outside its SVG'


def test_ppo_clips_a_surrogate_not_the_policy_ratio(page):
    ns = example_namespace(page, 'rl-ppo', 'Clipped surrogate')
    logp = torch.tensor([math.log(0.4)], requires_grad=True)
    old_logp = torch.tensor([math.log(0.2)])
    loss = ns['ppo_loss'](logp, old_logp, torch.tensor([1.0]))
    loss.backward()
    assert torch.exp(logp - old_logp).item() == pytest.approx(2)
    assert loss.item() == pytest.approx(-1.2)
    assert logp.grad.item() == pytest.approx(0)


def test_pass_at_k_matches_finite_combinatorics_and_rejects_invalid_inputs(page):
    ns = example_namespace(page, 'rlvr', 'pass@k')
    estimate = ns['pass_at_k']
    for n, correct, k in [(8, 3, 1), (8, 3, 4), (16, 2, 8), (10, 10, 5)]:
        assert estimate(n, correct, k) == pytest.approx(ns['brute'](n, correct, k))
    assert estimate(10, 0, 4) == 0
    with pytest.raises(ValueError):
        estimate(10, 2, 11)


def test_fp16_smallest_normal_is_not_the_underflow_to_zero_threshold(page):
    ns = example_namespace(page, 'sys-precision', 'dynamic range')
    np_from_example = ns['np']
    info = np_from_example.finfo(np_from_example.float16)
    assert 0 < np_from_example.float16(1e-6) < info.smallest_normal
    assert np_from_example.float16(1e-8) == 0
