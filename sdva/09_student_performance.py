from common import np, plt, finish
from scipy.stats import linregress, ttest_ind

rng = np.random.default_rng(49)
hours = rng.uniform(2, 10, 50)
scores = 42 + 4.5*hours + rng.normal(0, 7, 50)
fit = linregress(hours, scores)
low, high = scores[hours < 6], scores[hours >= 6]
test = ttest_ind(low, high, equal_var=False)
plt.scatter(hours, scores)
plt.plot(hours, fit.intercept + fit.slope*hours, color="red")
plt.xlabel("Study hours")
plt.ylabel("Score")
finish("Student performance",
       f"r={fit.rvalue:.3f}, group t p={test.pvalue:.4f}")
