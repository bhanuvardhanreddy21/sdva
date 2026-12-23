from common import np, plt, finish
from scipy.stats import pearsonr, spearmanr, linregress

rng = np.random.default_rng(45)
x = np.linspace(2, 20, 32)
y = 4 + 1.7*x + rng.normal(0, 4, len(x))
pearson = pearsonr(x, y).statistic
spearman = spearmanr(x, y).statistic
line = linregress(x, y)
plt.scatter(x, y, label="Observations")
plt.plot(x, line.intercept + line.slope*x, color="red",
         label="Regression")
plt.xlabel("Study hours")
plt.ylabel("Practice score")
plt.legend()
finish("Correlation and regression",
       f"Pearson={pearson:.3f}, Spearman={spearman:.3f}, slope={line.slope:.3f}")
