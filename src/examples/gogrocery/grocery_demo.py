"""Parse an invented listing and solve a small integer grocery model."""

from html.parser import HTMLParser
from itertools import product
from pathlib import Path
from statistics import mean, pstdev


class CatalogParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == "article" and "data-name" in fields:
            self.items.append({
                "name": fields["data-name"],
                "group": fields["data-group"],
                "portions": int(fields["data-portions"]),
                "prices": list(map(int, fields["data-prices"].split(","))),
            })


def cheapest_basket(items, days=7, budget=2000, week=7):
    needs = {"Grains": 2 * days, "Protein": days, "Produce": days}
    best = None
    for quantities in product(range(4), repeat=len(items)):
        cost = sum(q * item["prices"][week] for q, item in zip(quantities, items))
        portions = sum(q * item["portions"] for q, item in zip(quantities, items))
        if cost > budget or portions > 70:
            continue
        supplied = {
            group: sum(q * item["portions"] for q, item in zip(quantities, items)
                       if item["group"] == group)
            for group in needs
        }
        if all(supplied[group] >= need for group, need in needs.items()):
            candidate = (cost, portions, quantities)
            if best is None or candidate[:2] < best[:2]:
                best = candidate
    return best


def price_index(items, group):
    selected = [item for item in items if item["group"] == group]
    return [mean(100 * item["prices"][week] / item["prices"][0]
                 for item in selected) for week in range(8)]


if __name__ == "__main__":
    parser = CatalogParser()
    parser.feed(Path(__file__).with_name("sample-listing.html").read_text())
    items = parser.items
    basket = cheapest_basket(items)
    if basket is None:
        print("No basket meets these constraints.")
    else:
        cost, portions, quantities = basket
        print(f"Basket: ${cost / 100:.2f}, {portions} portions")
        for quantity, item in zip(quantities, items):
            if quantity:
                print(f"  {quantity} x {item['name']}")
    for group in ("Grains", "Protein", "Produce"):
        index = price_index(items, group)
        print(f"{group}: illustrative price variability {100 * pstdev(index) / mean(index):.1f}%")
