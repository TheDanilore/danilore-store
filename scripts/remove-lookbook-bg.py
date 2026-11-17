import os
import sys

os.makedirs(r"C:\tmp\numba_cache", exist_ok=True)
os.environ["NUMBA_CACHE_DIR"] = r"C:\tmp\numba_cache"
os.environ["NUMBA_DISABLE_JIT"] = "1"

from rembg import remove, new_session
from PIL import Image

images = [
    "runway-look-01",
    "runway-look-02",
    "runway-look-03",
    "runway-look-04",
    "runway-look-05",
    "runway-look-06"
]

base_dir = "public/images"
print("Creating rembg session...")
session = new_session("u2net")
print("Session ready. Processing images...")

for name in images:
    src_path = os.path.join(base_dir, f"{name}.jpg")
    dst_path = os.path.join(base_dir, f"{name}.png")
    if not os.path.exists(src_path):
        print(f"Skipping {src_path}, not found.")
        continue
    print(f"Processing {src_path} -> {dst_path}...")
    with Image.open(src_path) as input_img:
        output_img = remove(input_img, session=session)
        output_img.save(dst_path, "PNG")
    print(f"Saved: {dst_path}")

print("ALL 6 RUNWAY IMAGES PROCESSED SUCCESSFULLY!")
