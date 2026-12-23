from common import np, plt, finish
from scipy.stats import norm, binom

rng = np.random.default_rng(52)
measurements = rng.normal(10, 0.15, 120)
lower, upper = 9.7, 10.3
defects = np.sum((measurements < lower) | (measurements > upper))
prob = norm.cdf(lower, 10, 0.15) + norm.sf(upper, 10, 0.15)
tail = binom.sf(defects - 1, len(measurements), prob)
plt.hist(measurements, bins=24, alpha=0.7)
plt.axvline(lower, color="red", linestyle="--")
plt.axvline(upper, color="red", linestyle="--")
plt.xlabel("Measured dimension")
plt.ylabel("Frequency")
finish("Quality control",
       f"Defects={defects}/120, expected rate={prob:.4f}, tail p={tail:.4f}")
