"""BP3: analytic paths and declared storage records; does not emulate PyTorch."""


def linear_path(w, x, freeze_weight=False, detach_prediction=False):
    z = w*x
    if detach_prediction:
        return {'loss': z*z, 'dx_through_original_graph': None, 'dw_through_original_graph': None}
    return {'loss': z*z, 'dx_through_original_graph': 2*z*w,
            'dw_through_original_graph': None if freeze_weight else 2*z*x}


def main():
    print('ordinary analytic paths:', linear_path(2, 3))
    print('weight excluded, input path retained:', linear_path(2, 3, freeze_weight=True))
    print('prediction detached from original graph:', linear_path(2, 3, detach_prediction=True))
    # None here denotes an intentionally excluded path in a record, not a framework runtime observation.
    x, direction = 2, 3
    print('L=x^3: gradient / Hessian / HVP:', 3*x*x, 6*x, 6*x*direction)
    print('two recomputed x^3 backwards at x2, no reset: accumulated derivative:', 2*(3*x*x))
    print('three distinct questions:', ['Does a derivative path exist?', 'Is an intermediate gradient stored?', 'Does this optimizer own the parameter?'])
    print('checkpoint replay artifact:', ['same function', 'required primal values', 'RNG policy', 'mutable buffers', 'device behavior'])


if __name__ == '__main__':
    main()
