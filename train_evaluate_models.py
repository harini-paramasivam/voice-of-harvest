"""Train, evaluate, and compare classification models for a crop disease prediction task.

This script is designed to be used in a research-style workflow (Results & Evaluation section).
It is intentionally modular, readable, and easy to adapt to real datasets like PlantVillage.

Features:
- Train multiple classifiers (Logistic Regression, SVM, Random Forest)
- Optional placeholder for a CNN model (deep learning)
- Train/test split
- Evaluation metrics (accuracy, weighted precision/recall/F1)
- Confusion matrix plots (matplotlib only)
- Summary comparison table (pandas DataFrame)
- Optional GridSearchCV tuning
- Optional classification report

Usage:
- Replace `load_dataset()` with your dataset-loading code (preprocessed features or image features).
- Run: python train_evaluate_models.py

"""

from __future__ import annotations

import warnings
from dataclasses import dataclass
from typing import Any, Dict, Iterable, List, Optional, Tuple

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.svm import SVC


# -----------------------------------------------------------------------------
# Configuration / Hyperparameters
# -----------------------------------------------------------------------------

RANDOM_STATE = 42
TEST_SIZE = 0.2

# Hyperparameter search space (only used if `use_grid_search=True`)
GRID_SEARCH_PARAMS = {
    "RandomForest": {
        "n_estimators": [100, 200],
        "max_depth": [None, 10, 20],
        "min_samples_leaf": [1, 2],
    },
    "SVM": {
        "C": [0.1, 1.0, 10.0],
        "gamma": ["scale", "auto"],
        "kernel": ["rbf"],
    },
    # Uncomment and adapt for logistic regression:
    # "LogisticRegression": {
    #     "C": [0.1, 1.0, 10.0],
    #     "solver": ["saga"],
    #     "max_iter": [500],
    # },
}


@dataclass
class EvaluationResult:
    model_name: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix: np.ndarray
    classification_report: Optional[str] = None


@dataclass
class Recommendation:
    treatment: str
    prevention: str


# -----------------------------------------------------------------------------
# Explainability mappings (symptoms + recommendations)
# -----------------------------------------------------------------------------

# Update these mappings to match your dataset labels (e.g., from PlantVillage).
DEFAULT_DISEASE_SYMPTOMS: Dict[str, str] = {
    "Early Blight": "brown circular spots on leaves, leaf yellowing, and leaf drop",
    "Late Blight": "dark lesions and water-soaked patches on leaves and stems",
    "Leaf Spot": "small round spots that merge and cause large necrotic areas",
    "Powdery Mildew": "white powdery coating on leaf surfaces",
    "Healthy": "normal green leaves with no visible lesions",
    # Demo placeholders (for iris demo dataset)
    "setosa": "compact green leaves with no obvious disease symptoms",
    "versicolor": "leaves with slight discoloration and poor growth",
    "virginica": "larger leaves with possible spotting",
}

DEFAULT_RECOMMENDATIONS: Dict[str, Recommendation] = {
    "Early Blight": Recommendation(
        treatment="Apply an approved fungicide and remove infected foliage.",
        prevention="Rotate crops, plant resistant varieties, and avoid overhead irrigation.",
    ),
    "Late Blight": Recommendation(
        treatment="Use systemic fungicides and remove infected plants immediately.",
        prevention="Ensure good air circulation and avoid wet foliage.",
    ),
    "Leaf Spot": Recommendation(
        treatment="Apply copper-based sprays and remove debris around plants.",
        prevention="Improve drainage and space plants to reduce humidity.",
    ),
    "Powdery Mildew": Recommendation(
        treatment="Use sulfur-based treatments and prune dense canopies.",
        prevention="Maintain good air flow and avoid excessive nitrogen fertilization.",
    ),
    "Healthy": Recommendation(
        treatment="No treatment needed. Continue good cultural practices.",
        prevention="Keep monitoring and maintain proper crop nutrition and irrigation.",
    ),
    # Demo placeholders (for iris demo dataset)
    "setosa": Recommendation(
        treatment="No action needed. Monitor for abnormal leaf spots.",
        prevention="Maintain healthy soil and proper watering.",
    ),
    "versicolor": Recommendation(
        treatment="Inspect for pests and treat if needed.",
        prevention="Ensure adequate sunlight and avoid water stress.",
    ),
    "virginica": Recommendation(
        treatment="Check for root rot and improve drainage.",
        prevention="Avoid overwatering and maintain good soil structure.",
    ),
}


def generate_explanation(
    predicted_label: str, symptoms_map: Dict[str, str] = DEFAULT_DISEASE_SYMPTOMS
) -> str:
    """Generate a human-readable explanation for a predicted disease."""

    symptoms = symptoms_map.get(
        predicted_label,
        "symptoms are not available for this category (please update the mapping).",
    )
    return (
        f"The model predicted {predicted_label} due to the presence of {symptoms}."
    )


def get_recommendation(
    predicted_label: str,
    rec_map: Dict[str, Recommendation] = DEFAULT_RECOMMENDATIONS,
) -> Recommendation:
    """Return a recommendation (treatment + prevention) for a predicted disease."""

    return rec_map.get(
        predicted_label,
        Recommendation(
            treatment="No specific treatment available. Consult an expert.",
            prevention="Follow good agricultural practices and monitor crop health regularly.",
        ),
    )


# -----------------------------------------------------------------------------
# Text-to-speech helpers
# -----------------------------------------------------------------------------


def _import_pyttsx3() -> Optional[Any]:
    try:
        import pyttsx3

        return pyttsx3
    except ImportError:  # pragma: no cover
        return None


def _import_gtts() -> Optional[Any]:
    try:
        from gtts import gTTS  # type: ignore

        return gTTS
    except ImportError:  # pragma: no cover
        return None


def init_tts_engine() -> Optional[Any]:
    """Initialize a TTS engine (pyttsx3 preferred, gTTS fallback)."""

    pyttsx3 = _import_pyttsx3()
    if pyttsx3 is not None:
        try:
            engine = pyttsx3.init()
            engine.setProperty("rate", 150)
            engine.setProperty("volume", 0.9)
            return engine
        except Exception:
            pass

    gtts = _import_gtts()
    if gtts is not None:
        return gtts

    print(
        "[WARN] No TTS engine available (pyttsx3 / gTTS not installed). Voice output will be skipped."
    )
    return None


def speak_output(text: str, engine: Optional[Any] = None) -> None:
    """Speak the given text using the provided TTS engine.

    If engine is None, the text is printed but not spoken.

    Args:
        text: The text to speak.
        engine: Either a pyttsx3.Engine instance or the gTTS class.
    """

    if engine is None:
        print("[TTS skipped]", text)
        return

    # pyttsx3 Engine instance
    if hasattr(engine, "say") and hasattr(engine, "runAndWait"):
        engine.say(text)
        engine.runAndWait()
        return

    # gTTS fallback
    if hasattr(engine, "text") or hasattr(engine, "write_to_fp"):
        try:
            tts = engine(text=text, lang="en")  # type: ignore[arg-type]
            import tempfile

            from pathlib import Path

            tmp_dir = Path(tempfile.gettempdir())
            mp3_path = tmp_dir / "tts_output.mp3"
            tts.save(str(mp3_path))

            try:
                from playsound import playsound  # type: ignore

                playsound(str(mp3_path))
            except Exception:
                print(
                    "[WARN] gTTS audio generated, but could not play it automatically."
                    f" MP3 is saved at: {mp3_path}"
                )
        except Exception as exc:
            print("[TTS error]", exc)
        return

    print("[WARN] TTS engine type not recognized; text cannot be spoken.")


def predict_disease(
    model: Any, sample: np.ndarray, class_names: Optional[List[str]] = None
) -> Tuple[str, Optional[float]]:
    """Run inference on a single sample.

    Returns the predicted label name and (optional) confidence/probability.
    """

    sample = np.asarray(sample)
    if sample.ndim == 1:
        sample_2d = sample.reshape(1, -1)
    else:
        sample_2d = sample

    label_index = int(model.predict(sample_2d)[0])
    label_name = (
        class_names[label_index]
        if class_names is not None and 0 <= label_index < len(class_names)
        else str(label_index)
    )

    confidence: Optional[float] = None
    if hasattr(model, "predict_proba"):
        try:
            proba = model.predict_proba(sample_2d)
            confidence = float(np.max(proba, axis=1)[0])
        except Exception:
            confidence = None

    return label_name, confidence


def evaluate_usability(
    include_explanation: bool = False, include_voice: bool = False
) -> float:
    """Simulate a simple usability score (1-5) for a given configuration."""

    base_score = 2.5
    explanation_bonus = 1.0 if include_explanation else 0.0
    voice_bonus = 0.5 if include_voice else 0.0

    # Simulate some minor variability as if different users responded.
    variability = float(np.random.normal(loc=0.0, scale=0.2))
    score = base_score + explanation_bonus + voice_bonus + variability
    return float(np.clip(score, 1.0, 5.0))


# -----------------------------------------------------------------------------
# Modeling helpers
# -----------------------------------------------------------------------------


def load_dataset() -> Tuple[np.ndarray, np.ndarray, List[str]]:
    """Load or generate X and y.

    Replace this with your own loading logic. For example:
    - Read a CSV with extracted features
    - Load precomputed embeddings
    - Load a supervised dataset (images -> features)

    Returns:
        X: np.ndarray of shape (n_samples, n_features)
        y: np.ndarray of shape (n_samples,) with integer class labels
        class_names: List[str] of label names (optional but useful for plots)
    """

    # Example placeholder: sklearn iris (3-class, feature-based)
    data = load_iris()
    X = data.data
    y = data.target
    class_names = list(data.target_names)

    # If you use PlantVillage features, you might do something like:
    # df = pd.read_csv("path/to/features.csv")
    # X = df.drop(columns=["label"]).values
    # y = df["label"].astype("category").cat.codes.values
    # class_names = list(df["label"].astype("category").cat.categories)

    return X, y, class_names


# -----------------------------------------------------------------------------
# Modeling helpers
# -----------------------------------------------------------------------------


def get_models() -> Dict[str, Any]:
    """Return a dict of models to train.

    Add or remove models as needed. Models should be scikit-learn estimators.
    """

    return {
        "LogisticRegression": LogisticRegression(
            max_iter=200,
            multi_class="auto",
            solver="lbfgs",
            random_state=RANDOM_STATE,
        ),
        "SVM": SVC(probability=False, random_state=RANDOM_STATE),
        "RandomForest": RandomForestClassifier(random_state=RANDOM_STATE),
        # Placeholder for a CNN / Deep Learning model:
        # "CNN": None
        # (If you use Keras/TensorFlow, you can wrap it in a scikit-learn API
        # like keras.wrappers.scikit_learn.KerasClassifier.)
    }


def split_data(
    X: np.ndarray, y: np.ndarray, test_size: float = TEST_SIZE
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Split dataset into train/test sets."""

    return train_test_split(
        X, y, test_size=test_size, random_state=RANDOM_STATE, stratify=y
    )


def evaluate_model(
    *,
    model_name: str,
    model: Any,
    X_test: np.ndarray,
    y_test: np.ndarray,
    class_names: Optional[List[str]] = None,
    print_report: bool = True,
) -> EvaluationResult:
    """Evaluate a trained model and compute metrics + confusion matrix."""

    y_pred = model.predict(X_test)

    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred, average="weighted", zero_division=0)
    recall = recall_score(y_test, y_pred, average="weighted", zero_division=0)
    f1 = f1_score(y_test, y_pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y_test, y_pred)

    report = None
    if print_report:
        report = classification_report(
            y_test,
            y_pred,
            target_names=class_names,
            zero_division=0,
        )

    return EvaluationResult(
        model_name=model_name,
        accuracy=accuracy,
        precision=precision,
        recall=recall,
        f1_score=f1,
        confusion_matrix=cm,
        classification_report=report,
    )


def plot_confusion_matrix(
    cm: np.ndarray,
    class_names: List[str],
    title: str = "Confusion matrix",
    figsize: Tuple[int, int] = (6, 5),
    cmap: str = "Blues",
) -> None:
    """Plot a confusion matrix using matplotlib.

    Args:
        cm: Confusion matrix (n_classes x n_classes)
        class_names: List of class names in label order
        title: Plot title
    """

    fig, ax = plt.subplots(figsize=figsize)
    im = ax.imshow(cm, interpolation="nearest", cmap=cmap)
    ax.figure.colorbar(im, ax=ax)

    ax.set(
        xticks=np.arange(len(class_names)),
        yticks=np.arange(len(class_names)),
        xticklabels=class_names,
        yticklabels=class_names,
        ylabel="Actual",
        xlabel="Predicted",
        title=title,
    )

    plt.setp(ax.get_xticklabels(), rotation=45, ha="right", rotation_mode="anchor")

    thresh = cm.max() / 2.0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            ax.text(
                j,
                i,
                format(cm[i, j], "d"),
                ha="center",
                va="center",
                color="white" if cm[i, j] > thresh else "black",
            )

    fig.tight_layout()
    plt.show()


def run_grid_search(
    model_name: str,
    estimator: Any,
    param_grid: Dict[str, Iterable[Any]],
    X_train: np.ndarray,
    y_train: np.ndarray,
    cv: int = 5,
    n_jobs: int = -1,
    verbose: int = 1,
) -> Any:
    """Perform GridSearchCV for the given estimator and return the best model."""

    if not param_grid:
        raise ValueError("param_grid must not be empty for grid search")

    print(f"Running GridSearchCV for {model_name}...")
    grid = GridSearchCV(
        estimator=estimator,
        param_grid=param_grid,
        scoring="accuracy",
        cv=cv,
        n_jobs=n_jobs,
        verbose=verbose,
        refit=True,
    )
    grid.fit(X_train, y_train)

    print(f"Best params for {model_name}: {grid.best_params_}")
    return grid.best_estimator_


def build_comparison_table(results: List[EvaluationResult]) -> pd.DataFrame:
    """Build a pandas DataFrame summarizing results for easy comparison."""

    table = pd.DataFrame(
        [
            {
                "Model": res.model_name,
                "Accuracy": res.accuracy,
                "Precision (weighted)": res.precision,
                "Recall (weighted)": res.recall,
                "F1 Score (weighted)": res.f1_score,
            }
            for res in results
        ]
    )

    # Order columns for readability
    return table[
        ["Model", "Accuracy", "Precision (weighted)", "Recall (weighted)", "F1 Score (weighted)"]
    ]


def explain_and_speak_samples(
    model: Any,
    X_test: np.ndarray,
    class_names: List[str],
    n_samples: int = 5,
    voice_engine: Optional[Any] = None,
) -> None:
    """For a small batch of test samples, print prediction + explanation + recommendation and speak it."""

    n_samples = min(n_samples, len(X_test))
    indices = np.random.choice(len(X_test), size=n_samples, replace=False)

    print("\n--- Sample explanations (prediction + explanation + recommendation) ---")
    for idx in indices:
        sample = X_test[idx]
        predicted_label, confidence = predict_disease(model, sample, class_names=class_names)
        explanation = generate_explanation(predicted_label)
        rec = get_recommendation(predicted_label)

        print(f"\nSample {idx}:")
        print(f"  Predicted disease: {predicted_label}")
        if confidence is not None:
            print(f"  Confidence       : {confidence:.3f}")
        print(f"  Explanation      : {explanation}")
        print(f"  Treatment        : {rec.treatment}")
        print(f"  Prevention       : {rec.prevention}")

        narration = (
            f"Prediction: {predicted_label}. "
            f"Explanation: {explanation} "
            f"Treatment recommendation: {rec.treatment} "
            f"Prevention advice: {rec.prevention}"
        )
        speak_output(narration, engine=voice_engine)


def run_pipeline(
    X: np.ndarray,
    y: np.ndarray,
    class_names: Optional[List[str]] = None,
    use_grid_search: bool = False,
    report_each_model: bool = True,
    explain_samples: int = 3,
    voice: bool = True,
) -> Tuple[pd.DataFrame, List[EvaluationResult]]:
    """Run the full training + evaluation pipeline."""

    X_train, X_test, y_train, y_test = split_data(X, y)

    models = get_models()
    results: List[EvaluationResult] = []

    voice_engine = init_tts_engine() if voice else None

    for name, model in models.items():
        print(f"\n=== Training {name} ===")

        if use_grid_search and name in GRID_SEARCH_PARAMS:
            model = run_grid_search(
                model_name=name,
                estimator=model,
                param_grid=GRID_SEARCH_PARAMS[name],
                X_train=X_train,
                y_train=y_train,
            )

        model.fit(X_train, y_train)

        eval_result = evaluate_model(
            model_name=name,
            model=model,
            X_test=X_test,
            y_test=y_test,
            class_names=class_names,
            print_report=report_each_model,
        )

        # Print per-model metrics
        print(f"\n{name} evaluation:")
        print(f"  Accuracy : {eval_result.accuracy:.4f}")
        print(f"  Precision: {eval_result.precision:.4f}")
        print(f"  Recall   : {eval_result.recall:.4f}")
        print(f"  F1 Score : {eval_result.f1_score:.4f}")
        if eval_result.classification_report:
            print("\nClassification report:\n")
            print(eval_result.classification_report)

        # Plot confusion matrix
        if class_names is None:
            # default class names from unique labels
            class_names = [str(c) for c in np.unique(y_test)]

        plot_confusion_matrix(
            cm=eval_result.confusion_matrix,
            class_names=class_names,
            title=f"{name} - Confusion Matrix",
        )

        # Demonstrate explainability + voice for a few test samples
        explain_and_speak_samples(
            model=model,
            X_test=X_test,
            class_names=class_names,
            n_samples=explain_samples,
            voice_engine=voice_engine,
        )

        results.append(eval_result)

    comparison = build_comparison_table(results)
    return comparison, results


def main() -> None:
    warnings.filterwarnings("ignore", category=UserWarning)

    X, y, class_names = load_dataset()
    comparison_df, _ = run_pipeline(
        X=X,
        y=y,
        class_names=class_names,
        use_grid_search=True,
        report_each_model=True,
        explain_samples=2,
        voice=True,
    )

    print("\n=== Model comparison table ===")
    print(comparison_df.to_string(index=False, float_format="{:.4f}".format))

    # ------------------------------------------------------------
    # Simple usability evaluation (simulated)
    # ------------------------------------------------------------
    score_prediction_only = evaluate_usability(
        include_explanation=False, include_voice=False
    )
    score_explain_voice = evaluate_usability(
        include_explanation=True, include_voice=True
    )

    print("\n=== Usability evaluation (simulated) ===")
    print(f" - Prediction only: {score_prediction_only:.2f}/5")
    print(f" - Prediction + Explanation + Voice: {score_explain_voice:.2f}/5")


if __name__ == "__main__":
    main()
