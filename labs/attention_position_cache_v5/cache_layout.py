"""KV2: payload/capacity/ownership records. No memory profiling or serving engine."""
from math import ceil


def payload(layers, batch, kv_heads, length, head_dim, element_bytes):
    return 2 * layers * batch * kv_heads * length * head_dim * element_bytes


def page_address(position, page_size, block_table):
    logical_block, offset = divmod(position, page_size)
    return block_table[logical_block], offset


def main():
    print('tiny MQA payload bytes:', payload(2, 1, 1, 4, 2, 2))
    print('tiny MHA payload bytes:', payload(2, 1, 4, 4, 2, 2))
    for length in [128000, 131072]:
        print('T=', length, 'GiB by Hkv32/8/1:',
              [payload(32, 1, h, length, 128, 2) / 2**30 for h in [32, 8, 1]])
    lengths, page_size = [5, 3], 4
    slots = sum(ceil(length / page_size) for length in lengths) * page_size
    print('paged slots/used/slack:', slots, sum(lengths), slots - sum(lengths))
    print('logical position4 in table[7,2]:', page_address(4, 4, [7, 2]))
    shared = [1, 2]
    wrong_a = wrong_b = shared
    wrong_a.append(3)
    print('shared mutable list leaks into B:', wrong_b)
    prefix = (1, 2)
    tail_a, tail_b = [3], [4]
    print('immutable prefix/separate tails:', prefix + tuple(tail_a), prefix + tuple(tail_b))
    old_beams = [(10, 11), (20, 21), (30, 31)]
    parents = [2, 0, 2]
    print('reordered immutable histories:', [old_beams[i] for i in parents])
    print('Real beams also reorder every layer K/V and sequence metadata.')


if __name__ == '__main__':
    main()
