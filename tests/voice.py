"""Check voice routing with real feeds and simulated speech input. Run against npm start."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width":390,"height":844})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""
      window.SpeechRecognition = class {
        start(){ window.session=this; this.onstart() }
        abort(){}
      };
      speechSynthesis.speak = u => { window.lastSpeech=u; u.onstart() };
    """)
    page.goto("http://127.0.0.1:4173/")
    page.click("#btn-voice-assistant-orb")
    expect(page.locator("#voice-modal-overlay")).to_have_attribute("aria-hidden","false")
    response = page.locator("#voice-response-text")
    for option in page.locator("#voice-language option").all():
        page.select_option("#voice-language", option.get_attribute("value"))
        expect(page.locator(".voice-prompt-pill")).to_have_count(4)
    page.select_option("#voice-language","en")
    page.click("#btn-toggle-mic")
    page.evaluate("session.onresult({results:[{0:{transcript:'tomato price'},isFinal:true}]})")
    expect(response).to_contain_text("Tomato",timeout=35000)
    print(response.inner_text())
    page.click("#btn-voice-stop")
    page.click("#btn-voice-play")
    assert page.evaluate("lastSpeech.text") == response.inner_text()
    page.select_option("#voice-rate-select","1.15")
    assert abs(page.evaluate("lastSpeech.rate")-1.15)<.01
    page.select_option("#voice-language","hi")
    page.evaluate("() => { speechSynthesis.getVoices=()=>[{lang:'en-US'}]; window.lastSpeech=null; }")
    page.click("#btn-voice-play")
    expect(page.locator("#voice-audio-note")).to_contain_text("No Hindi voice")
    assert page.evaluate("lastSpeech") is None
    page.click("#btn-toggle-mic")
    page.evaluate("session.onerror({error:'not-allowed'})")
    expect(page.locator("#mic-hint-text")).to_contain_text("denied")
    field = page.locator("#voice-question input")
    field.fill("आज बारिश होगी?")
    field.press("Enter")
    expect(response).to_contain_text("Open-Meteo",timeout=35000)
    print(response.inner_text())
    field.fill("टमाटर का भाव")
    field.press("Enter")
    expect(response).to_contain_text("Tomato",timeout=35000)
    page.evaluate("() => {window.SpeechRecognition=window.webkitSpeechRecognition=undefined}")
    page.click("#btn-toggle-mic")
    expect(page.locator("#voice-transcript-text")).to_contain_text("does not support")
    assert not page.locator("#btn-toggle-mic.listening").count()
    assert page.locator(".voice-modal-box").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    page.keyboard.press("Escape")
    expect(page.locator("#voice-modal-overlay")).to_be_hidden()
    assert not errors, errors
    print("PASS voice controls, missing permissions and voices, typed questions and live feeds")
    browser.close()
