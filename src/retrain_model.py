
"""
Member 2 - Automatic Model Retraining
Retrains forecasting models whenever the feature dataset changes.
"""

import json
import hashlib
from pathlib import Path
from datetime import datetime, timezone

import train_models as trainer

ROOT = Path(__file__).resolve().parents[1]

FEATURES_FILE = ROOT / "Feature Engineering" / "model_features.csv"
REPORTS_DIR = ROOT / "reports"
STATE_FILE = REPORTS_DIR / "retraining_state.json"


def get_file_hash(path):
    """Create a hash to detect dataset changes."""
    return hashlib.sha256(path.read_bytes()).hexdigest()


def retrain_if_needed():

    if not FEATURES_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {FEATURES_FILE}"
        )

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    current_hash = get_file_hash(FEATURES_FILE)

    previous_hash = None

    if STATE_FILE.exists():
        with open(STATE_FILE, "r") as file:
            state = json.load(file)
            previous_hash = state.get("dataset_hash")

    if current_hash == previous_hash:
        print("Dataset has not changed.")
        print("Retraining is not required.")
        return

    print("Dataset change detected!")
    print("Starting automatic model retraining...")

    trainer.run(
        horizons=trainer.DEFAULT_HORIZONS,
        train_end=trainer.DEFAULT_TRAIN_END
    )

    new_state = {
        "dataset_hash": current_hash,
        "last_retrained": datetime.now(timezone.utc).isoformat()
    }

    with open(STATE_FILE, "w") as file:
        json.dump(new_state, file, indent=4)

    print("\nAutomatic retraining completed successfully!")


if __name__ == "__main__":
    retrain_if_needed()
