PLANS = [

    {
        "id": 1,
        "name": "Free",
        "billing_cycle": "free",
        "price": 0,
        "monthly_limit": 3,
        "popular": False,
        "features": [
            "1 AI Set",
            "Ollama Support",
            "Basic AI Playlist Generation",
            "TXT Export",
            "Dashboard Access",
            "My Library"
        ]
    },

    {
        "id": 2,
        "name": "Pro Monthly",
        "billing_cycle": "monthly",
        "price": 549,
        "monthly_limit": -1,
        "popular": True,
        "features": [
            "Unlimited AI Sets",
            "Ollama Support",
            "Premium AI Models",
            "Advanced Playlist Generation",
            "PDF Export",
            "Rekordbox Export",
            "BPM Suggestions",
            "Harmonic Mixing",
            "Priority Support"
        ]
    },

    {
        "id": 3,
        "name": "Pro Yearly",
        "billing_cycle": "yearly",
        "price": 4999,
        "monthly_limit": -1,
        "popular": False,
        "features": [
            "Unlimited AI Sets",
            "Everything in Pro Monthly",
            "PDF Export",
            "Rekordbox Export",
            "BPM Suggestions",
            "Harmonic Mixing",
            "Priority Support",
            "Save ₹1,589 / Year"
        ]
    }

]


def get_plans():

    return PLANS