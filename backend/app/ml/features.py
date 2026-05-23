import pandas as pd
import math

def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["date"] = pd.to_datetime(df["date"])
    df["day_of_week"]  = df["date"].dt.dayofweek
    df["is_weekend"]   = (df["day_of_week"] >= 5).astype(int)
    df["day_of_month"] = df["date"].dt.day
    df["month"]        = df["date"].dt.month
    df["amount_log"]   = df["amount"].apply(
                             lambda x: math.log(max(x, 0.01)))
    return df