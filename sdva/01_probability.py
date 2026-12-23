from common import np, plt, finish
from itertools import product

rng = np.random.default_rng(42)
space = list(product("HT", repeat=3))
p = sum(row.count("H") == 2 for row in space) / len(space)
a = {i for i, row in enumerate(space) if row[0] == "H"}
b = {i for i, row in enumerate(space) if row[1] == "H"}
union = len(a | b) / len(space)
conditional = len(a & b) / len(b)
heads = rng.binomial(1, 0.5, 10000)
running = np.cumsum(heads) / np.arange(1, len(heads) + 1)
prior, sensitivity, false_positive = 0.02, 0.95, 0.04
posterior = sensitivity * prior / (
    sensitivity * prior + false_positive * (1 - prior))
plt.plot(running, label="Empirical")
plt.axhline(0.5, color="red", linestyle="--", label="Expected")
plt.xscale("log")
plt.xlabel("Number of tosses")
plt.ylabel("Probability of heads")
plt.legend()
finish("Probability computation",
       f"P(2 heads)={p:.3f}, union={union:.3f}, "
       f"P(A|B)={conditional:.3f}, posterior={posterior:.3f}")
