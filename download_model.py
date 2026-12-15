"""Fetch the pinned AgriVision model once and verify it before use."""
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen

MODEL = Path(__file__).resolve().parent / "model" / "agrivision_int8.onnx"
SHA256 = "ee2239c3e679b98a224a19944e6eddefd900841acee112bf745b6558c8e4759b"
URL = ("https://huggingface.co/hojayfa-sir/agrivision-plant-disease/resolve/"
       "7deb7d3424a7e52fd40b5d366faddf47438364a7/agrivision_int8.onnx")


def main():
    if MODEL.exists():
        if sha256(MODEL.read_bytes()).hexdigest() != SHA256:
            raise SystemExit("Existing weights differ. Move them aside and run this command again.")
        print("AgriVision weights already verified.")
        return
    print("Downloading AgriVision for research and education (28 MB)…")
    with urlopen(URL, timeout=90) as response:
        data = response.read(30_000_000)
    if sha256(data).hexdigest() != SHA256:
        raise SystemExit("Download failed checksum verification. No weights were saved.")
    MODEL.write_bytes(data)
    print("AgriVision weights verified and saved.")


if __name__ == "__main__":
    main()
