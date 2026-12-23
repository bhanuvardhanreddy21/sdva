from common import np, plt, finish
from collections import Counter

docs = ["team goal match", "match coach team",
        "market stock trade", "trade market price"]
labels = ["Sport", "Sport", "Finance", "Finance"]
vocab = set(" ".join(docs).split())
counts = {label: Counter() for label in set(labels)}
for doc, label in zip(docs, labels):
    counts[label].update(doc.split())
query = "market trade".split()
scores = {}
for label, words in counts.items():
    total = sum(words.values()) + len(vocab)
    scores[label] = np.log(0.5) + sum(
        np.log((words[w]+1)/total) for w in query)
names = sorted(scores)
probs = np.exp([scores[n] for n in names])
probs = probs / probs.sum()
plt.bar(names, probs)
plt.ylabel("Posterior probability")
finish("Naive Bayes topic classification",
       f"Predicted topic={names[int(np.argmax(probs))]}")
