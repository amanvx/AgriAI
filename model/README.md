---
license: other
language:
  - en
  - bn
pipeline_tag: image-classification
tags:
  - onnx
  - convnext
  - plant-disease
  - agriculture
  - precision-agriculture
  - bangladesh
  - mobile
  - offline-inference
datasets:
  - cqin/unified_plant_disease
model-index:
  - name: AgriVision run2 (INT8 ONNX)
    results:
      - task:
          type: image-classification
          name: Image Classification
        dataset:
          name: AgriVision run2 held-out test set (14,276 images, leakage-filtered)
          type: agrivision-run2-test
        metrics:
          - type: accuracy
            value: 0.959
            name: Accuracy
          - type: f1
            value: 0.8469
            name: Macro F1
---

# AgriVision — Plant Leaf Disease Classification with ConvNeXt-Tiny

Image classification system for **177 leaf conditions across 36 crops** from a single smartphone photo. Fine-tuned from ConvNeXt-Tiny on 157,001 images from 14 sources, then exported as a **28 MB INT8 ONNX** model that runs fully on-device — offline, no server — inside the [AgriVision app](https://github.com/Abu-Hojayfa/AgriVision) for smallholder farmers in Bangladesh.

The model is built to be honest under field conditions: temperature-calibrated confidence, and it **abstains ("unsure") instead of guessing** when confidence is low.

<br>

<div style="display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
  <img src="https://img.shields.io/badge/Task-Image_Classification-blue?style=flat-square" alt="Task">
  <img src="https://img.shields.io/badge/Architecture-ConvNeXt--Tiny-0aa1a7?style=flat-square" alt="Architecture">
  <img src="https://img.shields.io/badge/Export-ONNX_INT8_28MB-purple?style=flat-square" alt="Export">
</div>

<div style="display: flex; gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
  <img src="https://img.shields.io/badge/Test_Accuracy-95.9%25-success?style=flat-square" alt="Test Accuracy">
  <img src="https://img.shields.io/badge/Field_Accuracy-92.9%25-brightgreen?style=flat-square" alt="Field Accuracy">
  <img src="https://img.shields.io/badge/Macro_F1-0.847-orange?style=flat-square" alt="Macro F1">
</div>

<div style="display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap;">
  <img src="https://img.shields.io/badge/Classes-177-informational?style=flat-square" alt="Classes">
  <img src="https://img.shields.io/badge/Training-Kaggle_2xGPU-informational?style=flat-square" alt="Kaggle">
  <img src="https://img.shields.io/badge/License-Research_/_Education-lightgrey?style=flat-square" alt="License">
</div>

---

## Files

| File | What it is |
| :--- | :--- |
| `agrivision_int8.onnx` | **The model.** INT8 dynamic-quantised ONNX, 28.3 MB — recommended for mobile/edge |
| `classes.json` | The 177 output labels (`plant__condition`), in model output order |
| `inference_config.json` | The exact inference contract: input size, normalisation, temperature, abstention threshold |
| `test_metrics.json` | Full held-out test metrics for this run |
| `run_config.json` | Complete training configuration for run2 |
| `MODEL_CARD.md` | The original model card written at training time |
| `DATA_CARD.md` | Dataset composition, processing and licence notes |
| `reports/` | `per_class_report.csv`, `accuracy_by_plant.csv`, `accuracy_by_source.csv`, `accuracy_by_capture.csv`, `top_confusions.csv`, `summary.png` |

## Model Performance & Evaluation

Held-out test set: **14,276 images**, leakage-filtered — near-duplicates removed across splits by 64-bit perceptual hashing (Hamming ≤ 4, all 8 orientations), local datasets split by near-duplicate clusters.

### Benchmark Summary

| Metric | Value |
| :--- | :--- |
| **Accuracy** | 0.9590 (95% CI 0.9561–0.9625) |
| **Macro F1** | 0.8469 |
| **Top-5 Accuracy** | 0.9966 |
| **Field Accuracy** (n=7,417) | 0.9292 |
| **Lab Accuracy** (n=6,508) | 0.9966 |
| **Crop-Known Accuracy / Macro F1** | 0.9648 / 0.9079 |
| **Target-Crop Macro F1** (crop known) | 0.9324 |
| **Novel-Leaf Accuracy** (novelty split) | 0.9278 |
| **ECE after Temperature Scaling** | 0.0085 (from 0.0655) |

### Calibration & Abstention

Raw softmax confidence from this model is overconfident, so a temperature of **T = 0.77517** (fitted on validation) is part of the inference contract. Below a calibrated confidence of **0.76992**, the correct output is **"unsure"** — on the test set this keeps 95% of images at **98.1% precision**. An app that guesses on the other 5% would be lying to a farmer; this one says it doesn't know.

### Robustness (2,000-image subset)

| Clean | Blur | Dark | Bright | Low Contrast | JPEG q25 | Noise | Low-Res 64px |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 0.958 | 0.940 | 0.958 | 0.946 | 0.958 | 0.943 | 0.927 | 0.939 |

![Evaluation summary](reports/summary.png)

### Release Gates (self-imposed)

| Gate | Threshold | Result |
| :--- | :--- | :--- |
| Field accuracy | ≥ 0.75 | ✅ 0.9292 |
| Calibrated ECE | ≤ 0.05 | ✅ 0.0085 |
| Novel-leaf accuracy | ≥ 0.85 | ✅ 0.9278 |
| Target-crop macro F1 | ≥ 0.90 | ✅ 0.9324 |
| **Macro F1** | **≥ 0.85** | ❌ **0.8469 — missed** |

No rounding up: the macro-F1 gate was missed by 0.003, driven by rare classes with very few test images. It is the top priority for the next run.

---

## Dataset Overview

157,001 images combined from **14 public sources** — a unified global corpus plus Bangladeshi field datasets for rice, mango, guava, corn and vegetables. After cleaning: **117,273 train / 14,381 val / 14,276 test**, 177 classes. Full per-source table, the label-harmonisation process, and dropped classes are in `DATA_CARD.md`.

- **Crops (36):** apple, banana, bean, bitter gourd, blueberry, bottle gourd, broccoli, cabbage, carrot, cassava, cauliflower, celery, cherry, citrus, coffee, corn, cucumber, eggplant, garlic, ginger, grape, guava, lettuce, mango, peach, pepper, plum, potato, raspberry, rice, soybean, strawberry, tobacco, tomato, wheat, zucchini
- **Processing:** resized to short side 256px (never upscaled), JPEG q90, perceptual hash stored per image; labels harmonised (synonyms merged, plant prefixes normalised)
- **Decontamination:** validation images within Hamming distance 4 of any train image removed, including rotated/mirrored variants

---

## Training Configuration

| Setting | Value |
| :--- | :--- |
| **Base Model** | ConvNeXt-Tiny (`convnext_tiny.fb_in22k_ft_in1k`, timm) — ImageNet-22k → 1k weights |
| **Input Resolution** | 224×224 |
| **Epochs** | 14 (64,000 samples/epoch, batch 96) |
| **Optimizer** | AdamW — backbone LR 1e-4, head LR 1e-3, weight decay 0.05, 1-epoch warmup |
| **Regularisation** | Label smoothing 0.1, drop-path 0.1, EMA decay 0.999 |
| **Sampling** | Lab sources (PlantVillage, cassava) down-weighted ×0.5; local Bangladeshi sources boosted ×2.0 |
| **Seed** | 42 |
| **Compute** | Kaggle, 2× GPU |
| **Notebook** | [Agri AI Run 2.0 — Kaggle](https://www.kaggle.com/code/khatmenubuwwat/agri-ai-run-2-0) |
| **Export** | FP32 ONNX (111.9 MB) → INT8 dynamic quantisation (28.3 MB), **100% argmax agreement** with FP32 |

---

## Usage

### Install Dependencies
```bash
pip install onnxruntime numpy pillow
```

### Run Inference
```python
import json
import numpy as np
import onnxruntime as ort
from PIL import Image

# Files from this repo: agrivision_int8.onnx, classes.json, inference_config.json
classes = json.load(open("classes.json"))
cfg = json.load(open("inference_config.json"))
T, ABSTAIN = cfg["temperature"], cfg["abstain_below"]

img = Image.open("leaf.jpg").convert("RGB").resize((224, 224))
x = np.asarray(img, dtype=np.float32) / 255.0
x = (x - np.array(cfg["mean"])) / np.array(cfg["std"])     # ImageNet normalisation
x = x.transpose(2, 0, 1)[None].astype(np.float32)          # NCHW

sess = ort.InferenceSession("agrivision_int8.onnx", providers=["CPUExecutionProvider"])
logits = sess.run(["logits"], {"image": x})[0][0]

# Temperature-scaled softmax — the calibration is part of the model contract
z = logits / T
p = np.exp(z - z.max()); p /= p.sum()
top = int(p.argmax())

if p[top] < ABSTAIN:
    print("unsure — retake the photo or ask an extension officer")
else:
    print(classes[top], f"{p[top]:.1%}")   # e.g. tomato__early_blight 91.2%
```

**Preprocessing contract:** resize 224×224, scale to [0, 1], ImageNet mean `[0.485, 0.456, 0.406]` / std `[0.229, 0.224, 0.225]`, NCHW float32. Input `image` `[batch, 3, 224, 224]` → output `logits` `[batch, 177]`. The AgriVision app additionally averages in a horizontally flipped copy (flip TTA) and, when the farmer picks the crop first, restricts the softmax to that crop's classes — macro F1 rises to 0.932 on target crops.

---

## Limitations

Straight talk, because inflated claims help nobody:

- **Field accuracy is 92.9%, not 95.9%.** Lab-style images dominate parts of the training data. The field number is the honest headline; the gap is real.
- **It missed its own macro-F1 gate** (0.8469 vs 0.85). Rare classes — some with fewer than 10 test images — drag the average down, and cassava classes are mutually confusable. Per-class detail is in `reports/per_class_report.csv`, unedited.
- **No "not a leaf" class.** Photograph a hand, a wall, a shoe, and the only thing standing between the model and a confident wrong answer is the abstention threshold. Use it.
- **Labels were not re-verified by plant pathologists.** They come from public datasets as-is. Field-validate with extension officers before any use beyond decision support.
- **Decision support, not diagnosis.** This model shortlists what a leaf condition might be. It must never trigger pesticide dosing on its own.

---

## The App

This model ships inside **AgriVision**, an offline-first Expo/React Native app for Bangladeshi farmers (English/বাংলা): photo scan → on-device diagnosis → treatment plan, plus farm services — spray window, dose calculator, fertiliser plan, market prices, nearby extension help.

Source: [github.com/Abu-Hojayfa/AgriVision](https://github.com/Abu-Hojayfa/AgriVision)

## Licence

The training sources carry **mixed licences** (several CC BY / CC BY-NC — see `DATA_CARD.md`). These weights are therefore released for **research and education**; verify the original dataset licences before any commercial use.

## Citation & Attribution
**Author:** Abu Hojayfa — BSCSE, United International University (UIU), Dhaka

```bibtex
@misc{agrivision_run2,
  title={AgriVision: On-Device Plant Leaf Disease Classification with Calibrated Abstention},
  author={Abu Hojayfa},
  year={2026},
  publisher={Hugging Face},
  howpublished={\url{https://huggingface.co/hojayfa-sir/agrivision-plant-disease}}
}
```
