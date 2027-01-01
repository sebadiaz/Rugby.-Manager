"""Contrôle sur une troisième graine, sans réajuster les seuils."""
import csv
import pression_ligne as p

def main():
    limits = p.calibrate()
    with (p.HERE / "validation.csv").open("w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["cas", "indice", "fausse_alerte", "sensibilite", "ecart", "bas95",
                      "haut95", "precision_si_10pct", "abstention"])
        for case in p.CASES:
            data = p.sample(12903, case)
            for i in (4, 5):
                out.writerow([case, p.METHODS[i], *p.metrics(data, i, limits[i]),
                              p.mean(a[i] == float("-inf") for a, _ in data)])


if __name__ == "__main__":
    main()
