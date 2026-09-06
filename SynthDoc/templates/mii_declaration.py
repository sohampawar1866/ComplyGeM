"""
Make in India (MII) / Local Content Affidavit Generator (Non-Judicial Stamp Paper)
----------------------------------------------------------------------------------
Generates official notarized Self-Declaration Affidavit on Indian Non-Judicial Stamp Paper
in compliance with DPIIT Public Procurement Order 2017 and Rule 153(iii) of GFR 2017.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_stamp, draw_stamp_paper_header, draw_qr_code, draw_make_in_india_logo

def generate_mii_declaration(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 18 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # 1. Non-Judicial Stamp Paper Ornate Header
    draw_stamp_paper_header(c, width, height, state_name=b.get("state", "MAHARASHTRA"), value_inr=100)
    
    # 2. Document Title
    top_y = height - 64 * mm
    c.setFillColor(colors.HexColor("#0F172A"))
    c.setFont("Helvetica-Bold", 10.5)
    c.drawCentredString(width / 2, top_y, "AFFIDAVIT / SELF-DECLARATION FOR LOCAL CONTENT")
    c.setFont("Helvetica-Bold", 8.5)
    c.drawCentredString(width / 2, top_y - 4.5 * mm, "UNDER PUBLIC PROCUREMENT (PREFERENCE TO MAKE IN INDIA) ORDER, 2017")
    c.setFont("Helvetica", 6.8)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawCentredString(width / 2, top_y - 8.5 * mm, "(Issued in terms of DPIIT Notification No. P-45021/2/2017-PP (BE-II) & Rule 153(iii) GFR 2017)")
    
    c.setLineWidth(0.6)
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.line(margin, top_y - 11 * mm, width - margin, top_y - 11 * mm)
    
    # 3. Addressee Block & Make in India Logo
    curr_y = top_y - 17 * mm
    draw_make_in_india_logo(c, width - margin - 35 * mm, curr_y - 14 * mm, width_pt=90, height_pt=42)
    
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(margin, curr_y, "To,")
    c.setFont("Helvetica", 7.5)
    c.drawString(margin, curr_y - 3.8 * mm, "The Procurement Officer / General Manager (Contracts & Materials)")
    c.drawString(margin, curr_y - 7.5 * mm, "Chennai Petroleum Corporation Limited (CPCL)")
    c.drawString(margin, curr_y - 11.2 * mm, "Ministry of Petroleum & Natural Gas, Government of India")
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(margin, curr_y - 15.5 * mm, "Tender Reference : GEM/2026/CPCL/00871  |  Problem Statement ID: 26100")
    
    # 4. Affidavit Body
    curr_y -= 23 * mm
    decl = b.get("declared_attributes", {})
    lc_percent = decl.get("local_content_percent_claimed", 75)
    supplier_class = "Class-I Local Supplier (Local Content >= 50%)" if lc_percent >= 50 else "Class-II Local Supplier (Local Content >= 20% & < 50%)"
    
    paras = [
        f"I, {b['signatory_name']}, {b['signatory_title']} of M/s {b['name']}, solemnly affirm and declare as under:",
        f"1. That our entity having registered office at {b.get('door_no','Plot 14')}, {b['city']}, {b['state']} - {b['pincode']} meets the mandatory local content requirement specified under Tender Ref GEM/2026/CPCL/00871.",
        f"2. That the percentage of Local Content in the goods / services supplied under this tender is {lc_percent}%.",
        f"3. We accordingly declare ourselves as a '{supplier_class}' under the Public Procurement (Preference to Make in India) Policy.",
        f"4. The location at which local value addition is made: Plant Unit, {b.get('door_no','Plot 14')}, {b.get('premises','MIDC')}, {b['city']}, {b['state']}.",
        "5. I understand that false declarations attract penalties under Rule 175(1)(i)(h) and debarment under Rule 151(iii) of GFR 2017."
    ]
    
    style_mii_body = ParagraphStyle('MiiBody', fontName='Helvetica', fontSize=7.5, leading=10, textColor=colors.black)
    for p in paras:
        para = Paragraph(p, style_mii_body)
        pw, ph = para.wrapOn(c, content_w, 50 * mm)
        para.drawOn(c, margin, curr_y - ph)
        curr_y -= ph + 2.5 * mm
            
    # 5. Local Content Breakdown Table
    curr_y -= 1 * mm
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(margin, curr_y, "LOCAL CONTENT SCHEDULE:")
    curr_y -= 3.5 * mm
    
    style_tbl_h = ParagraphStyle('MiiTH', fontName='Helvetica-Bold', fontSize=7.2, leading=8.5, textColor=colors.black)
    style_tbl_c = ParagraphStyle('MiiTC', fontName='Helvetica', fontSize=7, leading=8.5, textColor=colors.black)
    
    table_data = [
        [
            Paragraph("<b>Component / Item Description</b>", style_tbl_h),
            Paragraph("<b>Country of Origin</b>", style_tbl_h),
            Paragraph("<b>% Local Value Addition</b>", style_tbl_h)
        ],
        [
            Paragraph("High-Pressure Alloy Flanges / Packaging Raw Material", style_tbl_c),
            Paragraph("INDIA (Domestic)", style_tbl_c),
            Paragraph(f"{lc_percent}%", style_tbl_c)
        ],
        [
            Paragraph("Heat Treatment, Machining & Testing Operations", style_tbl_c),
            Paragraph("INDIA (Plant)", style_tbl_c),
            Paragraph("100%", style_tbl_c)
        ]
    ]
    tbl = Table(table_data, colWidths=[84 * mm, 45 * mm, 45 * mm])
    tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('LINEBELOW', (0,0), (-1,0), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    tw, th = tbl.wrapOn(c, content_w, 60 * mm)
    tbl.drawOn(c, margin, curr_y - th)
    curr_y -= th + 8 * mm
    
    # 6. Notary Attestation Block & Signatures
    curr_y -= 3 * mm
    
    # Deponent signature on left
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin, curr_y, "DEPONENT")
    c.setFont("Helvetica", 7)
    c.drawString(margin, curr_y - 4.5 * mm, f"For M/s {b['name']}")
    c.drawString(margin, curr_y - 8.5 * mm, f"Sign: ___________________________")
    c.drawString(margin, curr_y - 12.5 * mm, f"Name: {b['signatory_name']} ({b['signatory_title']})")
    
    # Notary Public on right
    notary_x = width - margin - 70 * mm
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(notary_x, curr_y, "ATTESTED BEFORE ME")
    c.setFont("Helvetica", 7)
    c.drawString(notary_x, curr_y - 4.5 * mm, "Adv. S. M. Kulkarni, Notary Public")
    c.drawString(notary_x, curr_y - 8.5 * mm, f"Reg. No. MH/NOT/2019/8412")
    c.drawString(notary_x, curr_y - 12.5 * mm, f"City: {b['city']}, District: {b['district']}")
    
    # Notary Stamp
    draw_stamp(c, notary_x + 30 * mm, curr_y - 28 * mm, text1="NOTARY PUBLIC OF INDIA", text2="ATTESTED & RECORDED", color_hex="#C2410C", angle=4)
    
    c.showPage()
    c.save()
