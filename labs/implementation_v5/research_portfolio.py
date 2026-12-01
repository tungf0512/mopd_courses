"""D5/MR9/MR10: three reproducible TOY project artifacts, not LLM benchmarks.
All generated metrics identify their origin. No upstream frameworks are invoked.
"""
import argparse
import hashlib
import json
from pathlib import Path
import platform
import numpy as np


def sigmoid(x):
    return np.exp(-np.logaddexp(0., -x))


def tokenizer_mask_project():
    rows = []
    for text in ['Tiếng Việt', '  space\n', '🙂']:
        payload = text.encode('utf-8')
        rows.append({'text':text,'bytes':list(payload),'roundtrip':payload.decode('utf-8')==text})
    return {'kind':'byte_codec_contract_not_BPE','samples':rows,
            'shifted_mask_example':{'raw_mask':[0,0,0,1,1],'target_mask':[0,0,1,1]}}


def ppo_grpo_project():
    # One fixed behavior batch; not a training or algorithm-quality comparison.
    rewards = np.array([[1.,0.],[1.,1.],[0.,0.],[1.,1.]])
    scores = rewards - .5  # Bernoulli score w.r.t. logit at behavior p=.5
    ppo_signal = rewards - .5  # exact value baseline for this bandit
    centered = rewards - rewards.mean(axis=1,keepdims=True)
    sd = rewards.std(axis=1,keepdims=True)
    grpo_signal = np.divide(centered, sd, out=np.zeros_like(centered), where=sd>0)
    return {'kind':'fixed_batch_gradient_diagnostic_beta0_ratio1', 'rewards':rewards.tolist(),
            'ppo_value_baseline_gradient':float((scores*ppo_signal).mean()),
            'grpo_population_std_gradient':float((scores*grpo_signal).mean()),
            'population_return_gradient_at_p05':.25,
            'warning':'One fixed batch has sampling variation; no training quality or universal ordering is inferred.'}


def retention_project():
    # Shared parameter gives logits theta and -theta: intentionally conflicting capacity.
    def evaluate(theta):
        return {'A_success_probability':float(sigmoid(theta)), 'B_success_probability':float(sigmoid(-theta))}
    theta = 0.
    history = [{'phase':'base',**evaluate(theta)}]
    for _ in range(30):
        theta += .2 * (.9 - sigmoid(theta))
    history.append({'phase':'A',**evaluate(theta)})
    learned_a = theta
    for _ in range(30):
        theta -= .2 * (.85 - sigmoid(-theta))
    history.append({'phase':'B_no_replay',**evaluate(theta)})
    replay_theta = learned_a
    for _ in range(30):
        replay_theta += .2 * (.25 * (.9 - sigmoid(replay_theta)) - .75 * (.85 - sigmoid(-replay_theta)))
    return {'kind':'synthetic_shared_scalar_teacher_distillation','history':history,
            'phase_B_with_25_percent_A_replay':evaluate(replay_theta),
            'warning':'Tasks deliberately conflict in this one-parameter family; this is not evidence of retention on LLMs.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=Path('portfolio_demo'))
    args = parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    config = {'source_sha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
              'source_policy':'Original local toy; no upstream framework is executed',
              'seed':0,'data':'deterministic synthetic fixtures','execution':'CPU toy only',
              'projects':['tokenizer-mask','ppo-grpo-fixed-batch','routing-retention'],
              'training_seed_uncertainty':'not estimated; no stochastic training runs',
              'limitations':['no LLM training','no upstream RL framework execution','no benchmark claims']}
    payload = {'tokenizer-mask':tokenizer_mask_project(),'ppo-grpo-fixed-batch':ppo_grpo_project(),
               'routing-retention':retention_project()}
    for name,value in payload.items():
        (args.output/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    (args.output/'config.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n')
    manifest = {p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in args.output.glob('*.json') if p.name!='manifest.json'}
    manifest['environment']={'python':platform.python_version(),'numpy':np.__version__}
    (args.output/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print('TOY artifacts written:', args.output.resolve())
    print(json.dumps(config,ensure_ascii=False,indent=2))


if __name__ == '__main__':
    main()
