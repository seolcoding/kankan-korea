# Crops the real top bar out of a site screenshot (docs/media/intro) for the comparison page.
# Run: uv run --no-project --with pillow docs/brand/logo-concepts/src/crop.py
import pathlib
from PIL import Image

here = pathlib.Path(__file__).parent
src = here / "../../../media/intro/02-topics-births-desktop.png"
Image.open(src).crop((0, 0, 1000, 52)).save(here / "topbar.png", optimize=True)
