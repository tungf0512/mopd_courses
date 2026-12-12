"""O8: supplied true/model laws and error proxies, not trained-model uncertainty."""


def main():
    true_good = [0.6, 0.1]
    predicted_good = [0.6, 0.9]
    true_values = [10 * p for p in true_good]
    model_values = [10 * p for p in predicted_good]
    actual_tv = [abs(p - q) for p, q in zip(true_good, predicted_good)]
    oracle_lower = [value - 10 * error for value, error in zip(model_values, actual_tv)]
    proxy_lower = [value - 10 * 0.05 for value in model_values]
    print("True / model values:", true_values, model_values)
    print("Actual TV / oracle-adjusted values:", actual_tv, oracle_lower)
    print("Proxy-adjusted values:", proxy_lower)
    ensemble_probabilities = [0.9, 0.9]
    print("Ensemble range:", max(ensemble_probabilities) - min(ensemble_probabilities))
    print("Models agree; true B probability is still .1 in this supplied example.")
    for horizon in [1, 5, 20]:
        print("Path-error union bound for epsilon=.1,H=", horizon, min(1, horizon * 0.1))
    print("The bound assumes uniform conditional errors; a proxy is not that bound.")


if __name__ == "__main__":
    main()
