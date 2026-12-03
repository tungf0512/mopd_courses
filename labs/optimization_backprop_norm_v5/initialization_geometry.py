"""NM3: exact symmetric moments and scale-invariant toy directions, no random init."""
from math import sqrt


def main():
    relu_values = [max(0, z) for z in [-1, 1]]
    mean = sum(relu_values)/2
    second = sum(v*v for v in relu_values)/2
    print('symmetric +/-1 after ReLU: mean / second moment / variance:', mean, second, second-mean*mean)
    fan_in, fan_out = 4, 8
    print('He variance/std:', 2/fan_in, sqrt(2/fan_in))
    print('Xavier variance / uniform bound:', 2/(fan_in+fan_out), sqrt(6/(fan_in+fan_out)))
    print('ideal depth gains c1.1/c0.9,L100:', 1.1**100, 0.9**100)
    eta = 0.1
    for scale in [1, 2]:
        w = [scale, 0]
        gradient = [0, 1/scale]  # L(w)=w2/||w|| at the positive first axis.
        updated = [a-eta*b for a, b in zip(w, gradient)]
        print('scale / gradient / updated / direction ratio:', scale, gradient, updated, updated[1]/updated[0])
    print('inverted dropout keep1/2, input1: mean / second moment:', (0+2)/2, (0+4)/2)
    print('identity residual with branch F(x)=-x: total Jacobian:', 1-1)


if __name__ == '__main__':
    main()
