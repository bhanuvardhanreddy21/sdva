from common import np, plt, finish
from statsmodels.tsa.seasonal import seasonal_decompose
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.stattools import adfuller

rng = np.random.default_rng(47)
t = np.arange(72)
series = 80 + 0.6*t + 9*np.sin(2*np.pi*t/12) + rng.normal(0, 2, 72)
parts = seasonal_decompose(series, period=12, extrapolate_trend="freq")
smooth = np.convolve(series, np.ones(4)/4, mode="valid")
model = ARIMA(series, order=(2, 1, 1)).fit()
forecast = model.forecast(6)
adf = adfuller(np.diff(series))[1]
plt.plot(t, series, label="Observed")
plt.plot(t, parts.trend, label="Trend")
plt.plot(t[3:], smooth, label="4-month average", alpha=0.7)
plt.plot(np.arange(72, 78), forecast, label="Forecast")
plt.xlabel("Month")
plt.legend()
finish("Time series analysis",
       f"First-difference ADF p={adf:.4f}, forecast mean={forecast.mean():.2f}")
