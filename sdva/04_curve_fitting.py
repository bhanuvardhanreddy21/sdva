from common import np, plt, finish

rng = np.random.default_rng(44)
x = np.linspace(0, 8, 24)
y = 1.5 + 0.8*x + 0.35*x*x + rng.normal(0, 1.4, len(x))
scores = []
plt.scatter(x, y, label="Samples")
for degree in (1, 2, 3):
    design = np.vander(x, degree + 1, increasing=True)
    coef = np.linalg.lstsq(design, y, rcond=None)[0]
    fitted = design @ coef
    r2 = 1 - np.sum((y-fitted)**2) / np.sum((y-y.mean())**2)
    scores.append(f"degree {degree}: R2={r2:.3f}")
    plt.plot(x, fitted, label=f"Degree {degree}")
plt.xlabel("Input")
plt.ylabel("Response")
plt.legend()
finish("Least squares fitting", ", ".join(scores))
