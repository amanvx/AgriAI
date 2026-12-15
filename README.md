# AgriAI v1

**Aman Vishwakarma** · Local agricultural decision support for Indian farmers

Check a leaf photo, see the five-day forecast and compare reported mandi prices in one place. AgriAI runs the image model on your computer. Weather and market data come from external services.

![AgriAI dashboard with crop analysis and demo controls](docs/dashboard.png)

## Deploy on Vercel

Import the repository with the root directory set to `./`. Choose **Other** as the Framework Preset. Leave command and output overrides off. [vercel.json](vercel.json) selects the preset, runs `npm run build` and serves `dist`. If an existing project uses Python, change its preset to **Other** and deploy the newest commit.

The hosted build uses Node.js functions at `/api/weather` and `/api/mandi`. Leaf classification runs in a browser worker using ONNX Runtime Web. The first scan needs a modern browser, HTTPS and an internet connection to download the runtime and the 28 MB research model from Hugging Face. The worker checks the model checksum before inference. Leaf pixels stay on the device. The model host receives the download request. No Python service or API keys are required for this build.

To test this version locally, run `npm ci`, then `npm run build` and `python tests/smoke.py --web` with the test dependencies below. The test starts a temporary server for the built assets and the same two functions.

## Quick start for the local Python edition

Install Git, Node.js 22 or newer and Python 3.12–3.14. Run these commands in a terminal. A Python virtual environment is recommended.

```sh
git clone https://github.com/amanvx/AgriAI.git
cd AgriAI
python -m pip install -r requirements.txt
python download_model.py
npm start
```

Open [AgriAI on localhost](http://127.0.0.1:4173/) and choose **Try a demo** to run a sample leaf through the full report. For your own location, open **My farm → Edit profile**. Until you save a profile, the dashboard uses Varanasi, Uttar Pradesh and rice.

The one-time download fetches the 28 MB AgriVision model from a pinned Hugging Face revision and verifies its SHA-256 checksum. The model is for **research and education**. No cloud inference key is required. The server listens only on your computer. Set `PYTHON` to choose the interpreter or `PORT` to change the default port.

## Where the results come from

| Feature | How it works | What to check |
| --- | --- | --- |
| Leaf photo | AgriVision ConvNeXt runs locally through ONNX Runtime | A model score is a prediction. Confirm the crop and symptoms. |
| Manual diagnosis | Matches symptoms against a reference table | The overlap score is separate from the image model. |
| Weather | Open-Meteo conditions and a five-day forecast, cached for 10 minutes | Check the place and timestamp. Forecasts can change. |
| Mandi prices | Agmarknet reports via India API, cached for 30 minutes | Check the quote date, variety and market. The chart shows historical prices. |
| Fertilizer and farm decisions | Rules combine form inputs, crop information and available data | These are estimates. The app has no connected soil sensor. |
| Kisan Vaani | Browser speech services, preset answers and keyword routing | Weather and price requests use the same feeds as the dashboard. |

## Kisan Vaani

<img align="right" src="docs/kisan-vaani.png" width="210" alt="Kisan Vaani mobile voice and text controls">

Choose **Kisan Vaani** in the header, select a language and tap the microphone. You can also type or choose a quick question. Try **“Tomato price”** or **“आज बारिश होगी?”**.

The interface offers 13 language and dialect choices. Speech input needs microphone permission and a compatible browser. Playback depends on available device voices. If a voice is missing, you can still read the reply. Use **Listen**, **Stop** and the speed selector to control playback.

### Roadmap

These are proposed improvements for future releases.

- [ ] **Microphone reliability** — Check permissions before recording, explain recovery steps and test real devices in noisy fields.
- [ ] **Voice feedback** — Drive the waveform from actual microphone levels, add pause and resume, and show when a reply is loading.
- [ ] **Regional languages** — Detect the spoken language, improve dialect coverage and offer voice previews.
- [ ] **Conversation** — Support follow-up questions, optional local history with deletion controls and leaf photos inside the chat.
- [ ] **Data freshness** — Flag stale quotes and show the source, report date and district or state fallback beside each result.
- [ ] **Mandi forecasts** — Evaluate predictions against historical prices and show uncertainty separately from reported prices.
- [ ] **Field validation** — Test more crops and lighting conditions, improve rejection of unsupported photos and explore soil sensor input.

<br clear="right">

## Using the farm tools

Use **Tools** to open a module directly or press **Ctrl+K** or **⌘K** to search. The theme and farm profile are saved in this browser.

1. Choose **Try a demo** for a real sample photo or **Analyze a crop** for your own photo. Use a sharp, well-lit image of a single leaf. Check the identified crop before using the report. Selecting another crop manually lets you flag a mismatch.
2. The **Disease Detector** supports the same model. The manual symptom form separately ranks matches to the original crop reference tables. Its overlap score is not a model probability.
3. **Weather Advisor** prefills readings from the saved location. Manual edits override these fields. The five forecast cards use forecast maximum temperature, total precipitation and mean humidity. The end-to-end flow uses its own location fields, or GPS when enabled.
4. **Market Analyst** compares an optional offer to the average of reported modal prices for that crop and state. Scroll the table to view more records. Its chart covers up to seven days of reporting. Different markets, grades and varieties can affect the average. A missing day is skipped, never replaced by a zero.
5. The decision score, fertilizer estimates, field checks and voice responses use rules. Reports combine the actual photo classification with dated data. Voice recognition depends on the browser, languages and installed voices. Weather and price prompts perform current lookups. Verify treatment, fertilizer and sale decisions with qualified local advisers.

## Data and privacy

- **AgriVision** runs in the browser on Vercel. When started with `npm start`, the browser sends a 224 by 224 RGB frame to the local Python process through Node.js. Photos are neither saved to disk by the app nor sent to a cloud model. Both versions combine a normal and a mirrored view, apply the supplied calibration and decline predictions below the model threshold. A basic detail check rejects blank inputs. The coloured overlays are pixel statistics.
- **Weather** uses [Open-Meteo](https://open-meteo.com/en/docs) and [its geocoder](https://open-meteo.com/en/docs/geocoding-api) with a ten-minute weather cache. District or place names and coordinates are used to fetch weather. Optional GPS uses BigDataCloud for the reverse lookup. State-only weather is regional. Specify a district for greater precision.
- **Prices** come from [Agmarknet via data.gov.in](https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi) under the Government Open Data License – India, accessed through [India API](https://api.dharun.dev/docs/mandi). The service requests state, commodity and optionally date. Quotes are in rupees per quintal. The server caches them for 30 minutes. Markets may report late or skip days. The flow prefers the selected district when present, and identifies state summaries otherwise. The dashboard shows state averages. The report uses the latest reporting date found, with a three-day lookback for missing current records. A limited number of crop names use the corresponding traded variety, such as green chilli and fresh ginger. See `feeds.mjs` for the mapping.
- **Other services** may receive data when you use speech recognition, location lookup or WhatsApp sharing. No message is sent automatically. Live feeds require internet access and may be temporarily unavailable.

## Scope and credits

AgriAI v1 is the local edition by Aman Vishwakarma. Font licenses are in `fonts/`.

The [AgriVision ConvNeXt model](https://huggingface.co/hojayfa-sir/agrivision-plant-disease/tree/7deb7d3424a7e52fd40b5d366faddf47438364a7) is released for **research and education**. See `model/README.md`, `model/DATA_CARD.md` and `model/MODEL_CARD.md` before any other use. The model has 177 labels across 36 plants, including rice, wheat, potato and tomato. It does not cover all crops in the forms, including cotton, and some crops lack a healthy class. Unsupported plants and non-leaf objects can produce incorrect predictions even at high scores. Colour percentages describe the image only. Confirm uncertain cases with a local agricultural specialist.

The four sample photos are from [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset/tree/master/raw/color). The original file names are listed in `samples/SOURCES.md`. Sample predictions verify the integration only and do not establish performance on other photos.

## Verification

With Chrome installed, run `python -m pip install playwright pillow` for tests only. Then use `npm test` to exercise a temporary server. The test uses live feeds, simulated GPS and camera inputs, real photo inference, a blank frame and blocked feeds. It intercepts print, speech playback and WhatsApp sharing. Live integration tests require working feeds with recent records for Uttar Pradesh.

With the preview running, `python tests/voice.py` checks language switching, simulated microphone input, typed queries and live lookups. These tests do not verify a physical microphone or speaker.

`python tests/layout.py` checks desktop and mobile layouts and saves screenshots locally. Use `python tests/studio.py` to check the navigation, keyboard search, theme switcher and responsive screens. Use `python tests/compare.py BASELINE_URL` to compare the preview with another running AgriAI build.
