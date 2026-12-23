from common import np, plt, finish
from scipy.stats import norm

rng = np.random.default_rng(46)
population = rng.normal(50, 8, 20000)
means = rng.choice(population, size=(3000, 64)).mean(axis=1)
sample = population[:64]
se = 8 / np.sqrt(len(sample))
z = (sample.mean() - 50) / se
interval = sample.mean() + np.array([-1, 1]) * 1.96 * se
plt.hist(means, bins=40, density=True, alpha=0.6)
x = np.linspace(46, 54, 200)
plt.plot(x, norm.pdf(x, 50, 1), color="red")
plt.xlabel("Sample mean")
plt.ylabel("Density")
finish("Sampling distributions",
       f"Z={z:.3f}, p={2*norm.sf(abs(z)):.3f}, CI={interval.round(2)}")
