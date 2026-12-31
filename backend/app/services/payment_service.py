# Prices in INR. Grants are administered separately from payment collection.
PLANS = {
    "Free": (0, 0, 0, 1, 0),
    "Starter": (1199, 999, 12999, 10, 10),
    "Pro": (2399, 1999, 25999, 25, 25),
    "Elite": (3499, 2999, 37799, 50, 40),
    "Ultimate": (5499, 4499, 59399, 100, 65),
}


def get_plans():
    return [
        dict(
            name=name,
            price=price,
            launch=launch,
            annual=annual,
            limit=limit,
            credits=credits,
            features=["Library and TXT export"]
            + (["Backup tracks and DJ exports"] if credits else [])
            + (["ZIP and exclusive tracks"] if credits >= 25 else []),
        )
        for name, (price, launch, annual, limit, credits) in PLANS.items()
    ]
