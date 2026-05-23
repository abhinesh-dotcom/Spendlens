import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from .features import build_features

CLUSTER_NAMES = {
    0: "Weekend splurge",
    1: "Subscriptions",
    2: "Groceries & essentials",
    3: "Work lunches",
    4: "Misc"
}

def run_clustering(df: pd.DataFrame, n_clusters: int = 5):
    if len(df) < n_clusters:
        df["cluster_id"]   = 0
        df["cluster_name"] = "Misc"
        return df

    df = build_features(df)
    features = df[["amount_log", "day_of_week",
                   "is_weekend", "day_of_month"]]

    scaler = StandardScaler()
    X = scaler.fit_transform(features)

    model = KMeans(n_clusters=n_clusters,
                   random_state=42, n_init=10)
    df["cluster_id"]   = model.fit_predict(X)
    df["cluster_name"] = df["cluster_id"].map(CLUSTER_NAMES)
    return df