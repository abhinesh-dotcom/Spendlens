export type Transaction = {
  id: number;
  date: string;
  merchant: string;
  amount: number;
  cluster_id: number | null;
  cluster_name: string | null;
  is_anomaly: number;
};

export type Cluster = {
  cluster_id: number;
  name: string;
  total: number;
  count: number;
};

export type Anomaly = {
  id: number;
  date: string;
  merchant: string;
  amount: number;
};