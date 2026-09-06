"""
CTS-2010 Cancelled Cheque & Bank Mandate Generator (High-Fidelity Official Layout)
--------------------------------------------------------------------------------
Generates authentic Indian CTS-2010 cheque with vector bank logo, Guilloche waves,
IFSC, account number, MICR band, and bold red CANCELLED stamp.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_cancelled_cheque_stamp, draw_bank_logo, draw_guilloche_pattern

def generate_bank_cheque(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    
    draw_watermark(c, width, height)
    
    # Cheque placed in center of A4 page as a scanned financial proof
    chq_w = 178 * mm
    chq_h = 78 * mm
    chq_x = (width - chq_w) / 2
    chq_y = height / 2 - chq_h / 2 + 25 * mm
    
    # Outer Border
    c.setStrokeColor(colors.HexColor("#475569"))
    c.setLineWidth(1)
    c.rect(chq_x, chq_y, chq_w, chq_h, fill=0, stroke=1)
    
    # Pastel green security base
    c.setFillColor(colors.HexColor("#F0FDF4"))
    c.rect(chq_x + 0.5 * mm, chq_y + 0.5 * mm, chq_w - 1 * mm, chq_h - 1 * mm, fill=1, stroke=0)
    
    # Security Guilloche Waves
    draw_guilloche_pattern(c, chq_x + 1 * mm, chq_y + 12 * mm, chq_w - 2 * mm, chq_h - 14 * mm, color_hex="#BBF7D0", alpha=0.5)
    
    # Bank Logo & Header Left
    bank_n = b.get("bank_name", "State Bank of India")
    b_upper = bank_n.upper()
    
    if "ICICI" in b_upper:
        draw_bank_logo(c, chq_x + 28 * mm, chq_y + chq_h - 8.5 * mm, bank_n, size=24 * mm)
        c.setFillColor(colors.HexColor("#0F172A"))
        c.setFont("Helvetica", 6.5)
        c.drawString(chq_x + 8.8 * mm, chq_y + chq_h - 14.5 * mm, b.get("bank_branch", "MIDC Industrial Estate Branch"))
        c.setFont("Helvetica-Bold", 7)
        c.drawString(chq_x + 8.8 * mm, chq_y + chq_h - 18 * mm, f"RTGS / NEFT / IFSC: {b.get('bank_ifsc', 'ICIC0001098')}")
    elif "HDFC" in b_upper:
        draw_bank_logo(c, chq_x + 28 * mm, chq_y + chq_h - 8.5 * mm, bank_n, size=24 * mm)
        c.setFillColor(colors.HexColor("#0F172A"))
        c.setFont("Helvetica", 6.5)
        c.drawString(chq_x + 8.8 * mm, chq_y + chq_h - 14.5 * mm, b.get("bank_branch", "MIDC Industrial Estate Branch"))
        c.setFont("Helvetica-Bold", 7)
        c.drawString(chq_x + 8.8 * mm, chq_y + chq_h - 18 * mm, f"RTGS / NEFT / IFSC: {b.get('bank_ifsc', 'HDFC0000456')}")
    else:
        draw_bank_logo(c, chq_x + 14 * mm, chq_y + chq_h - 12 * mm, bank_n, size=13 * mm)
        c.setFillColor(colors.HexColor("#0F172A"))
        c.setFont("Helvetica-Bold", 10.5)
        c.drawString(chq_x + 23 * mm, chq_y + chq_h - 10 * mm, bank_n.upper())
        c.setFont("Helvetica", 6.5)
        c.drawString(chq_x + 23 * mm, chq_y + chq_h - 14 * mm, b.get("bank_branch", "MIDC Industrial Estate Branch"))
        c.setFont("Helvetica-Bold", 7)
        c.drawString(chq_x + 23 * mm, chq_y + chq_h - 18 * mm, f"RTGS / NEFT / IFSC: {b.get('bank_ifsc', 'SBIN0001234')}")
    
    # Date boxes on Top Right (DD MM YYYY)
    date_x = chq_x + chq_w - 48 * mm
    date_y = chq_y + chq_h - 15 * mm
    c.setFont("Helvetica-Bold", 5.5)
    c.drawRightString(chq_x + chq_w - 8 * mm, date_y + 8 * mm, "Valid for 3 months only")
    c.drawString(date_x, date_y + 6 * mm, "D   D   M   M   Y   Y   Y   Y")
    for i in range(8):
        c.rect(date_x + i * 4.8 * mm, date_y, 4.5 * mm, 5.2 * mm, fill=0, stroke=1)
        
    # Payee Line
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(chq_x + 8 * mm, chq_y + chq_h - 28 * mm, "PAY")
    c.setLineWidth(0.6)
    c.line(chq_x + 18 * mm, chq_y + chq_h - 28 * mm, chq_x + chq_w - 24 * mm, chq_y + chq_h - 28 * mm)
    c.setFont("Helvetica", 6)
    c.drawRightString(chq_x + chq_w - 8 * mm, chq_y + chq_h - 28 * mm, "OR BEARER")
    
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(chq_x + 22 * mm, chq_y + chq_h - 27 * mm, "*** CANCELLED FOR GeM MANDATE ***")
    
    # Rupees Line
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(chq_x + 8 * mm, chq_y + chq_h - 37 * mm, "RUPEES")
    c.line(chq_x + 24 * mm, chq_y + chq_h - 37 * mm, chq_x + chq_w - 48 * mm, chq_y + chq_h - 37 * mm)
    
    # Amount Box on Right
    amt_box_x = chq_x + chq_w - 44 * mm
    amt_box_y = chq_y + chq_h - 44 * mm
    c.rect(amt_box_x, amt_box_y, 36 * mm, 9 * mm, fill=1, stroke=1)
    c.setFillColor(colors.white)
    c.rect(amt_box_x + 0.5 * mm, amt_box_y + 0.5 * mm, 35 * mm, 8 * mm, fill=1, stroke=0)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(amt_box_x + 2 * mm, amt_box_y + 2.5 * mm, "₹  --- XXX ---")
    
    # Account Number Box
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(chq_x + 8 * mm, chq_y + 21 * mm, "A/c No.")
    c.rect(chq_x + 22 * mm, chq_y + 18 * mm, 68 * mm, 7.5 * mm, fill=1, stroke=1)
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.rect(chq_x + 22 * mm, chq_y + 18 * mm, 68 * mm, 7.5 * mm, fill=1, stroke=1)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 10.5)
    chq_acc = b.get("cheque_account_no", b.get("bank_account_no", "392019482710"))
    c.drawString(chq_x + 25 * mm, chq_y + 20 * mm, chq_acc)
    
    # Payable at par notice
    c.setFont("Helvetica", 5.5)
    c.drawString(chq_x + 8 * mm, chq_y + 14 * mm, f"Payable at par at all branches of {b.get('bank_name', 'State Bank of India')} in India")
    
    # Signatory info right
    chq_holder = b.get("cheque_account_name", b["name"])
    sig_font_size = 7.5 if len(chq_holder) <= 28 else (6.5 if len(chq_holder) <= 38 else 5.8)
    c.setFont("Helvetica-Bold", sig_font_size)
    c.drawRightString(chq_x + chq_w - 10 * mm, chq_y + 25 * mm, f"For {chq_holder}")
    c.setFont("Helvetica", 6.8)
    c.drawRightString(chq_x + chq_w - 10 * mm, chq_y + 15 * mm, "Authorised Signatory")
    
    # Bottom White MICR Band
    micr_h = 11 * mm
    c.setFillColor(colors.white)
    c.rect(chq_x, chq_y, chq_w, micr_h, fill=1, stroke=1)
    c.setFillColor(colors.black)
    c.setFont("Courier-Bold", 9.5)
    micr_code = b.get("micr_code", "440002015")
    c.drawCentredString(chq_x + chq_w / 2, chq_y + 3.5 * mm, f"⑈ 104822 ⑈  {micr_code}⑆  002410 ⑈  29")
    
    # Bold Parallel CANCELLED Stamp
    draw_cancelled_cheque_stamp(c, width, height + 50 * mm)
    
    # Bank Mandate Verification Summary Block Below Cheque
    info_y = chq_y - 20 * mm
    c.setFont("Helvetica-Bold", 9)
    c.setFillColor(colors.HexColor("#0F172A"))
    c.drawCentredString(width / 2, info_y, "BANK MANDATE & CANCELLED CHEQUE VERIFICATION STATEMENT")
    
    c.setFont("Helvetica", 7.5)
    c.setFillColor(colors.HexColor("#334155"))
    c.drawCentredString(width / 2, info_y - 5 * mm, f"Direct Bank Transfer (DBT) & EMD Refund Mandate for Tender Ref: GEM/2026/CPCL/00871")
    
    # Account verification details grid
    grid_y = info_y - 12 * mm
    
    style_mandate_lbl = ParagraphStyle('MandateLbl', fontName='Helvetica-Bold', fontSize=7.2, leading=8.5, textColor=colors.HexColor("#1E293B"))
    style_mandate_val = ParagraphStyle('MandateVal', fontName='Helvetica', fontSize=7.2, leading=8.5, textColor=colors.HexColor("#0F172A"))
    
    mandate_data = [
        [
            Paragraph("Beneficiary Account Name:", style_mandate_lbl),
            Paragraph(chq_holder, style_mandate_val),
            Paragraph("Bank Name:", style_mandate_lbl),
            Paragraph(str(b.get('bank_name', 'State Bank of India')), style_mandate_val)
        ],
        [
            Paragraph("Bank Account Number:", style_mandate_lbl),
            Paragraph(str(chq_acc), style_mandate_val),
            Paragraph("IFSC Code:", style_mandate_lbl),
            Paragraph(str(b.get('bank_ifsc', 'SBIN0004123')), style_mandate_val)
        ],
        [
            Paragraph("Account Type:", style_mandate_lbl),
            Paragraph("Current Account (Commercial)", style_mandate_val),
            Paragraph("MICR Code:", style_mandate_lbl),
            Paragraph(str(b.get('micr_code', '440002015')), style_mandate_val)
        ]
    ]
    
    mandate_cols = [40 * mm, 50 * mm, 30 * mm, 58 * mm]
    mandate_tbl = Table(mandate_data, colWidths=mandate_cols)
    mandate_tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.HexColor("#CBD5E1")),
        ('INNERGRID', (0,0), (-1,-1), 0.6, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    mw, mh = mandate_tbl.wrapOn(c, chq_w, 40 * mm)
    mandate_tbl.drawOn(c, chq_x, grid_y - mh)
    
    c.showPage()
    c.save()
