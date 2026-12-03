"""AT2: architecture and logical-position records, not PyTorch execution."""


def group_mapping(query_heads, kv_heads):
    if kv_heads <= 0 or query_heads % kv_heads:
        raise ValueError('This toy uses equal-sized GQA groups')
    group_size = query_heads // kv_heads
    return [h // group_size for h in range(query_heads)]


def projection_weights(width, query_heads, kv_heads, head_dim):
    if query_heads * head_dim != width:
        raise ValueError('Declared Q/output widths must equal model width')
    return 2 * width * width + 2 * width * kv_heads * head_dim


def causal_rows(past_length, new_length):
    return [[key <= past_length + row for key in range(past_length + new_length)]
            for row in range(new_length)]


def main():
    print('Hq=4,Hkv=1 head mapping:', group_mapping(4, 1))
    print('D=8,Dh=2 MHA weights:', projection_weights(8, 4, 4, 2))
    print('D=8,Dh=2 MQA weights:', projection_weights(8, 4, 1, 2))
    print('Past=3,new=2,correct visibility:', causal_rows(3, 2))
    print('Upper-left triangle would be:', [[j <= i for j in range(5)] for i in range(2)])
    print('SDPA2.15 True=allowed; MHA2.15 boolean masks True=blocked.')
    print('Documentation contracts only; no backend/mask/dropout call was made.')


if __name__ == '__main__':
    main()
