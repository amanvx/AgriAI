"""Check the preview at mobile and desktop widths with live data."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).parent / "screenshots"
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    chrome = pw.chromium.launch(channel="chrome", headless=True)
    page = chrome.new_page()
    page.set_default_timeout(40000)
    page.goto("http://127.0.0.1:4173/")
    page.wait_for_function("!document.querySelector('#mini-market').innerText.includes('…')")
    page.click("#hamburger-btn")
    page.click("#nav-market")
    page.select_option("#m-crop","tomato")
    page.click("#market-analyze-btn")
    expect(page.locator("#mandi-tbody")).to_contain_text("₹",timeout=30000)
    page.click("#hamburger-btn")
    page.click("#nav-weather")
    page.click("#weather-analyze-btn")
    expect(page.locator(".wf-card")).to_have_count(5, timeout=30000)
    page.click("#nav-dashboard")
    page.click("#btn-hero-sample-flow")
    expect(page.locator("#flow-result-section")).to_be_visible(timeout=40000)
    for width,height in [(1440,900),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        for panel in ["dashboard","weather","market","flow"]:
            page.evaluate("p => switchModule(p)",panel)
            page.wait_for_timeout(950)
            target = {"dashboard":"#panel-dashboard","weather":"#weather-results",
                      "market":"#market-results","flow":"#flow-result-section"}[panel]
            page.locator(target).evaluate("node=>window.scrollTo({top:node.offsetTop-68,behavior:'instant'})")
            page.wait_for_timeout(250)
            page.screenshot(path=out / f"live-{width}-{panel}.png")
            assert page.locator(target).evaluate("el=>el.scrollWidth <= el.clientWidth+1"), (width,panel)
            print(width,panel,page.locator(target).evaluate("""el=>[el.clientWidth,el.scrollWidth,
              ...Array.from(el.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>innerWidth+2)
              .map(e=>e.className || e.tagName).slice(0,6)]"""))
    chrome.close()
