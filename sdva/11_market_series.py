from common import np, plt, finish
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import adfuller

rng = np.random.default_rng(51)
returns = rng.normal(0.0005, 0.012, 100)
prices = 100 * np.exp(np.cumsum(returns))
model = ARIMA(prices[:-10], order=(1, 1, 1)).fit()
forecast = model.forecast(10)
rmse = np.sqrt(np.mean((prices[-10:] - forecast)**2))
adf = adfuller(np.diff(np.log(prices)))[1]
plt.plot(np.arange(100), prices, label="Simulated price")
plt.plot(np.arange(90, 100), forecast, "--", label="Forecast")
plt.legend()
plt.xlabel("Trading day")
finish("Simulated market series",
       f"Holdout RMSE={rmse:.3f}, log-return ADF p={adf:.4f}")
