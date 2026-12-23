from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

def finish(title, message):
    """Save the active figure and print a compact result."""
    out = Path(__file__).resolve().parent / "outputs"
    out.mkdir(exist_ok=True)
    plt.tight_layout()
    plt.savefig(out / (Path(__import__("sys").argv[0]).stem + ".png"), dpi=140)
    plt.close()
    print(title)
    print(message)
