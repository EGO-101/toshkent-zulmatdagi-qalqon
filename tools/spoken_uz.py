"""Qisqartma va raqamlarni o'zbekcha o'qiladigan matnga aylantiradi (make_voice*.py uchun)."""
import re

# Qisqartmalar va belgilar o'qilishi (tartib muhim: uzunlari oldin)
SPOKEN = [
    ("Suv tashuvchi sisternalar va non/", "Suv sisternalari, non/"),
    ("102/112 va Axborot", "Bir yuz ikki, bir yuz o‘n ikki va axborot"),
    ("Monitor (Read-Only):", "Kuzatuv monitori:"),
    ("Shimoliy/Janubiy", "Shimoliy va Janubiy"),
    ("Qodiriya/Bo‘zsuv", "Qodiriya va Bo‘zsuv"),
    ("non/oziq-ovqat", "non va oziq-ovqat"),
    ("AYoQSh va metan (AGNKSh)", "Benzin va metan"),
    ("102/112", "bir yuz ikki va bir yuz o‘n ikki"),
    ("104/FVV", "gaz xizmati va FVV"),
    ("ta 103 tez yordam", "ta tez yordam mashinasi"),
    ("PQ-314 qarori", "Uch yuz o‘n to‘rtinchi qaror bo‘yicha amalingiz"),
    ("Qorasuv-6", "Qorasuv olti"),
    ("-10°C", "minus o‘n daraja"),
    ("60+ nafar", "oltmishdan ortiq"),
    ("suv sisternalari va non", "suv sisternalari, non"),
    ("issiq avtobus va 103", "issiq avtobus va tez yordam"),
    ("SSV dizel", "Sog‘liqni saqlash dizel"),
    ("60+", "oltmishdan ortiq"),
    ("5–6 nafar", "besh-olti nafar"),
    ("4-son", "to‘rtinchi son"),
    ("4-klinikada", "to‘rtinchi klinikada"),
    ("1-xabar", "birinchi xabar"),
    ("1-rasmiy", "Birinchi rasmiy"),
    ("2-blekaut", "ikkinchi blekaut"),
    ("220 kV", "ikki yuz yigirma kilovoltli"),
    ("3 km ga", "uch kilometrga"),
    ("R2 markaziy", "Yo‘l harakati xizmati markaziy"),
    ("R3 suv", "Axborot xizmati suv"),
    ("«104» gaz", "gaz"),
    ("RSHTYoIM", "shoshilinch tibbiy yordam markazi"),
    ("IIBB", "Shahar ichki ishlar bosh boshqarmasi"),
    ("YHXB", "Yo‘l harakati xavfsizligi"),
    ("IIO", "ichki ishlar"),
    ("FVV", "qutqaruv xizmati"),
    ("SSV", "sog‘liqni saqlash"),
    ("YPX", "yo‘l patruli"),
    ("PPX", "patrul xizmati"),
    ("JXX", "jamoat xavfsizligi"),
    ("HET", "elektr tarmoqlari"),
    ("SES", "sanitariya xizmati"),
    ("GES", "gidroelektr stansiyasi"),
    ("SOS", "yordam chaqiruvi"),
    ("TETRA", "Tetra"),
    ("Anti-feyk", "Feykka qarshi"),
    (" + ", " va "),
    ("112", "bir yuz o‘n ikki"),
    ("102", "bir yuz ikki"),
    ("103", "bir yuz uch"),
]


def spoken(text: str) -> str:
    for a, b in SPOKEN:
        text = text.replace(a, b)
    text = re.sub(r"(\d+)%", r"\1 foiz", text)
    text = re.sub(r"[«»]", "", text)
    text = text.replace(";", ",").replace("—", ",").replace("(", ", ").replace(")", "")
    # qo'shimchalar ajralib qolmasin: "foiz ga" -> "foizga"
    text = re.sub(r"(foiz|ikki|olti) (ga|da|ni)\b", r"\1\2", text)
    text = re.sub(r"\s+", " ", text).replace(" ,", ",").strip()
    return re.sub(r"(^|[.!?:] )(\w)", lambda m: m.group(1) + m.group(2).upper(), text)
