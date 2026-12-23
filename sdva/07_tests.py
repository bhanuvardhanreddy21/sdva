from common import np, plt, finish
from scipy.stats import ttest_ind, chi2_contingency

a = np.array([68, 72, 75, 74, 79, 81, 77, 70])
b = np.array([73, 78, 80, 82, 84, 76, 79, 85])
test = ttest_ind(a, b, equal_var=False)
counts = np.array([[24, 16], [18, 22]])
chi, p, df, expected = chi2_contingency(counts)
plt.boxplot([a, b], tick_labels=["Group A", "Group B"])
plt.ylabel("Score")
finish("Student t and chi-square tests",
       f"Welch t={test.statistic:.3f}, p={test.pvalue:.3f}; chi2={chi:.3f}, p={p:.3f}")
