"""
Form GST REG-06 Registration Certificate Generator (Official 3-Page Document)
----------------------------------------------------------------------------
Generates official 3-page Form GST REG-06 Certificate issued under Rule 10(1)
including Main Certificate, Annexure A (Branches), and Annexure B (Directors).
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_qr_code, draw_national_emblem, draw_stamp

def generate_gst_certificate(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 16 * mm
    content_w = width - 2 * margin
    
    # -----------------------------------------------------------------------
    # PAGE 1: Main Registration Certificate
    # -----------------------------------------------------------------------
    draw_watermark(c, width, height)
    
    # Header Section
    top_y = height - 15 * mm
    draw_national_emblem(c, width / 2, top_y - 19 * mm, size=54)
    
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(width / 2, top_y - 23.5 * mm, "Government of India")
    c.setFont("Helvetica-Bold", 10.5)
    c.drawCentredString(width / 2, top_y - 28 * mm, "Form GST REG-06")
    c.setFont("Helvetica", 7.5)
    c.drawCentredString(width / 2, top_y - 32 * mm, "[See Rule 10(1)]")
    c.setFont("Helvetica-Bold", 11.5)
    c.drawCentredString(width / 2, top_y - 37 * mm, "Registration Certificate")
    
    # 9-Field Table
    curr_y = top_y - 42 * mm
    
    style_gst_lbl = ParagraphStyle('GstLbl', fontName='Helvetica-Bold', fontSize=7.2, leading=8.5, textColor=colors.black)
    style_gst_val = ParagraphStyle('GstVal', fontName='Helvetica', fontSize=7.5, leading=8.8, textColor=colors.black)
    style_gst_val_b = ParagraphStyle('GstValB', fontName='Helvetica-Bold', fontSize=8, leading=9.2, textColor=colors.black)
    
    addr_text = f"{b.get('door_no', 'Plot 14')}, {b.get('premises', 'MIDC')}, {b['city']}, District {b['district']}, {b['state']} - {b['pincode']}"
    
    fields = [
        (Paragraph("Registration Number :", style_gst_lbl), Paragraph(b["gstin"], style_gst_val_b)),
        (Paragraph("1. Legal Name", style_gst_lbl), Paragraph(b.get("gst_signatory_name", b["name"]), style_gst_val)),
        (Paragraph("2. Trade Name, if any", style_gst_lbl), Paragraph(b.get("trade_name", b["name"]), style_gst_val)),
        (Paragraph("3. Constitution of Business", style_gst_lbl), Paragraph(b["constitution"], style_gst_val)),
        (Paragraph("4. Address of Principal Place of Business", style_gst_lbl), Paragraph(addr_text, style_gst_val)),
        (Paragraph("5. Date of Liability", style_gst_lbl), Paragraph(b["gst_liability_date"], style_gst_val)),
        (Paragraph("6. Period of Validity", style_gst_lbl), Paragraph(f"From {b['gst_liability_date']}   To   NA (Regular)", style_gst_val)),
        (Paragraph("7. Type of Registration", style_gst_lbl), Paragraph(b["gst_status"], style_gst_val)),
        (Paragraph("8. Particulars of Approving Authority", style_gst_lbl), Paragraph(f"State Jurisdiction: Ward 4, {b['district']}, {b['state']}", style_gst_val))
    ]
    
    gst_cols = [60 * mm, 118 * mm]
    gst_tbl = Table(fields, colWidths=gst_cols)
    gst_tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.8, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2.2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.2),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    gw, gh = gst_tbl.wrapOn(c, content_w, 150 * mm)
    gst_tbl.drawOn(c, margin, curr_y - gh)
    curr_row_y = curr_y - gh
    
    # Date of issue and signature
    bottom_y = curr_row_y - 12 * mm
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, bottom_y, f"Date of issue of Certificate :  {b['gst_issue_date']}")
    
    # QR Code for GST portal verification
    draw_qr_code(c, margin + 10 * mm, bottom_y - 36 * mm, 30 * mm, f"https://services.gst.gov.in/services/searchtp?gstin={b['gstin']}")
    
    # Approving Authority box
    auth_x = width - margin - 75 * mm
    c.setFont("Helvetica-Bold", 8)
    c.drawString(auth_x, bottom_y - 5 * mm, "Details of Approving Authority")
    c.setFont("Helvetica", 7.5)
    c.drawString(auth_x, bottom_y - 9.5 * mm, f"Signature: Digitally Signed by Superintendent")
    c.drawString(auth_x, bottom_y - 13.5 * mm, f"Name: Sh. Rajeshwar Sharma")
    c.drawString(auth_x, bottom_y - 17.5 * mm, f"Designation: Superintendent, Range II")
    c.drawString(auth_x, bottom_y - 21.5 * mm, f"Jurisdiction: Central GST Division, {b['district']}")
    
    # Verification Stamp
    draw_stamp(c, auth_x + 30 * mm, bottom_y - 38 * mm, text1="GSTN PORTAL RECORD", text2="EINVOICE API ACTIVE", color_hex="#1B5E20", angle=-6)
    
    # Footer Notice
    c.setFont("Helvetica-Oblique", 6.8)
    c.setFillColor(colors.HexColor("#555555"))
    c.drawCentredString(width / 2, 16 * mm, "Note: The registration certificate is required to be prominently displayed at all places of business in the State.")
    c.drawRightString(width - margin, 12 * mm, "Page 1 of 3")
    
    c.showPage()
    
    # -----------------------------------------------------------------------
    # PAGE 2: Annexure A (Additional Places of Business)
    # -----------------------------------------------------------------------
    draw_watermark(c, width, height)
    
    p2_top = height - 25 * mm
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawCentredString(width / 2, p2_top, "Annexure A")
    c.setFont("Helvetica-Bold", 9.5)
    c.drawCentredString(width / 2, p2_top - 5 * mm, "Details of Additional Places of Business")
    
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, p2_top - 16 * mm, f"GSTIN :  {b['gstin']}")
    c.drawString(margin, p2_top - 21 * mm, f"Legal Name :  {b['name']}")
    c.drawString(margin, p2_top - 26 * mm, f"Trade Name :  {b.get('trade_name', b['name'])}")
    
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, p2_top - 34 * mm, "Total Number of Additional Places of Business in the State :  1")
    
    # Annexure A Table
    tbl2_y = p2_top - 40 * mm
    
    ann_a_data = [
        [
            Paragraph("<b>Sr. No.</b>", style_gst_lbl),
            Paragraph("<b>Name of Premises / Building</b>", style_gst_lbl),
            Paragraph("<b>Address</b>", style_gst_lbl)
        ],
        [
            Paragraph("1", style_gst_val),
            Paragraph("Central Warehouse & Fabrication Yard", style_gst_val),
            Paragraph(f"Plot 28/B, Additional Industrial Area, {b['city']}, District {b['district']}, {b['state']} - {b['pincode']}", style_gst_val)
        ]
    ]
    ann_a_cols = [18 * mm, 60 * mm, 100 * mm]
    ann_a_tbl = Table(ann_a_data, colWidths=ann_a_cols)
    ann_a_tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    aw, ah = ann_a_tbl.wrapOn(c, content_w, 60 * mm)
    ann_a_tbl.drawOn(c, margin, tbl2_y - ah)
    
    c.drawRightString(width - margin, 12 * mm, "Page 2 of 3")
    c.showPage()
    
    # -----------------------------------------------------------------------
    # PAGE 3: Annexure B (Details of Managing / Whole-time Directors / Partners)
    # -----------------------------------------------------------------------
    draw_watermark(c, width, height)
    
    p3_top = height - 25 * mm
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawCentredString(width / 2, p3_top, "Annexure B")
    c.setFont("Helvetica-Bold", 9.5)
    c.drawCentredString(width / 2, p3_top - 5 * mm, "Details of [Managing / Whole-time Director / Partners / Proprietor]")
    
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, p3_top - 16 * mm, f"GSTIN :  {b['gstin']}")
    c.drawString(margin, p3_top - 21 * mm, f"Legal Name :  {b['name']}")
    c.drawString(margin, p3_top - 26 * mm, f"Trade Name :  {b.get('trade_name', b['name'])}")
    
    # Annexure B Director Table
    tbl3_y = p3_top - 34 * mm
    c.setLineWidth(0.6)
    c.rect(margin, tbl3_y - 45 * mm, content_w, 45 * mm, fill=0, stroke=1)
    c.line(margin, tbl3_y - 7 * mm, width - margin, tbl3_y - 7 * mm)
    c.line(margin + 14 * mm, tbl3_y - 45 * mm, margin + 14 * mm, tbl3_y)
    c.line(margin + 46 * mm, tbl3_y - 45 * mm, margin + 46 * mm, tbl3_y)
    c.line(margin + 120 * mm, tbl3_y - 45 * mm, margin + 120 * mm, tbl3_y)
    
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin + 2 * mm, tbl3_y - 5 * mm, "S. No.")
    c.drawString(margin + 18 * mm, tbl3_y - 5 * mm, "Photo")
    c.drawString(margin + 50 * mm, tbl3_y - 5 * mm, "Name & Designation")
    c.drawString(margin + 124 * mm, tbl3_y - 5 * mm, "Resident of State")
    
    # Realistic Photo box with portrait silhouette
    photo_box_x = margin + 18 * mm
    photo_box_y = tbl3_y - 40 * mm
    c.setFillColor(colors.HexColor("#E2E8F0"))
    c.rect(photo_box_x, photo_box_y, 22 * mm, 28 * mm, fill=1, stroke=1)
    c.setFillColor(colors.HexColor("#64748B"))
    head_cx = photo_box_x + 11 * mm
    head_cy = photo_box_y + 18 * mm
    c.circle(head_cx, head_cy, 4.5 * mm, stroke=0, fill=1)
    sp = c.beginPath()
    sp.moveTo(head_cx - 8 * mm, photo_box_y + 3 * mm)
    sp.curveTo(head_cx - 6 * mm, photo_box_y + 10 * mm, head_cx + 6 * mm, photo_box_y + 10 * mm, head_cx + 8 * mm, photo_box_y + 3 * mm)
    sp.lineTo(head_cx + 8 * mm, photo_box_y + 1 * mm)
    sp.lineTo(head_cx - 8 * mm, photo_box_y + 1 * mm)
    sp.close()
    c.drawPath(sp, fill=1, stroke=0)
    
    # Name & Details
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 8)
    gst_sig = b.get("gst_signatory_name", b["signatory_name"])
    c.drawString(margin + 50 * mm, tbl3_y - 15 * mm, f"Name :  {gst_sig}")
    c.setFont("Helvetica", 7.5)
    c.drawString(margin + 50 * mm, tbl3_y - 20 * mm, f"Designation :  {b['signatory_title']}")
    c.drawString(margin + 50 * mm, tbl3_y - 25 * mm, f"Father's Name :  {b.get('father_name', 'Vasant Deshmukh')}")
    c.drawString(margin + 50 * mm, tbl3_y - 30 * mm, f"Director PAN :  {b.get('director_pan', b['pan'])}")
    
    # Resident of State
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin + 128 * mm, tbl3_y - 20 * mm, f"Yes ({b['state']})")
    
    c.drawRightString(width - margin, 12 * mm, "Page 3 of 3")
    c.showPage()
    
    c.save()
