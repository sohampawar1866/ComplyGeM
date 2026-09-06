"""
PDF to High-Resolution JPG/PNG Rasterizer
-----------------------------------------
Uses PyMuPDF (fitz) and Pillow to render PDF pages to authentic scanned-quality
JPG and PNG images with optional subtle scanner rotation and texture.
"""

import os
import fitz  # PyMuPDF
from PIL import Image, ImageEnhance, ImageFilter
import random

def pdf_to_images(pdf_path, output_dir, dpi=200, add_scan_realism=False, format="jpg"):
    """
    Renders every page in a PDF file into high-res JPG or PNG images.
    Returns list of saved image filepaths.
    """
    os.makedirs(output_dir, exist_ok=True)
    base_name = os.path.splitext(os.path.basename(pdf_path))[0]
    saved_images = []
    
    doc = fitz.open(pdf_path)
    zoom = dpi / 72.0
    matrix = fitz.Matrix(zoom, zoom)
    
    for page_num in range(len(doc)):
        page = doc[page_num]
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        
        page_suffix = f"_page_{page_num + 1}" if len(doc) > 1 else ""
        ext = "jpg" if format.lower() in ["jpg", "jpeg"] else "png"
        img_filename = f"{base_name}{page_suffix}.{ext}"
        img_path = os.path.join(output_dir, img_filename)
        
        if not add_scan_realism:
            pix.save(img_path)
        else:
            # Temporary save to PIL for scan realism
            temp_path = os.path.join(output_dir, f"_temp_{img_filename}")
            pix.save(temp_path)
            
            with Image.open(temp_path) as img:
                img = img.convert("RGB")
                
                # 1. Very subtle rotation simulating physical feeder (-0.4 to +0.4 degrees)
                angle = random.uniform(-0.35, 0.35)
                img = img.rotate(angle, resample=Image.BICUBIC, expand=False, fillcolor=(255, 255, 255))
                
                # 2. Subtle scanner contrast adjustment
                enhancer = ImageEnhance.Contrast(img)
                img = enhancer.enhance(1.04)
                
                # 3. Save as high-quality JPG
                img.save(img_path, quality=94, optimize=True)
                
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
        saved_images.append(img_path)
        
    doc.close()
    return saved_images
