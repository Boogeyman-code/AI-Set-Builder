def get_plans():
    return [
        dict(
            name="Free",
            price=0,
            billing_cycle="lifetime",
            features=["One AI set", "Saved library", "TXT export"],
        ),
        dict(
            name="Pro Monthly",
            price=549,
            billing_cycle="month",
            features=["Unlimited generation"],
        ),
        dict(
            name="Pro Yearly",
            price=4999,
            billing_cycle="year",
            features=["Unlimited generation", "Save ₹1,589 per year"],
        ),
    ]
