from common import np, plt, finish
from scipy.stats import poisson

rng = np.random.default_rng(53)
days = np.arange(35)
rate = 8 + 22*np.exp(-((days-16)/7)**2)
cases = rng.poisson(rate)
rolling = np.convolve(cases, np.ones(5)/5, mode="valid")
peak = int(np.argmax(cases))
prob = poisson.pmf(int(cases.mean()), cases.mean())
plt.plot(days, cases, "o-", label="Simulated cases")
plt.plot(days[4:], rolling, label="5-day average")
plt.xlabel("Day")
plt.ylabel("Cases")
plt.legend()
finish("Epidemic data simulation",
       f"Peak day={peak}, mean={cases.mean():.2f}, central mass={prob:.3f}")
