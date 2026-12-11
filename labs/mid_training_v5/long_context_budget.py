"""MT4: dense score geometry and packing visibility; no kernel execution."""


def geometry(batch, length):
    if batch <= 0 or length <= 0:
        raise ValueError("Positive batch and length required")
    return batch * length, batch * length ** 2


def visible_keys(document_ids, query, isolate_documents):
    if not 0 <= query < len(document_ids):
        raise ValueError("Query outside the packed sequence")
    return [key for key in range(query + 1)
            if not isolate_documents or document_ids[key] == document_ids[query]]


def main():
    baseline = geometry(16, 1024)
    fixed_tokens = geometry(4, 4096)
    fixed_batch = geometry(16, 4096)
    for name, result in [("baseline", baseline), ("fixed tokens", fixed_tokens),
                         ("fixed batch", fixed_batch)]:
        print(name, "tokens / dense score elements =", result)
    print("Fixed-token / fixed-batch score ratios:",
          fixed_tokens[1] / baseline[1], fixed_batch[1] / baseline[1])
    documents = ["A", "A", "B", "B"]  # One contiguous span per document.
    print("Query 2, global causal keys:", visible_keys(documents, 2, False))
    print("Query 2, document-isolated keys:", visible_keys(documents, 2, True))
    print("Expected ratios 4 / 16; keys [0,1,2] / [2].")
    print("Score counts are not latency, peak memory or KV cache measurements.")


if __name__ == "__main__":
    main()
