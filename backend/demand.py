import math


def demand_curve():
    # Returns (hours, demand_mw): a simulated 24-hour demand curve in MW.
    # Base load of 26,000 MW, plus a morning peak (~7am) and a bigger
    # evening peak (~7pm), each shaped like a bell curve using math.exp.
    hours = list(range(24))
    demand = [
        round(
            26000
            + 4000 * math.exp(-((h - 7) ** 2) / 6)
            + 6000 * math.exp(-((h - 19) ** 2) / 5)
        )
        for h in hours
    ]
    return hours, demand
