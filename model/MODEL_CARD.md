# Model card - AgriVision leaf-disease classifier

**Architecture:** convnext_tiny.fb_in22k_ft_in1k fine-tuned at 224px, 177 classes (plant__state).
**Intended use:** decision *support* for identifying common leaf conditions from a smartphone photo of a single leaf.
It is NOT a substitute for an agronomist and must not trigger pesticide dosing on its own.

## Test results (held-out, leakage-filtered)
- images: 14276 | accuracy 0.9590 (95% CI 0.9561-0.9625)
- macro-F1 0.8469 (95% CI 0.8274-0.8698) | top-5 0.9966
- calibration: ECE 0.0655 -> 0.0085 after temperature scaling (T=0.78)
- abstention: calibrated confidence < 0.770 -> answer "unsure" (threshold fit on val; on test it keeps 95% of images at 98.1% precision, target 98%)
- accuracy by capture type: {"field": {"accuracy": 0.9292, "n": 7417}, "lab": {"accuracy": 0.9966, "n": 6508}, "mixed": {"accuracy": 0.7629, "n": 97}, "unknown": {"accuracy": 0.9409, "n": 254}}
- crop-known mode (the app asks the farmer for the crop): accuracy 0.9648, macro-F1 0.9079; crop identified correctly without being told: 0.9922
- target-crop scope: {"n": 8656, "plants": ["banana", "bean", "bitter_gourd", "bottle_gourd", "cabbage", "carrot", "cauliflower", "corn", "cucumber", "eggplant", "garlic", "ginger", "guava", "mango", "pepper", "potato", "rice", "tomato", "wheat"], "accuracy": 0.9744685767097967, "macro_f1": 0.8877652311597344, "crop_known_accuracy": 0.97978280961183, "crop_known_macro_f1": 0.9323813095850879}
- novelty-stratified accuracy (honest estimate for new leaves; compare novel vs near half): {"novel_half_accuracy": 0.9277715565509519, "near_half_accuracy": 0.9903252944475603, "novel_half_accuracy_field": 0.8769189334769728}
- robustness (accuracy on 2000-image subset): {"clean": 0.958, "gaussian_blur": 0.94, "dark": 0.958, "bright": 0.946, "low_contrast": 0.958, "jpeg_q25": 0.943, "gauss_noise": 0.927, "low_res_64": 0.939}
- release gates: FAIL {"macro_f1": {"value": 0.8468778392638825, "threshold": 0.85, "ok": false}, "field_accuracy": {"value": 0.9292166644195766, "threshold": 0.75, "ok": true}, "ece_calibrated": {"value": 0.008497088243015838, "threshold": 0.05, "ok": true}, "novel_half_accuracy": {"value": 0.9277715565509519, "threshold": 0.85, "ok": true}, "target_crop_known_macro_f1": {"value": 0.9323813095850879, "threshold": 0.9, "ok": true}}

## Known limitations
- Lab-style images (e.g. PlantVillage) dominate the base data; field accuracy is reported separately and is the number that matters.
- Several classes have few independent images; see reports/class_inventory.csv and per_class_report.csv.
- Crops without a 'healthy' class cannot recognise a healthy leaf (see log / dropped_classes.json).
- Labels from public datasets were not re-verified by plant pathologists. Field-validate with extension officers before deployment.
- No dedicated "not a leaf" class: use the abstention threshold (and --ood-dir test) before trusting a prediction.

## Export
ONNX: 111.9 MB; parity vs PyTorch {"max_abs_diff": 7.152557373046875e-06, "argmax_agreement": 1.0}; int8: {"size_mb": 28.3, "argmax_agreement_with_fp32": 1.0, "recommended": true}.
Preprocessing and thresholds: inference_config.json.
