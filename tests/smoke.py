"""Exercise the local classifier and live server feeds in a fresh Chrome profile."""
import os
import re
import sys
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
WEB = '--web' in sys.argv
sys.stdout.reconfigure(encoding="utf-8")


def exercise(browser, url):
    page = browser.new_page(
        viewport={"width": 1440, "height": 900},
        geolocation={"latitude": 25.32, "longitude": 82.97},
        permissions=["geolocation", "camera"],
    )
    page.set_default_timeout(40000)
    errors = []
    def report(error):
        print(error.stack, flush=True)
        errors.append(str(error))
    page.on("pageerror", report)
    if WEB:
        page.on("console",lambda msg: print(msg.text[:240]) if msg.type=="error" else None)
        page.on("request",lambda req: errors.append("unexpected photo upload") if "/api/vision" in req.url else None)
    else:
        page.route("https://**", lambda route: route.abort())
    page.route("https://api.bigdatacloud.net/**", lambda route: route.fulfill(
        json={"principalSubdivision": "Uttar Pradesh", "locality": "Varanasi"}))
    page.add_init_script("""
        window.print = () => window.printRequested = true;
        window.open = url => window.shareURL = url;
        if (window.speechSynthesis)
            speechSynthesis.speak = utterance => window.spoken = utterance.text;
    """)
    page.goto(url)
    find = page.locator
    def click(selector):
        if selector.startswith("#nav-") and not find(selector).is_visible():
            page.click("#hamburger-btn")
        page.click(selector)
    expect(find("#panel-dashboard")).to_be_visible()
    expect(find("#stat-weather-desc")).to_contain_text("Varanasi", timeout=20000)
    expect(find("#stat-temp")).to_have_text(re.compile(r"-?\d+(\.\d+)?°C"),timeout=30000)
    expect(find("#mini-market")).to_contain_text("₹",timeout=30000)
    print("Live dashboard", find("#header-weather").inner_text(),find("#mini-market").inner_text())
    click("#profile-edit-btn")
    page.fill("#p-farmer-name", "Demo Farmer")
    page.select_option("#p-crop", "rice")
    click("#profile-save-btn")
    expect(find("#profile-name-display")).to_have_text("Demo Farmer")
    page.reload()
    expect(find("#profile-name-display")).to_have_text("Demo Farmer")
    print("PASS dashboard and profile")

    click("#nav-disease")
    page.select_option("#d-crop","")
    click("#disease-analyze-btn")
    expect(find(".agri-toast").last).to_be_visible()
    click("#btn-disease-camera-open")
    page.wait_for_function("document.querySelector('#camera-video-stream').readyState >= 2")
    click("#btn-camera-shutter")
    expect(find("#camera-modal-overlay")).to_be_hidden()
    expect(find("#disease-vision-result")).not_to_contain_text("Running", timeout=30000)
    page.set_input_files("#disease-file-input", ROOT/"samples"/"potato-blight.jpg")
    expect(find("#disease-vision-result")).to_contain_text("Late Blight",timeout=30000)
    expect(find("#d-crop")).to_have_value("potato")
    click("#disease-analyze-btn")
    expect(find("#disease-results.visible")).to_be_visible()
    expect(find("#disease-results")).to_contain_text("Potato Late Blight")
    find(".treat-tab").nth(1).click()
    expect(find("#chemical-0")).to_be_visible()
    print("PASS validation, simulated camera, diagnosis and treatment tabs")

    for module, field, value in [
        ("weather", "w-temp", "32"), ("market", "m-price", "2300"),
        ("fertilizer", "f-acres", "2"), ("decision", "de-temp", "29")
    ]:
        click("#nav-" + module)
        if module == "market":
            page.select_option("#m-crop","tomato")
        page.fill("#" + field, value)
        click(f"#{module}-analyze-btn")
        expect(find(f"#{module}-results.visible")).to_be_visible(timeout=40000)
        if module == "market":
            expect(find("#price-svg")).not_to_be_empty()
            expect(find("#mandi-tbody")).to_contain_text("₹")
            print(find("#market-rec-reason").inner_text())
        elif module == "weather":
            expect(find(".wf-card")).to_have_count(5)
        print("PASS", module)

    click("#nav-about")
    expect(find("#panel-about")).to_be_visible()
    click("#btn-voice-assistant-orb")
    expect(find("#voice-language option")).to_have_count(13)
    page.select_option('#voice-language','en')
    find(".voice-prompt-pill").nth(1).click()
    expect(find("#voice-response-text")).to_contain_text("Open-Meteo", timeout=20000)
    find(".voice-prompt-pill").nth(2).click()
    expect(find("#voice-response-text")).to_contain_text("Agmarknet", timeout=20000)
    expect(find("#voice-response-card")).to_be_visible()
    page.keyboard.press("Escape")
    expect(find("#voice-modal-overlay")).to_be_hidden()
    print("PASS about, language selection and voice prompts")

    click("#nav-flow")
    click("#btn-flow-gps")
    expect(find("#flow-gps-status")).to_contain_text("Location locked")
    page.set_input_files("#flow-file-input", ROOT/"samples"/"apple-scab.jpg")
    expect(find("#flow-vision-card")).to_contain_text("Scab",timeout=30000)
    click("#btn-toggle-hotspots")
    click("#btn-flow-remove-img")
    for sample, expected in [("tomato-healthy","Healthy"),("potato-blight","Late Blight"),
                             ("apple-scab","Scab"),("tomato-blight","Early Blight")]:
        click(f'[data-sample="{sample}"]')
        page.wait_for_function("document.querySelector('#flow-preview-img').complete")
        expect(find("#flow-vision-card .vision-attr-val").first).to_have_text(expected,timeout=30000)
    click("#btn-flow-execute")
    expect(find("#flow-result-section")).to_contain_text("Tomato Early Blight", timeout=40000)
    expect(find("#flow-result-section")).to_contain_text("Agmarknet ·")
    expect(find("#flow-result-section")).to_contain_text("Open-Meteo")
    click("#btn-print-report")
    click("#btn-whatsapp-share")
    assert page.evaluate("window.printRequested && window.shareURL.startsWith('https://wa.me/?text=')")
    print("PASS simulated GPS, upload, four real leaf photos, live report, print and share handlers")
    if WEB:
        assert page.evaluate("browserVision(new Uint8Array(224*224*3))")["label"] is None
    else:
        blank = page.request.post(url + "/api/vision", data=bytes(224*224*3),
                                  headers={"Content-Type":"application/octet-stream"})
        assert blank.ok and blank.json()["label"] is None
    print("PASS blank image rejected")

    page.route("**/api/weather?*", lambda route: route.abort())
    page.route("**/api/mandi?*", lambda route: route.abort())
    click("#nav-dashboard")
    click("#btn-hero-sample-flow")
    expect(find("#flow-result-section")).to_be_hidden()
    expect(find("#flow-result-section")).to_be_visible(timeout=30000)
    expect(find("#flow-result-section")).to_contain_text("Unavailable")
    expect(find("#flow-result-section")).to_contain_text("No recent quote")
    assert "undefined" not in find("#flow-result-section").inner_text()
    print("PASS one-click demo with feeds disconnected")

    page.set_viewport_size({"width": 390, "height": 844})
    click('#nav-dashboard')
    expect(find("#profile-edit-btn")).to_be_visible()
    click("#hamburger-btn")
    expect(find("#sidebar.mobile-open")).to_be_visible()
    click("#nav-disease")
    expect(find("#panel-disease")).to_be_visible()
    assert not errors, errors
    print("PASS mobile navigation, no JS exceptions")


if __name__ == "__main__":
    server = subprocess.Popen(["node", "tests/preview.mjs" if WEB else "server.mjs"], cwd=ROOT, stdout=subprocess.PIPE,
                              text=True, env={**os.environ, "PORT": "0"})
    try:
        address = server.stdout.readline().strip()
        with sync_playwright() as pw:
            chrome = pw.chromium.launch(channel="chrome", headless=True,
                                        args=["--use-fake-device-for-media-stream", "--mute-audio"])
            exercise(chrome, address)
            chrome.close()
    finally:
        server.terminate()
        server.wait()
