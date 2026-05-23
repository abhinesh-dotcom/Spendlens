import pandas as pd
from sklearn.ensemble import IsolationForest
from .features import build_features

def detect_anomalies(df: pd.DataFrame) -> pd.DataFrame:
    if len(df) < 10:
        df["is_anomaly"] = 0
        return df

    df = build_features(df)
    features = df[["amount_log", "day_of_week", "day_of_month"]]

    model = IsolationForest(contamination=0.05, random_state=42)
    preds = model.fit_predict(features)

    df["is_anomaly"] = (preds == -1).astype(int)
    return df