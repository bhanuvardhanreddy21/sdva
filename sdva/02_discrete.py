from common import np, plt, finish
from scipy.stats import binom, poisson, geom

x = np.arange(0, 16)
models = {
    "Binomial": binom.pmf(x, 12, 0.35),
    "Poisson": poisson.pmf(x, 3.5),
    "Geometric": geom.pmf(x, 0.3),
}
moments = [binom.stats(12, 0.35, moments="mv"),
           poisson.stats(3.5, moments="mv"),
           geom.stats(0.3, moments="mv")]
for label, probabilities in models.items():
    plt.plot(x, probabilities, marker="o", label=label)
plt.xlabel("Count")
plt.ylabel("Probability mass")
plt.legend()
finish("Discrete distributions",
       "Mean/variance: " + "; ".join(
           f"{float(m):.2f}/{float(v):.2f}" for m, v in moments))
