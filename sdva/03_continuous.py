from common import np, plt, finish
from scipy.stats import norm, expon

rng = np.random.default_rng(43)
x = np.linspace(0, 15, 300)
normal = norm.pdf(x, loc=6, scale=1.8)
exponential = expon.pdf(x, scale=3)
samples = rng.exponential(3, size=(4000, 30)).mean(axis=1)
plt.plot(x, normal, label="Normal")
plt.plot(x, exponential, label="Exponential")
plt.hist(samples, bins=35, density=True, alpha=0.4,
         label="Sample means")
plt.xlabel("Value")
plt.ylabel("Density")
plt.legend()
finish("Continuous distributions",
       f"Mean of sample means={samples.mean():.3f}, SE={samples.std():.3f}")
