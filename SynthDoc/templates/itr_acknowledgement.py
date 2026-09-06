"""
ITR-V Income Tax Return Acknowledgement Generator (High-Fidelity Official CBDT Layout)
-------------------------------------------------------------------------------------
Generates official ITR-V e-filing acknowledgement with Code-128 barcode, 2D QR code,
income computation schedule, and digital e-verification trail.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_qr_code, draw_national_emblem, draw_stamp, draw_barcode_128, draw_income_tax_logo

def generate_itr_acknowledgement(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 16 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # Top Header Section
    header_y = height - 22 * mm
    draw_national_emblem(c, margin + 14 * mm, header_y - 11 * mm, size=48)
    
    c.setFillColor(colors.black)
    c.setFont("MuktaBold", 10.5)
    c.drawCentredString(width / 2, header_y + 6 * mm, "भारत सरकार / GOVERNMENT OF INDIA")
    c.setFont("MuktaBold", 9.5)
    c.drawCentredString(width / 2, header_y + 1 * mm, "आयकर विभाग / INCOME TAX DEPARTMENT")
    c.setFont("Helvetica-Bold", 9.5)
    c.drawCentredString(width / 2, header_y - 4 * mm, "INDIAN INCOME TAX RETURN ACKNOWLEDGEMENT")
    c.setFont("Helvetica-Bold", 8.5)
    c.drawCentredString(width / 2, header_y - 8 * mm, "[ITR-V]")
    c.setFont("Helvetica", 6.8)
    c.drawCentredString(width / 2, header_y - 12 * mm, "(See rule 12 of the Income-tax Rules, 1962)")
    
    ay = b.get("itr_ay", "2025-26")
    c.setFont("Helvetica-Bold", 8.5)
    c.drawCentredString(width / 2, header_y - 17 * mm, f"Assessment Year : {ay}")
    
    # Top Right QR code
    ack_no = b.get("itr_ack_no", "987654321012345")
    draw_qr_code(c, width - margin - 22 * mm, header_y - 16 * mm, 22 * mm, f"ITR-V:{b['pan']};AY:{ay};ACK:{ack_no}")
    
    # Code-128 Barcode & Income Tax Department Logo Strip below header
    curr_y = header_y - 24 * mm
    draw_barcode_128(c, margin + 10 * mm, curr_y - 12 * mm, ack_no, height_pt=20, width_mult=1.1)
    
    c.setFont("Courier-Bold", 7.5)
    c.drawString(margin + 10 * mm, curr_y - 16 * mm, f"ACK NO: {ack_no}")
    
    # Official ITD Emblem placed cleanly in strip (no collision with header text)
    draw_income_tax_logo(c, width - margin - 35 * mm, curr_y - 15 * mm, width_pt=42, height_pt=30)
    
    # 1. Personal Information Table
    curr_y -= 22 * mm
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, curr_y, "1. PERSONAL INFORMATION")
    curr_y -= 3 * mm
    
    style_itr_lbl = ParagraphStyle('ItrLbl', fontName='Helvetica-Bold', fontSize=7.2, leading=8.5, textColor=colors.black)
    style_itr_val = ParagraphStyle('ItrVal', fontName='Helvetica', fontSize=7.2, leading=8.5, textColor=colors.black)
    style_itr_val_r = ParagraphStyle('ItrValR', fontName='Mukta', fontSize=8, leading=9.5, alignment=2, textColor=colors.black)
    style_itr_val_rb = ParagraphStyle('ItrValRB', fontName='MuktaBold', fontSize=8.5, leading=10, alignment=2, textColor=colors.black)
    style_itr_lbl_b = ParagraphStyle('ItrLblB', fontName='MuktaBold', fontSize=7.8, leading=9.2, textColor=colors.black)
    
    form_no = "ITR-6 (Companies)" if "Company" in b["constitution"] else ("ITR-5 (LLP / Partnership)" if "LLP" in b["constitution"] else "ITR-4 (Sugam)")
    t1_rows = [
        [Paragraph("Permanent Account Number (PAN)", style_itr_lbl), Paragraph(b["pan"], style_itr_val)],
        [Paragraph("Name of Assessee", style_itr_lbl), Paragraph(b["name"].upper(), style_itr_val)],
        [Paragraph("Status / Constitution", style_itr_lbl), Paragraph(b["constitution"], style_itr_val)],
        [Paragraph("Form Number", style_itr_lbl), Paragraph(form_no, style_itr_val)],
        [Paragraph("e-Filing Acknowledgement Number", style_itr_lbl), Paragraph(ack_no, style_itr_val)],
        [Paragraph("Date of e-Filing", style_itr_lbl), Paragraph(b.get("itr_filing_date", "15/06/2025"), style_itr_val)]
    ]
    tbl1 = Table(t1_rows, colWidths=[62 * mm, 116 * mm])
    tbl1.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2.2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.2),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    tw1, th1 = tbl1.wrapOn(c, content_w, 80 * mm)
    tbl1.drawOn(c, margin, curr_y - th1)
    curr_y -= th1 + 8 * mm
    
    # 2. Computation of Income & Tax Table
    c.setFont("MuktaBold", 8.5)
    c.drawString(margin, curr_y, "2. COMPUTATION OF INCOME AND TAX (in ₹)")
    curr_y -= 3 * mm
    
    fin_rows = [
        [Paragraph("1. Gross Total Income", style_itr_lbl_b), Paragraph(f"₹ {b.get('itr_gti', '1,84,20,000')}", style_itr_val_rb)],
        [Paragraph("2. Total Deductions under Chapter VI-A", style_itr_lbl), Paragraph("₹ 15,00,000", style_itr_val_r)],
        [Paragraph("3. Total Income (1 - 2)", style_itr_lbl_b), Paragraph(f"₹ {b.get('itr_gti', '1,69,20,000')}", style_itr_val_rb)],
        [Paragraph("4. Net Tax Payable", style_itr_lbl), Paragraph(f"₹ {b.get('itr_tax_paid', '34,10,500')}", style_itr_val_r)],
        [Paragraph("5. Total Taxes Paid (Advance Tax + TDS + TCS)", style_itr_lbl_b), Paragraph(f"₹ {b.get('itr_tax_paid', '34,10,500')}", style_itr_val_rb)]
    ]
    tbl2 = Table(fin_rows, colWidths=[116 * mm, 62 * mm])
    tbl2.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2.2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.2),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    tw2, th2 = tbl2.wrapOn(c, content_w, 80 * mm)
    tbl2.drawOn(c, margin, curr_y - th2)
    curr_y -= th2 + 10 * mm
    
    # 3. Verification Statement
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, curr_y, "3. VERIFICATION")
    curr_y -= 4 * mm
    style_verif = ParagraphStyle('ItrVerif', fontName='Helvetica', fontSize=7.2, leading=9.5, textColor=colors.black)
    verif_text = (
        f"I, {b['signatory_name']}, {b['signatory_title']}, solemnly declare that to the best of my knowledge and belief, "
        "the information given in the return and the schedules thereto is correct and complete and is in accordance with the provisions of the Income-tax Act, 1961."
    )
    p_verif = Paragraph(verif_text, style_verif)
    vw, vh = p_verif.wrapOn(c, content_w, 40 * mm)
    p_verif.drawOn(c, margin, curr_y - vh)
    curr_y -= vh + 5 * mm
    
    # Digital Signature & Verification IP Details
    curr_y -= 12 * mm
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin, curr_y, "Filing & E-Verification Audit Trail:")
    c.setFont("Helvetica", 7)
    c.drawString(margin, curr_y - 4 * mm, f"• Verified electronically via Aadhaar OTP (Ref: OTP-984128-ITD)")
    c.drawString(margin, curr_y - 7.5 * mm, f"• Submission IP Address: 157.34.120.91 | Timestamp: {b.get('itr_filing_date','15/06/2025')} 14:22:18 IST")
    c.drawString(margin, curr_y - 11 * mm, f"• CPC Bangalore Processing Status: RETURN SUCCESSFULLY VERIFIED & TRANSMITTED")
    
    # Verification Stamp
    draw_stamp(c, width - margin - 40 * mm, curr_y - 6 * mm, text1="E-VERIFIED (ITD CPC)", text2=f"ACK: {ack_no[:10]}...", color_hex="#1B5E20", angle=4)
    
    c.showPage()
    c.save()
