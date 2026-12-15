"""Local AgriVision inference. Input is exactly one 224x224 RGB frame."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
import onnxruntime as ort

folder = Path(__file__).parent / "model"
config = json.loads((folder / "inference_config.json").read_text(encoding="utf-8"))
weights = (folder / "agrivision_int8.onnx").read_bytes()
if hashlib.sha256(weights).hexdigest() != "ee2239c3e679b98a224a19944e6eddefd900841acee112bf745b6558c8e4759b":
    raise RuntimeError("Model checksum mismatch")
options = ort.SessionOptions()
options.intra_op_num_threads = 3
session = ort.InferenceSession(weights, options, providers=["CPUExecutionProvider"])


def predict(rgb):
    # Average logits across two views before applying the model's calibration.
    pixels = (rgb / 255.0 - config["mean"]) / config["std"]
    batch = np.stack([pixels, pixels[:, ::-1]]).transpose(0, 3, 1, 2).astype(np.float32)
    logits = session.run(["logits"], {"image": batch})[0].mean(axis=0)
    scores = np.exp((logits - logits.max()) / config["temperature"])
    scores /= scores.sum()
    index = scores.argmax()
    label = config["classes"][index]
    confidence = float(scores[index])

    # These masks describe visible colours only. They are not disease segmentation.
    r, g, b = rgb.astype(np.float32).transpose(2, 0, 1)
    green = (g > r * 1.04) & (g > b * 1.08) & (g > 32)
    yellow = (~green) & (r > 95) & (g >= r * 0.78) & (g > b * 1.35)
    brown = (r > 45) & (g < r * 0.78) & (g > r * 0.36) & (g > b * 1.12)
    area = int((green | yellow | brown).sum())
    reason = None
    if area < rgb.shape[0] * rgb.shape[1] * 0.05 or rgb.mean(axis=2).std() < 10:
        reason = "Insufficient leaf detail. Photograph one leaf in natural light."
    elif confidence < config["abstain_threshold"]:
        reason = "Uncertain result. Try a closer, sharper photo of a single leaf."
    patches = []
    for row, col in np.ndindex(7, 7):
        block = (yellow | brown)[row*32:row*32+32, col*32:col*32+32]
        if block.mean() > .33:
            patches.append({"x": col/7, "y": row/7, "w": 1/7, "h": 1/7,
                            "label": "Colour", "conf": round(float(block.mean()) * 100)})
    return {"label": None if reason else label, "reason": reason,
            "confidence": round(100 * confidence, 2),
            "green": round(100 * int(green.sum()) / max(area, 1)),
            "yellow": round(100 * int(yellow.sum()) / max(area, 1)),
            "hotspots": sorted(patches, key=lambda x: -x["conf"])[:6]}


if __name__ == "__main__":
    frame = np.frombuffer(sys.stdin.buffer.read(), dtype=np.uint8).reshape(224, 224, 3)
    print(json.dumps(predict(frame)))
