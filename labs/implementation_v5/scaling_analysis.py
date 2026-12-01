"""S5: fit/held-out analysis. Defaults are SYNTHETIC, never measured training results.
Optional CSV columns: parameters,tokens,validation_loss,provenance.
"""
import argparse
import csv
import json
from pathlib import Path
import numpy as np


def fit_power_law(parameters, losses):
    n = np.asarray(parameters, dtype=float)
    y = np.asarray(losses, dtype=float)
    if len(n) < 4 or np.any(n <= 0) or not np.isfinite(y).all():
        raise ValueError('At least four finite observations with positive parameter counts required')
    # Scale N to avoid badly scaled design matrices; this changes a, not alpha.
    reference = float(n.min())
    best = None
    for alpha in np.linspace(.05, 2., 391):
        basis = (n / reference) ** (-alpha)
        coeff = np.linalg.lstsq(np.column_stack([np.ones(len(n)), basis]), y, rcond=None)[0]
        floor, amplitude = coeff
        if floor < 0 or amplitude <= 0:
            continue
        pred = floor + amplitude * basis
        error = float(np.mean((pred - y) ** 2))
        if best is None or error < best['mse']:
            best = {'floor':float(floor),'amplitude':float(amplitude),'alpha':float(alpha),
                    'reference_parameters':reference,'mse':error}
    if best is None:
        raise ValueError('No feasible fit in the declared grid; do not silently report an invalid law')
    return best


def predict(fit, n):
    return fit['floor'] + fit['amplitude'] * (np.asarray(n) / fit['reference_parameters']) ** (-fit['alpha'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--csv', type=Path)
    parser.add_argument('--plot', type=Path, help='Optional diagnostic figure; requires matplotlib in your analysis environment')
    args = parser.parse_args()
    if args.csv:
        with args.csv.open(newline='') as f:
            rows = list(csv.DictReader(f))
        if any(not r.get('provenance') for r in rows):
            raise ValueError('Each row needs provenance: synthetic, or a run/config/log reference')
        n = np.array([float(r['parameters']) for r in rows])
        losses = np.array([float(r['validation_loss']) for r in rows])
        tokens = np.array([float(r['tokens']) for r in rows])
        if np.any(tokens <= 0):
            raise ValueError('Token counts must be positive')
        provenance = sorted({r['provenance'] for r in rows})
    else:
        n = np.array([1,2,4,8,16,32,64,128], dtype=float) * 1e5
        losses = 1.1 + 2.4 * (n / 1e5) ** (-.45) + np.array([.01,-.01,.005,0.,-.003,.004,-.006,.002])
        tokens = np.full(len(n), 2e6)
        provenance = ['SYNTHETIC analytic fixture; no models trained']
    order = np.argsort(n)
    n, losses, tokens = n[order], losses[order], tokens[order]
    if len(n) < 6:
        raise ValueError('Need >=4 fit configurations plus two held-out configurations')
    fit = fit_power_law(n[:-2], losses[:-2])
    predicted = predict(fit, n)
    print(json.dumps({'provenance':provenance,'fit':fit,'tokens':tokens.tolist(),'estimated_6ND_flops':(6*n*tokens).tolist(),
                      'fit_parameters':n[:-2].tolist(),
                      'heldout_parameters':n[-2:].tolist(),'heldout_observed':losses[-2:].tolist(),
                      'heldout_predicted':predicted[-2:].tolist(),
                      'heldout_residual':(losses[-2:]-predicted[-2:]).tolist()}, indent=2))
    if args.plot:
        try:
            import matplotlib.pyplot as plt
        except ImportError as error:
            raise SystemExit('Optional --plot requires matplotlib in a separate analysis environment.') from error
        fig, axes = plt.subplots(1, 2, figsize=(10, 4))
        dense = np.geomspace(n.min(), n.max(), 100)
        axes[0].plot(dense, predict(fit, dense), label='fit from training configurations')
        axes[0].scatter(n[:-2], losses[:-2], label='fit configurations')
        axes[0].scatter(n[-2:], losses[-2:], marker='x', label='held-out configurations')
        axes[0].set(xscale='log', xlabel='parameters (declared convention)', ylabel='validation loss')
        axes[0].legend(fontsize=7)
        axes[1].axhline(0, color='gray', linewidth=1)
        axes[1].scatter(n, losses-predicted)
        axes[1].set(xscale='log', xlabel='parameters', ylabel='observed minus predicted loss')
        fig.suptitle('SYNTHETIC fixture' if args.csv is None else 'User CSV: inspect recorded provenance')
        fig.tight_layout()
        args.plot.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(args.plot, dpi=150, bbox_inches='tight')
        plt.close(fig)
    print('No confidence interval is inferred from one deterministic curve; collect repeated runs/data for uncertainty.')
    print('A one-axis fit does not establish a compute-optimal allocation between N and D.')


if __name__ == '__main__':
    main()
