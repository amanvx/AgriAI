# Data card

Images after cleaning: train 117273, val 14381, test 14276; classes 177.

## Sources
| source                   |   images | capture   |   classes |
|:-------------------------|---------:|:----------|----------:|
| bd_corn_maize            |     2781 | field     |         7 |
| bd_guava                 |     3355 | field     |         6 |
| bd_mango_mangoleafbd     |     4000 | field     |         8 |
| bd_mango_mldbd           |    18000 | field     |         5 |
| bd_rice_bacterial_fungal |     1701 | unknown   |         8 |
| bd_rice_dhanshomadhan    |      769 | mixed     |         5 |
| bd_rice_riceleafbd_2025  |     1560 | field     |         4 |
| bd_veg_freshness         |    12786 | lab       |        21 |
| cassava                  |    20327 | field     |         5 |
| olid                     |     4749 | unknown   |        57 |
| plantdoc                 |     2578 | field     |        28 |
| plantseg                 |    11458 | field     |       113 |
| plantvillage             |    54305 | lab       |        38 |
| pp2021                   |    18632 | field     |         6 |

## Processing
- Images resized to short side 256px (never upscaled), JPEG q90; 64-bit perceptual hash stored per image.
- Labels harmonised (search-engine suffixes, plant-name prefixes, synonyms merged); raw->final map in reports/label_map.csv.
- Val images within Hamming distance 4 of any train image removed, also when rotated by 90/180/270 degrees or mirrored (8 orientations); val split into val/test by identical-hash groups.
- Local datasets split by near-duplicate *clusters* so zoomed/rotated copies never straddle splits; pre-augmented folders skipped.
- Dropped classes and reasons: reports/dropped_classes.json.

## Licences
Every source has its own licence (several are CC BY / CC BY-NC). The `license` column is VERIFY_ORIGINAL on purpose:
check each original page before publishing the model or the data, and before any commercial use. Cite the dataset papers.
