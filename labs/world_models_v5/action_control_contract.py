"""W5: supplied robot units and horizons; does not send commands to hardware."""
from math import fsum


if __name__ == '__main__':
    velocity, dt = .1, .05  # m/s and s
    print('displacement (m):', velocity * dt)
    camera_delta = (1., 0., 0.)
    world_delta = (-camera_delta[1], camera_delta[0], camera_delta[2])
    print('translation under +90-degree z rotation:', world_delta)
    lo, hi, bins = -.1, .1, 256
    print('half-bin error in metres, no clipping:', (hi - lo) / (2 * bins))
    rate, predicted, executed = 20., 10, 2
    print('prediction / open-loop execution horizons (s):', predicted / rate, executed / rate)
    for action in (-1., 0., 1.):
        loss = fsum([(action + 1) ** 2, (action - 1) ** 2]) / 2
        print('point prediction / expected MSE:', action, loss)
    print('transition-uniform source weights:', 1000 / 1100, 100 / 1100)
    print('robot-uniform source weights:', .5, .5)
    print('No units, safety or calibration guarantee follows from action shape alone.')
