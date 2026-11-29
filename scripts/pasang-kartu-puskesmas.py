#!/usr/bin/env python3
"""Pasang empat gambar kartu dari ~/Music/ok ke Portal Ile Bura, lalu push GitHub.

Memerlukan Python 3 dan salah satu: Pillow atau ffmpeg.
Tidak mengambil atau mengunggah foto lain dari folder.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path.home() / "Proyek" / "K3-Active-Break"
SOURCE = Path.home() / "Music" / "ok"
PORTAL = ROOT / "portal"
ASSETS = PORTAL / "assets" / "cards"
SPEC = [
    ("layanan-kesehatan", lambda n: "layanan" in n, "layanan", "Layanan Kesehatan", "Lihat jenis pelayanan dan klaster"),
    ("cek-kesehatan-gratis", lambda n: "cek" in n and "gratis" in n, "ckg", "Cek Kesehatan Gratis", "Jadwal dan informasi CKG"),
    ("jkn-kis", lambda n: "kis" in n or "jkn" in n, "jkn", "JKN / KIS", "Informasi jaminan kesehatan"),
    ("suara-masyarakat", lambda n: "suara" in n, "suara", "Suara Masyarakat", "Survei, saran dan pengaduan"),
]

def run(*args):
    print(">", " ".join(str(a) for a in args), flush=True)
    return subprocess.run([str(a) for a in args], cwd=ROOT, check=True)

def stop(message):
    sys.exit("GAGAL: " + message)

def convert_png(src, dest):
    try:
        from PIL import Image, ImageOps
        with Image.open(src) as opened:
            im = ImageOps.exif_transpose(opened)
            im.thumbnail((850, 1300), Image.Resampling.LANCZOS)
            if im.mode not in ("RGB", "RGBA"):
                im = im.convert("RGB")
            im.save(dest, "WEBP", quality=83, method=6)
        return
    except ImportError:
        pass
    if not shutil.which("ffmpeg"):
        stop("Diperlukan ffmpeg. Jalankan: sudo apt install ffmpeg")
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-i", src, "-frames:v", "1",
        "-vf", "scale=850:1300:force_original_aspect_ratio=decrease",
        "-c:v", "libwebp", "-q:v", "83", dest)

def main():
    if not ROOT.is_dir() or not (ROOT / ".git").exists():
        stop("Repositori tidak ditemukan: " + str(ROOT))
    if not SOURCE.is_dir():
        stop("Folder gambar tidak ditemukan: " + str(SOURCE))
    for target in ("app.js", "theme-blue.css", "index.html", "sw.js"):
        if not (PORTAL / target).exists():
            stop("Berkas situs tidak ditemukan: portal/" + target)

    files = [p for p in SOURCE.iterdir() if p.is_file() and p.suffix.lower() == ".png"]
    selections = []
    for basename, matcher, route, title, desc in SPEC:
        found = [p for p in files if matcher(p.stem.strip().lower())]
        if len(found) != 1:
            stop("Harus ada tepat satu PNG untuk " + title +
                 "; ditemukan: " + (", ".join(p.name for p in found) or "tidak ada"))
        selections.append((basename, found[0], route, title, desc))
    print("Ditemukan 4 gambar asli pada " + str(SOURCE))
    for _, src, _, _, _ in selections:
        print(" -", src.name)

    # Jangan menghapus atau mengesampingkan perubahan situs yang belum di-commit.
    changed = subprocess.check_output(
        ["git", "status", "--porcelain", "--",
         "portal/app.js", "portal/theme-blue.css", "portal/index.html", "portal/sw.js"],
        cwd=ROOT, text=True).strip()
    if changed:
        stop("Ada perubahan lokal pada file situs. Simpan/commit perubahan itu dahulu:\n" + changed)

    ASSETS.mkdir(parents=True, exist_ok=True)
    for basename, source, _, _, _ in selections:
        dest = ASSETS / (basename + ".webp")
        convert_png(source, dest)
        print("WebP:", dest.name, "=", round(dest.stat().st_size / 1024), "KB")

    app = (PORTAL / "app.js").read_text(encoding="utf-8")
    cards = []
    for basename, _, route, title, desc in selections:
        cards.append(
            '<a class="photo-service-card" href="#/' + route + '" '
            'aria-label="' + title + ': ' + desc + '">'
            '<img src="assets/cards/' + basename + '.webp" alt="' + title + '. ' + desc + '" '
            'loading="lazy" decoding="async" width="850" height="1275">'
            '</a>'
        )
    replacement = (
        '<section class="home-quick home-visual-cards" aria-label="Layanan utama Puskesmas">'
        '<div class="wide">'
        '<div class="photo-service-grid">' + ''.join(cards) + '</div>'
        '</div></section>'
    )
    if "home-visual-cards" not in app:
        regex = r'<section class="home-quick"><div class="wide quick-row">.*?</div></section>'
        app, count = re.subn(regex, lambda _: replacement, app, count=1, flags=re.DOTALL)
        if count != 1:
            stop("Blok empat kartu di app.js tidak ditemukan. Tidak mengubah kode agar tetap aman.")
    (PORTAL / "app.js").write_text(app, encoding="utf-8")

    css = (PORTAL / "theme-blue.css").read_text(encoding="utf-8")
    css_marker = "/* Kartu layanan foto asli (pemasangan lokal) */"
    new_css = '''
/* Kartu layanan foto asli (pemasangan lokal) */
.home-quick.home-visual-cards{
    margin:0;padding:28px 0 38px;
    background:linear-gradient(180deg,#f2f9ff 0%,#ffffff 100%);
    transform:none;position:relative;z-index:2;
}
.home-visual-cards .photo-service-grid{
    display:grid;grid-template-columns:repeat(4,minmax(0,1fr));
    gap:18px;align-items:stretch;
}
.home-visual-cards .photo-service-card{
    min-width:0;display:block;overflow:hidden;border-radius:23px;
    background:#fff;border:1px solid #d9ecfa;
    box-shadow:0 14px 34px rgba(17,91,151,.13);
    transition:transform .2s ease,box-shadow .2s ease;
}
.home-visual-cards .photo-service-card:hover,
.home-visual-cards .photo-service-card:focus-visible{
    transform:translateY(-5px);
    box-shadow:0 20px 42px rgba(17,91,151,.2);
}
.home-visual-cards .photo-service-card img{
    width:100%;height:auto;display:block;
    aspect-ratio:2 / 3;object-fit:contain;
}
@media(max-width:900px){
    .home-visual-cards .photo-service-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
}
@media(max-width:550px){
    .home-quick.home-visual-cards{padding:20px 0 30px}
    .home-visual-cards .photo-service-grid{grid-template-columns:1fr;gap:18px;max-width:430px;margin:0 auto}
}
@media(prefers-reduced-motion:reduce){
    .home-visual-cards .photo-service-card{transition:none}
}
'''
    if css_marker not in css:
        (PORTAL / "theme-blue.css").write_text(css + new_css, encoding="utf-8")

    index = (PORTAL / "index.html").read_text(encoding="utf-8")
    index = re.sub(r'theme-blue\.css\?v=[^"]+', 'theme-blue.css?v=kartu-foto-1', index, count=1)
    index = re.sub(r'app\.js\?v=[^"]+', 'app.js?v=kartu-foto-1', index, count=1)
    (PORTAL / "index.html").write_text(index, encoding="utf-8")

    sw = (PORTAL / "sw.js").read_text(encoding="utf-8")
    sw = re.sub(r"const CACHE='[^']+';", "const CACHE='ile-bura-portal-kartu-foto-v1';", sw, count=1)
    sw = re.sub(r'theme-blue\.css\?v=[^' + "'" + r']+', 'theme-blue.css?v=kartu-foto-1', sw, count=1)
    sw = re.sub(r'app\.js\?v=[^' + "'" + r']+', 'app.js?v=kartu-foto-1', sw, count=1)
    marker = "'./assets/icon.svg',"
    if "'./assets/cards/layanan-kesehatan.webp'" not in sw:
        if marker not in sw:
            stop("Daftar aset service worker berubah; perlu pemeriksaan manual.")
        addition = "".join("'./assets/cards/" + basename + ".webp'," for basename, *_ in selections)
        sw = sw.replace(marker, marker + addition, 1)
    (PORTAL / "sw.js").write_text(sw, encoding="utf-8")

    targets = ["portal/app.js", "portal/index.html", "portal/theme-blue.css", "portal/sw.js",
               "portal/assets/cards"]
    run("git", "add", "--", *targets)
    status = subprocess.check_output(["git", "diff", "--cached", "--stat"], cwd=ROOT, text=True)
    print("\nPerubahan siap:", status)
    if not status.strip():
        print("Tidak ada perubahan baru.")
        return
    # Hanya commit file portal yang dipilih, agar pekerjaan pengguna lain tidak ikut ter-commit.
    run("git", "commit", "-m", "Pasang empat kartu foto layanan Puskesmas Ile Bura", "--", *targets)
    run("git", "push", "origin", "main")
    print("\nBERHASIL. Empat gambar sudah dikompres dan dikirim ke GitHub.")
    print("Buka https://arywelan320-hub.github.io/k3-active-break-ile-bura/portal/")
    print("Jika tampilan lama: tekan Ctrl+Shift+R di Chrome.")

if __name__ == "__main__":
    main()
