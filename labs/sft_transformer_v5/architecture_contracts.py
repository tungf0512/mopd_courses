"""TF1: finite shapes/visibility, not an implementation of BERT or a seq2seq model."""


def attention_shapes(batch, query_length, key_length, heads, head_width):
    dims = (batch, query_length, key_length, heads, head_width)
    if any(type(d) is not int or d <= 0 for d in dims):
        raise ValueError('Positive integer dimensions required.')
    b, tq, tk, h, d = dims
    return {'Q': (b, h, tq, d), 'K/V': (b, h, tk, d),
            'scores': (b, h, tq, tk), 'concatenated': (b, tq, h*d)}


def visibility(query_positions, key_positions, causal):
    if type(causal) is not bool:
        raise ValueError('Declare a boolean causal convention.')
    return [[not causal or k <= q for k in key_positions] for q in query_positions]


def tied_gradient(input_path, output_path):
    if len(input_path) != len(output_path):
        raise ValueError('Two contributions to the same parameter vector must match.')
    return [a+b for a, b in zip(input_path, output_path)]


def main():
    print('self shapes:', attention_shapes(2, 3, 3, 2, 4))
    print('cross shapes:', attention_shapes(2, 3, 4, 2, 4))
    print('encoder self:', visibility(range(3), range(3), False))
    print('decoder self:', visibility(range(3), range(3), True))
    print('decoder cross to source:', visibility(range(2), range(3), False))
    print('cached queries at positions 3/4:', visibility([3, 4], range(5), True))
    print('illustrative shared-parameter gradient sum:', tied_gradient([1, 0, 0], [0.2, -0.4, 0.2]))


if __name__ == '__main__':
    main()
