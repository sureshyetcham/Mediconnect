"""Symptom text -> suggested specialization (TF-IDF + Logistic Regression)."""
from functools import lru_cache
from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

EMERGENCY = ("chest pain", "can't breathe", "cannot breathe", "unconscious", "severe bleeding",
             "stroke", "seizure", "suicid")


@lru_cache(maxsize=1)
def model():
    df = pd.read_csv(Path(__file__).with_name("symptoms.csv"))
    pipe = make_pipeline(TfidfVectorizer(stop_words="english", ngram_range=(1, 2)),
                         LogisticRegression(C=10, max_iter=1000))
    return pipe.fit(df["text"], df["specialization"])


def suggest(text):
    pipe = model()
    urgent = any(word in text.lower() for word in EMERGENCY)
    # No known words: do not guess, send to general medicine.
    if pipe[0].transform([text]).nnz == 0:
        return {"specialization": "general-medicine", "urgent": urgent}
    return {"specialization": str(pipe.predict([text])[0]), "urgent": urgent}
