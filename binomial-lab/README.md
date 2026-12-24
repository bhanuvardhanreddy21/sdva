# Discrete Probability Distributions

A simple, dependency-free educational web app for an undergraduate AIML laboratory.

Open `index.html` in a modern browser. Home and Binomial are functional. Poisson and Geometric are included in the navigation and shown as coming soon.

On the Binomial page, enter a positive whole number of trials and a probability from 0 through 1. The defaults are 20 and 0.35. Invalid entries display a message, and the selected values appear below the inputs.

The parameter panel includes sliders for quick adjustments and a reset button. The trials slider covers 1 through 100. The number field accepts larger values.

The statistics cards show mean, variance, standard deviation, second moment, and skewness. Skewness is undefined when the variance is zero.

The PMF and CDF calculators have separate inputs for k. The graph shows the probability at each integer from 0 through n, with a dashed mean line and hover details. The graph supports up to 10,000 trials. The calculators remain available for larger valid inputs.

For the default parameters, the mean is 7 and the variance is 4.55.

All calculations run locally in the browser.
