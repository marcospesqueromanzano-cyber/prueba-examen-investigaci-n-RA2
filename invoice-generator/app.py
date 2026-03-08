import os
import io
import json
from datetime import datetime
from flask import Flask, request, jsonify, send_file, render_template

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_RIGHT, TA_CENTER, TA_LEFT

from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

app = Flask(__name__)
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "output")
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ─────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────

def format_currency(amount, symbol="€"):
    try:
        return f"{float(amount):,.2f} {symbol}"
    except (ValueError, TypeError):
        return f"0.00 {symbol}"


def calculate_totals(items, tax_rate, discount):
    subtotal = sum(float(i["quantity"]) * float(i["unit_price"]) for i in items)
    discount_amount = subtotal * (float(discount) / 100)
    taxable = subtotal - discount_amount
    tax_amount = taxable * (float(tax_rate) / 100)
    total = taxable + tax_amount
    return {
        "subtotal": subtotal,
        "discount_amount": discount_amount,
        "taxable": taxable,
        "tax_amount": tax_amount,
        "total": total,
    }


# ─────────────────────────────────────────────
#  PDF GENERATION
# ─────────────────────────────────────────────

def generate_pdf(data):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    PRIMARY = colors.HexColor("#1e3a5f")
    ACCENT = colors.HexColor("#2980b9")
    LIGHT_BG = colors.HexColor("#f0f4f8")
    WHITE = colors.white
    GRAY = colors.HexColor("#6c757d")

    style_normal = ParagraphStyle("normal", fontSize=9, fontName="Helvetica")
    style_bold = ParagraphStyle("bold", fontSize=9, fontName="Helvetica-Bold")
    style_small = ParagraphStyle("small", fontSize=8, fontName="Helvetica", textColor=GRAY)
    style_right = ParagraphStyle("right", fontSize=9, fontName="Helvetica", alignment=TA_RIGHT)
    style_right_bold = ParagraphStyle("right_bold", fontSize=9, fontName="Helvetica-Bold", alignment=TA_RIGHT)
    style_center = ParagraphStyle("center", fontSize=9, fontName="Helvetica", alignment=TA_CENTER)

    totals = calculate_totals(data["items"], data.get("tax_rate", 21), data.get("discount", 0))
    currency = data.get("currency", "€")
    story = []

    # ── Header ──
    header_data = [
        [
            Paragraph(f"<font size='22' color='#1e3a5f'><b>{data['company_name']}</b></font>", styles["Normal"]),
            Paragraph(f"<font size='28' color='#1e3a5f'><b>FACTURA</b></font>", ParagraphStyle("h", alignment=TA_RIGHT)),
        ]
    ]
    header_table = Table(header_data, colWidths=[10 * cm, 7 * cm])
    header_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=2, color=PRIMARY, spaceAfter=10))

    # ── Company & Invoice info ──
    company_info = "\n".join(filter(None, [
        data.get("company_address", ""),
        data.get("company_city", ""),
        data.get("company_tax_id", ""),
        data.get("company_email", ""),
        data.get("company_phone", ""),
    ]))

    invoice_info_data = [
        ["Nº Factura:", data.get("invoice_number", "")],
        ["Fecha emisión:", data.get("issue_date", "")],
        ["Fecha vencimiento:", data.get("due_date", "")],
    ]
    invoice_table = Table(invoice_info_data, colWidths=[4 * cm, 3 * cm])
    invoice_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [LIGHT_BG, WHITE]),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#dee2e6")),
        ("PADDING", (0, 0), (-1, -1), 5),
    ]))

    info_row = Table(
        [[Paragraph(company_info.replace("\n", "<br/>"), style_normal), invoice_table]],
        colWidths=[10 * cm, 7 * cm],
    )
    info_row.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    story.append(Spacer(1, 0.3 * cm))
    story.append(info_row)
    story.append(Spacer(1, 0.5 * cm))

    # ── Client info ──
    client_block_data = [[
        Paragraph("<b>FACTURAR A:</b>", style_bold),
    ]]
    client_details = "\n".join(filter(None, [
        f"<b>{data.get('client_name','')}</b>",
        data.get("client_address", ""),
        data.get("client_city", ""),
        data.get("client_tax_id", ""),
        data.get("client_email", ""),
    ]))
    client_table = Table(
        [[Paragraph("<b>FACTURAR A:</b>", style_bold)],
         [Paragraph(client_details.replace("\n", "<br/>"), style_normal)]],
        colWidths=[17 * cm],
    )
    client_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("BACKGROUND", (0, 1), (-1, -1), LIGHT_BG),
        ("PADDING", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#dee2e6")),
    ]))
    story.append(client_table)
    story.append(Spacer(1, 0.5 * cm))

    # ── Items table ──
    col_widths = [1.2 * cm, 6.5 * cm, 2.5 * cm, 3 * cm, 3.8 * cm]
    items_header = [
        Paragraph("<b>#</b>", style_center),
        Paragraph("<b>Descripción</b>", style_bold),
        Paragraph("<b>Cantidad</b>", style_center),
        Paragraph("<b>Precio unit.</b>", style_right_bold),
        Paragraph("<b>Total</b>", style_right_bold),
    ]
    items_rows = [items_header]
    for idx, item in enumerate(data["items"], 1):
        qty = float(item["quantity"])
        price = float(item["unit_price"])
        line_total = qty * price
        items_rows.append([
            Paragraph(str(idx), style_center),
            Paragraph(item["description"], style_normal),
            Paragraph(str(qty).rstrip("0").rstrip("."), style_center),
            Paragraph(format_currency(price, currency), style_right),
            Paragraph(format_currency(line_total, currency), style_right),
        ])

    items_table = Table(items_rows, colWidths=col_widths, repeatRows=1)
    row_colors = [LIGHT_BG if i % 2 == 0 else WHITE for i in range(len(items_rows) - 1)]
    items_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#dee2e6")),
        ("PADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        *[("BACKGROUND", (0, i + 1), (-1, i + 1), row_colors[i]) for i in range(len(row_colors))],
    ]))
    story.append(items_table)
    story.append(Spacer(1, 0.4 * cm))

    # ── Totals ──
    totals_data = [
        ["Subtotal:", format_currency(totals["subtotal"], currency)],
    ]
    if float(data.get("discount", 0)) > 0:
        totals_data.append([f"Descuento ({data['discount']}%):", f"- {format_currency(totals['discount_amount'], currency)}"])
        totals_data.append(["Base imponible:", format_currency(totals["taxable"], currency)])
    totals_data.append([f"IVA ({data.get('tax_rate', 21)}%):", format_currency(totals["tax_amount"], currency)])

    totals_table_inner = Table(totals_data, colWidths=[4 * cm, 3 * cm])
    totals_table_inner.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("PADDING", (0, 0), (-1, -1), 4),
        ("LINEABOVE", (0, -1), (-1, -1), 0.5, GRAY),
    ]))

    total_row = Table(
        [[Paragraph("<b>TOTAL</b>", ParagraphStyle("tot", fontSize=11, fontName="Helvetica-Bold")),
          Paragraph(f"<b>{format_currency(totals['total'], currency)}</b>",
                    ParagraphStyle("tot_r", fontSize=11, fontName="Helvetica-Bold", alignment=TA_RIGHT))]],
        colWidths=[4 * cm, 3 * cm],
    )
    total_row.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), PRIMARY),
        ("TEXTCOLOR", (0, 0), (-1, -1), WHITE),
        ("PADDING", (0, 0), (-1, -1), 8),
    ]))

    totals_wrapper = Table(
        [[totals_table_inner], [total_row]],
        colWidths=[7 * cm],
        hAlign="RIGHT",
    )
    story.append(totals_wrapper)

    # ── Notes & Payment ──
    if data.get("payment_method") or data.get("bank_account") or data.get("notes"):
        story.append(Spacer(1, 0.6 * cm))
        story.append(HRFlowable(width="100%", thickness=0.5, color=GRAY, spaceAfter=6))

    if data.get("payment_method"):
        story.append(Paragraph(f"<b>Forma de pago:</b> {data['payment_method']}", style_normal))
    if data.get("bank_account"):
        story.append(Paragraph(f"<b>Cuenta bancaria:</b> {data['bank_account']}", style_normal))
    if data.get("notes"):
        story.append(Spacer(1, 0.3 * cm))
        story.append(Paragraph(f"<b>Notas:</b> {data['notes']}", style_small))

    doc.build(story)
    buffer.seek(0)
    return buffer


# ─────────────────────────────────────────────
#  DOCX GENERATION
# ─────────────────────────────────────────────

def set_cell_bg(cell, hex_color):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tcPr.append(shd)


def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side in ["top", "left", "bottom", "right"]:
        border = OxmlElement(f"w:{side}")
        border.set(qn("w:val"), kwargs.get("val", "single"))
        border.set(qn("w:sz"), kwargs.get("sz", "4"))
        border.set(qn("w:color"), kwargs.get("color", "BFBFBF"))
        tcBorders.append(border)
    tcPr.append(tcBorders)


def generate_docx(data):
    doc = Document()

    # Page margins
    for section in doc.sections:
        section.top_margin = Cm(2)
        section.bottom_margin = Cm(2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)

    totals = calculate_totals(data["items"], data.get("tax_rate", 21), data.get("discount", 0))
    currency = data.get("currency", "€")

    PRIMARY_HEX = "1e3a5f"
    LIGHT_HEX = "f0f4f8"
    WHITE_HEX = "FFFFFF"

    # ── Header ──
    header_tbl = doc.add_table(rows=1, cols=2)
    header_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    header_tbl.style = "Table Grid"
    for cell in header_tbl.rows[0].cells:
        cell.paragraphs[0].clear()

    # Company name cell
    c_name = header_tbl.rows[0].cells[0]
    p = c_name.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(data["company_name"])
    run.bold = True
    run.font.size = Pt(18)
    run.font.color.rgb = RGBColor(0x1e, 0x3a, 0x5f)
    set_cell_bg(c_name, WHITE_HEX)

    # FACTURA cell
    c_invoice = header_tbl.rows[0].cells[1]
    p2 = c_invoice.paragraphs[0]
    p2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run2 = p2.add_run("FACTURA")
    run2.bold = True
    run2.font.size = Pt(22)
    run2.font.color.rgb = RGBColor(0x1e, 0x3a, 0x5f)
    set_cell_bg(c_invoice, WHITE_HEX)

    # Remove borders from header table
    for cell in header_tbl.rows[0].cells:
        tc = cell._tc
        tcPr = tc.get_or_add_tcPr()
        tcBorders = OxmlElement("w:tcBorders")
        for side in ["top", "left", "bottom", "right"]:
            border = OxmlElement(f"w:{side}")
            border.set(qn("w:val"), "none")
            tcBorders.append(border)
        tcPr.append(tcBorders)

    doc.add_paragraph()

    # ── Company & Invoice details ──
    info_tbl = doc.add_table(rows=1, cols=2)
    info_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    info_tbl.style = "Table Grid"

    company_cell = info_tbl.rows[0].cells[0]
    company_cell.paragraphs[0].clear()
    fields = [
        data.get("company_address", ""),
        data.get("company_city", ""),
        data.get("company_tax_id", ""),
        data.get("company_email", ""),
        data.get("company_phone", ""),
    ]
    for i, field in enumerate(filter(None, fields)):
        p = company_cell.paragraphs[0] if i == 0 else company_cell.add_paragraph()
        p.add_run(field).font.size = Pt(9)

    invoice_cell = info_tbl.rows[0].cells[1]
    invoice_cell.paragraphs[0].clear()
    inv_details = [
        ("Nº Factura", data.get("invoice_number", "")),
        ("Fecha emisión", data.get("issue_date", "")),
        ("Fecha vencimiento", data.get("due_date", "")),
    ]
    for i, (label, value) in enumerate(inv_details):
        p = invoice_cell.paragraphs[0] if i == 0 else invoice_cell.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        run_l = p.add_run(f"{label}: ")
        run_l.bold = True
        run_l.font.size = Pt(9)
        run_v = p.add_run(value)
        run_v.font.size = Pt(9)
    set_cell_bg(invoice_cell, LIGHT_HEX)

    doc.add_paragraph()

    # ── Client block ──
    client_tbl = doc.add_table(rows=2, cols=1)
    client_tbl.style = "Table Grid"
    client_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER

    header_cell = client_tbl.rows[0].cells[0]
    header_cell.paragraphs[0].clear()
    hp = header_cell.paragraphs[0]
    hr = hp.add_run("FACTURAR A:")
    hr.bold = True
    hr.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    hr.font.size = Pt(10)
    set_cell_bg(header_cell, PRIMARY_HEX)

    client_cell = client_tbl.rows[1].cells[0]
    client_cell.paragraphs[0].clear()
    client_fields = [
        (data.get("client_name", ""), True),
        (data.get("client_address", ""), False),
        (data.get("client_city", ""), False),
        (data.get("client_tax_id", ""), False),
        (data.get("client_email", ""), False),
    ]
    for i, (field, is_bold) in enumerate(filter(lambda x: x[0], client_fields)):
        p = client_cell.paragraphs[0] if i == 0 else client_cell.add_paragraph()
        r = p.add_run(field)
        r.bold = is_bold
        r.font.size = Pt(9)
    set_cell_bg(client_cell, LIGHT_HEX)

    doc.add_paragraph()

    # ── Items table ──
    col_count = 5
    items_tbl = doc.add_table(rows=1 + len(data["items"]), cols=col_count)
    items_tbl.style = "Table Grid"
    items_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER

    headers = ["#", "Descripción", "Cantidad", "Precio unit.", "Total"]
    aligns = [WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.LEFT,
              WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.RIGHT, WD_ALIGN_PARAGRAPH.RIGHT]

    for col_idx, (h, align) in enumerate(zip(headers, aligns)):
        cell = items_tbl.rows[0].cells[col_idx]
        cell.paragraphs[0].clear()
        p = cell.paragraphs[0]
        p.alignment = align
        r = p.add_run(h)
        r.bold = True
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        r.font.size = Pt(9)
        set_cell_bg(cell, PRIMARY_HEX)

    for row_idx, item in enumerate(data["items"]):
        qty = float(item["quantity"])
        price = float(item["unit_price"])
        line_total = qty * price
        row_data = [
            str(row_idx + 1),
            item["description"],
            str(qty).rstrip("0").rstrip("."),
            format_currency(price, currency),
            format_currency(line_total, currency),
        ]
        bg = LIGHT_HEX if row_idx % 2 == 0 else WHITE_HEX
        for col_idx, (value, align) in enumerate(zip(row_data, aligns)):
            cell = items_tbl.rows[row_idx + 1].cells[col_idx]
            cell.paragraphs[0].clear()
            p = cell.paragraphs[0]
            p.alignment = align
            r = p.add_run(value)
            r.font.size = Pt(9)
            set_cell_bg(cell, bg)

    doc.add_paragraph()

    # ── Totals ──
    totals_rows = [["Subtotal:", format_currency(totals["subtotal"], currency)]]
    if float(data.get("discount", 0)) > 0:
        totals_rows.append([f"Descuento ({data['discount']}%):", f"- {format_currency(totals['discount_amount'], currency)}"])
        totals_rows.append(["Base imponible:", format_currency(totals["taxable"], currency)])
    totals_rows.append([f"IVA ({data.get('tax_rate', 21)}%):", format_currency(totals["tax_amount"], currency)])

    totals_tbl = doc.add_table(rows=len(totals_rows) + 1, cols=2)
    totals_tbl.style = "Table Grid"
    totals_tbl.alignment = WD_TABLE_ALIGNMENT.RIGHT

    for i, (label, value) in enumerate(totals_rows):
        lc = totals_tbl.rows[i].cells[0]
        vc = totals_tbl.rows[i].cells[1]
        lc.paragraphs[0].clear()
        vc.paragraphs[0].clear()
        lc.paragraphs[0].add_run(label).font.size = Pt(9)
        vr = vc.paragraphs[0].add_run(value)
        vr.font.size = Pt(9)
        vc.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT

    # Total final row
    total_label_cell = totals_tbl.rows[-1].cells[0]
    total_value_cell = totals_tbl.rows[-1].cells[1]
    total_label_cell.paragraphs[0].clear()
    total_value_cell.paragraphs[0].clear()

    tlr = total_label_cell.paragraphs[0].add_run("TOTAL")
    tlr.bold = True
    tlr.font.size = Pt(11)
    tlr.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    set_cell_bg(total_label_cell, PRIMARY_HEX)

    tvr = total_value_cell.paragraphs[0].add_run(format_currency(totals["total"], currency))
    tvr.bold = True
    tvr.font.size = Pt(11)
    tvr.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    total_value_cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_cell_bg(total_value_cell, PRIMARY_HEX)

    # ── Notes ──
    if data.get("payment_method") or data.get("bank_account") or data.get("notes"):
        doc.add_paragraph()
        doc.add_paragraph("─" * 60)
    if data.get("payment_method"):
        p = doc.add_paragraph()
        p.add_run("Forma de pago: ").bold = True
        p.runs[-1] if p.runs else p.add_run("")
        # Rebuild properly
        p.clear()
        lb = p.add_run("Forma de pago: ")
        lb.bold = True
        lb.font.size = Pt(9)
        vb = p.add_run(data["payment_method"])
        vb.font.size = Pt(9)
    if data.get("bank_account"):
        p = doc.add_paragraph()
        lb = p.add_run("Cuenta bancaria: ")
        lb.bold = True
        lb.font.size = Pt(9)
        vb = p.add_run(data["bank_account"])
        vb.font.size = Pt(9)
    if data.get("notes"):
        p = doc.add_paragraph()
        lb = p.add_run("Notas: ")
        lb.bold = True
        lb.font.size = Pt(9)
        vb = p.add_run(data["notes"])
        vb.font.size = Pt(9)
        vb.font.color.rgb = RGBColor(0x6c, 0x75, 0x7d)

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer


# ─────────────────────────────────────────────
#  ROUTES
# ─────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data received"}), 400

    invoice_number = data.get("invoice_number", "FAC-001").replace("/", "-").replace("\\", "-")
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    base_name = f"factura_{invoice_number}_{timestamp}"

    try:
        pdf_buffer = generate_pdf(data)
        docx_buffer = generate_docx(data)

        pdf_path = os.path.join(OUTPUT_DIR, f"{base_name}.pdf")
        docx_path = os.path.join(OUTPUT_DIR, f"{base_name}.docx")

        with open(pdf_path, "wb") as f:
            f.write(pdf_buffer.getvalue())
        with open(docx_path, "wb") as f:
            f.write(docx_buffer.getvalue())

        return jsonify({
            "success": True,
            "pdf_file": f"{base_name}.pdf",
            "docx_file": f"{base_name}.docx",
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/download/<filename>")
def download(filename):
    safe_name = os.path.basename(filename)
    file_path = os.path.join(OUTPUT_DIR, safe_name)
    if not os.path.exists(file_path):
        return jsonify({"error": "File not found"}), 404
    mime = "application/pdf" if safe_name.endswith(".pdf") else \
           "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    return send_file(file_path, mimetype=mime, as_attachment=True, download_name=safe_name)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
