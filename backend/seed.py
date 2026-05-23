import requests
import random
from datetime import date, timedelta

# Change this to your user ID after registering
USER_ID = 1

merchants = [
    "Swiggy", "Zomato", "Amazon", "Netflix", "Spotify",
    "More Supermarket", "DMart", "BookMyShow", "Uber", "PhonePe",
    "BigBasket", "Blinkit", "Myntra", "Flipkart", "Hotstar"
]

base = date(2025, 3, 1)

for i in range(60):
    txn_date = base + timedelta(days=random.randint(0, 30))
    amount = round(random.uniform(50, 5000), 2)
    merchant = random.choice(merchants)

    requests.post(
        f"http://localhost:8000/api/transactions/?user_id={USER_ID}",
        json={
            "date": str(txn_date),
            "merchant": merchant,
            "amount": amount,
            "category": None
        }
    )

print(f"✅ Seeded 60 transactions for user {USER_ID}!")