"""Các hàm tiện ích mở rộng cho hệ thống Lặng Studio."""


def normalize_keyword(text: str) -> str:
    return (text or "").strip().lower().lstrip("#")


def filter_products(products: list, keyword: str = "", group: str = "all", stock: str = "all") -> list:
    kw = normalize_keyword(keyword)
    result = []
    for p in products:
        if group != "all" and p.get("nhom") != group:
            continue
        ton = int(p.get("ton", 0) or 0)
        if stock == "in" and ton <= 0:
            continue
        if stock == "out" and ton > 0:
            continue
        if kw:
            name = str(p.get("ten", "")).lower()
            pid = str(p.get("id", ""))
            if kw not in name and kw != pid:
                continue
        result.append(p)
    return result


def calculate_order_total(items: list, products: list, voucher_code: str = "", vouchers: list = None) -> dict:
    vouchers = vouchers or []
    pmap = {int(p.get("id", 0)): p for p in products}
    sub = 0
    for it in items:
        p = pmap.get(int(it.get("id", 0)))
        if p:
            sub += int(p.get("gia", 0)) * int(it.get("sl", it.get("q", 0)))
    free_ship = sub >= 1500000
    disc = 0
    applied = ""
    code = (voucher_code or "").strip().upper()
    for v in vouchers:
        if v.get("active") is False:
            continue
        if str(v.get("code", "")).upper() == code and sub >= int(v.get("min", 0) or 0):
            applied = code
            vtype = v.get("type")
            val = int(v.get("value", 0) or 0)
            if vtype == "percent":
                disc = round(sub * val / 100)
            elif vtype == "amount":
                disc = min(sub, val)
            elif vtype == "freeship":
                free_ship = True
            break
    ship = 0 if (sub == 0 or free_ship) else 35000
    return {
        "sub": sub,
        "disc": disc,
        "ship": ship,
        "total": max(0, sub - disc + ship),
        "applied": applied,
    }
