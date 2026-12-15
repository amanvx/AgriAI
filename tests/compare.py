"""Compare the local preview to a supplied baseline with moving elements frozen."""
import argparse
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description="Compare two running AgriAI builds.")
parser.add_argument("baseline_url", help="URL of the baseline AgriAI build")
args = parser.parse_args()

output = Path(__file__).parent / "screenshots"
output.mkdir(exist_ok=True)
sites = {
    "reference": args.baseline_url,
    "local": "http://127.0.0.1:4173/",
}
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True, args=["--disable-gpu"])
    pages = {}
    for name, site in sites.items():
        page = browser.new_page()
        page.add_init_script("Math.random = () => 0.45")
        page.goto(site, wait_until="load", timeout=60000)
        page.add_style_tag(content="""
            *, *::before, *::after {transition: none !important;
                scroll-behavior: auto !important}
            #header-clock, #particles-canvas {visibility: hidden}
        """)
        page.evaluate("document.fonts.ready")
        if name == "reference":
            page.wait_for_timeout(1200)
        pages[name] = page
    for w, h in [(1440, 900), (390, 844)]:
        for page in pages.values():
            page.set_viewport_size({"width": w, "height": h})
            page.wait_for_timeout(600)
        for panel in ("dashboard", "flow", "disease", "weather", "market",
                      "fertilizer", "decision", "about"):
            shots = []
            for name, page in pages.items():
                page.evaluate("panel => switchModule(panel)", panel)
                page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
                page.evaluate("document.fonts.ready")
                page.evaluate("""() => {
                    for (const animation of document.getAnimations()) {
                        if (animation.effect.getTiming().iterations === Infinity) {
                            animation.pause();
                            animation.currentTime = 0;
                        } else animation.finish();
                    }
                }""")
                page.wait_for_timeout(500)
                shot = page.screenshot(path=output / f"{name}-{w}-{panel}.png", full_page=True)
                shots.append(Image.open(BytesIO(shot)).convert("RGB"))
            ref, local = shots
            if ref.size != local.size:
                print(w, panel, "different dimensions", ref.size, local.size)
                continue
            diff = ImageChops.difference(ref, local)
            pixels = diff.convert("L").histogram()
            print(w, panel, ref.size, f"{100*sum(pixels[1:])/sum(pixels):.4f}% changed")
    browser.close()
