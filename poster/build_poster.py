#!/usr/bin/env python3
"""
build_poster.py  ->  poster-final.png  (same size as poster.png)

Inputs (same folder): poster.png, growth.png, trades.png, stats.png, mobile.png, logo.png
Needs: Pillow, numpy, opencv-python-headless, node + playwright (for HTML->PNG rendering)
Fonts: put Reem Kufi (600) + Cairo (variable) .ttf in ./fonts  (see fetch_fonts.sh)
"""
import os, subprocess, sys, glob
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
SS = 4                                   # supersampling for the warp / overlays
PLAYWRIGHT = os.environ.get("PLAYWRIGHT_JS", "/opt/node-tools/node_modules/playwright")

def font(pattern):
    f = sorted(glob.glob(pattern))
    if not f: sys.exit(f"font not found: {pattern}")
    return os.path.basename(f[0])

REEM = font("fonts/ReemKufi*tjhgEGE.ttf") if os.path.isdir("fonts") else None

def render(html, out, w, h, scale, transparent=False):
    js = f"""const {{chromium}}=require('{PLAYWRIGHT}');(async()=>{{const b=await chromium.launch();
    const p=await b.newPage({{viewport:{{width:{w},height:{h}}},deviceScaleFactor:{scale}}});
    await p.goto('file://'+require('path').resolve('{html}'));await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(300);await p.screenshot({{path:'{out}',omitBackground:{str(transparent).lower()}}});await b.close()}})()"""
    open("_render.js", "w").write(js)
    subprocess.run(["node", "_render.js"], check=True)

# ---------------------------------------------------------------- 1) mobile: hide account number
def prep_mobile():
    from PIL import ImageFilter
    im = Image.open("mobile.png").convert("RGB")
    im = im.crop((0, 292, im.width, 2545))                    # drop phone status bar / URL bar / toolbar
    box = (96, 1626 - 292, 270, 1680 - 292)                   # 003199
    reg = im.crop(box)
    small = reg.resize((max(1, reg.width // 28), max(1, reg.height // 28)), Image.BOX)
    im.paste(small.resize(reg.size, Image.NEAREST).filter(ImageFilter.GaussianBlur(6)), box[:2])
    im.save("mobile_clean.png")

# ---------------------------------------------------------------- 2) dashboard (HTML -> 6400x4000)
def build_dashboard():
    cairo = font("Cairo_*GA5W1Q.ttf")
    open("dash.html", "w").write(f"""<!doctype html><html lang="ar"><head><meta charset="utf-8"><style>
@font-face{{font-family:Cairo;src:url("{cairo}");font-weight:200 900}}
*{{box-sizing:border-box;margin:0}}
html,body{{width:3200px;height:2000px;background:#000;overflow:hidden;font-family:Cairo,sans-serif}}
.c{{position:absolute;overflow:hidden;border-radius:38px;background:#0a0a0c;box-shadow:inset 0 0 0 2px rgba(255,255,255,.09)}}
.c img{{position:absolute;left:0;top:0;width:100%}}
.c.mid img{{top:50%;transform:translateY(-50%)}}
h1{{position:absolute;right:56px;top:50px;color:#fff;font-weight:700;font-size:52px;direction:rtl}}
.line{{position:absolute;left:56px;right:56px;top:146px;height:2px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent)}}
</style></head><body>
<h1>لوحة التحكم</h1><div class="line"></div>
<div class="c" style="left:56px;top:182px;width:1004px;height:1762px;border-radius:52px"><img src="mobile_clean.png"></div>
<div class="c mid" style="left:1096px;top:182px;width:2048px;height:988px"><img src="growth.png"></div>
<div class="c" style="left:1096px;top:1206px;width:990px;height:738px"><img src="trades.png"></div>
<div class="c" style="left:2122px;top:1206px;width:1022px;height:738px"><img src="stats.png"></div>
</body></html>""")
    render("dash.html", "dash.png", 3200, 2000, 2)

# ---------------------------------------------------------------- 3) perspective warp onto the laptop
QUAD = np.float32([(199, 717), (656, 713), (754, 1058), (296, 1109)])   # TL TR BR BL (found by inspection)

def warp_screen(poster):
    H, W = poster.shape[:2]
    dash = cv2.cvtColor(cv2.imread("dash.png"), cv2.COLOR_BGR2RGB).astype(np.float32)
    dh, dw = dash.shape[:2]
    src = np.float32([(0, 0), (dw, 0), (dw, dh), (0, dh)])
    M = cv2.getPerspectiveTransform(src, QUAD * SS)
    big = cv2.warpPerspective(dash, M, (W * SS, H * SS), flags=cv2.INTER_AREA if False else cv2.INTER_CUBIC)
    # antialiased rounded quad mask
    m = np.zeros((H * SS, W * SS), np.uint8)
    cv2.fillConvexPoly(m, np.round(QUAD * SS).astype(np.int32), 255)
    r = 2 * SS                                   # shrink slightly so the bezel edge stays original
    m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    m = cv2.GaussianBlur(m, (0, 0), SS * 0.6)
    # very light glass reflection: soft diagonal band + faint top sheen, in screen space
    yy, xx = np.mgrid[0:H * SS, 0:W * SS].astype(np.float32)
    u = (xx - QUAD[0][0] * SS) / (QUAD[2][0] - QUAD[0][0]) / SS        # rough 0..1 across
    v = (yy - QUAD[0][1] * SS) / (QUAD[2][1] - QUAD[0][1]) / SS
    d = (u * 0.8 + v * 0.55) - 0.62
    band = np.exp(-(d / 0.07) ** 2) * 0.050 + np.exp(-((d - 0.16) / 0.025) ** 2) * 0.020
    sheen = np.clip(1 - v * 1.6, 0, 1) * 0.018
    refl = (band + sheen)[..., None]
    big = big * (1 - refl) + 255 * refl
    sm = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
    return sm(big), sm(m.astype(np.float32) / 255)[..., None]

# ---------------------------------------------------------------- 4) clean old logo + handle
# Each old frame is removed by interpolating the clean background rows above/below it along the
# slant of the green ribbon (the ribbon passes behind the handle frame), then re-adding film grain.
OLD_BOXES = [(62, 64, 316, 131), (896, 64, 1224, 131)]   # x0,y0,x1,y1 (frame + glow margin)
SLANT = 0.32                                              # ribbon x-shift per px of y
YT, YB = 59, 135                                          # clean sample rows above / below

def clean(poster):
    H, W = poster.shape[:2]
    out = poster.copy()
    rng = np.random.default_rng(7)
    top = poster[YT - 2:YT + 1].mean(0)          # (W,3)
    bot = poster[YB:YB + 3].mean(0)
    xs = np.arange(W, dtype=np.float32)
    def row(prof, shift):
        return np.stack([np.interp(xs - shift, xs, prof[:, c]) for c in range(3)], -1)
    for x0, y0, x1, y1 in OLD_BOXES:
        for y in range(y0, y1):
            t = (y - YT) / (YB - YT)
            v = (1 - t) * row(top, SLANT * (y - YT)) + t * row(bot, -SLANT * (YB - y))
            seg = v[x0:x1] + rng.normal(0, 0.8, (x1 - x0, 3))
            fx = np.ones(x1 - x0, np.float32)           # feather the left/right seam
            k = min(3, x1 - x0)
            fx[:k] = np.linspace(0.25, 1, k); fx[-k:] = np.linspace(1, 0.25, k)
            fy = min(1.0, (y - y0 + 1) / 3, (y1 - y) / 3)
            w = (fx * fy)[:, None]
            out[y, x0:x1] = out[y, x0:x1] * (1 - w) + seg * w
    return out

# ---------------------------------------------------------------- 5) new logo + handle overlay
def build_overlay(W, H):
    has_logo = os.path.exists("logo.png")
    inner = ('<img src="logo.png" style="width:100%;height:100%;object-fit:cover;border-radius:50%">' if has_logo else
             '<div class="mono">ن</div>')
    TG = ('<svg viewBox="0 0 24 24" width="30" height="30"><path fill="#fff" d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 '
          '13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 '
          '1.93c-.23.23-.42.42-.83.42z"/></svg>')
    open("overlay.html", "w").write(f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:RK;src:url("fonts/{REEM}");font-weight:600}}
*{{box-sizing:border-box;margin:0}}
html,body{{width:{W}px;height:{H}px;background:transparent;overflow:hidden}}
.logo{{position:absolute;left:66px;top:66px;display:flex;align-items:center;gap:13px;direction:ltr}}
.ring{{width:58px;height:58px;border-radius:50%;padding:2.5px;background:#06130d;border:2px solid #34e29a;
  box-shadow:0 0 10px rgba(52,226,154,.55),0 0 22px rgba(52,226,154,.22),inset 0 0 8px rgba(52,226,154,.25)}}
.mono{{width:100%;height:100%;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 35% 30%,#0f6b48,#07261a);color:#fff;font:600 34px/1 RK;padding-bottom:5px}}
.txt{{display:flex;flex-direction:column;align-items:center;gap:3px}}
.ar{{font:600 35px/1.1 RK;color:#fff;letter-spacing:.3px;text-shadow:0 1px 8px rgba(0,0,0,.6)}}
.ar b{{color:#3be59f;font-weight:600}}
.en{{font:600 11px/1 'RK',sans-serif;color:#3be59f;letter-spacing:5.2px;padding-left:5px;text-shadow:0 1px 6px rgba(0,0,0,.6)}}
.handle{{position:absolute;right:62px;bottom:48px;display:flex;align-items:center;gap:10px;direction:ltr;
  color:#fff;font:600 27px/1 RK;letter-spacing:.3px;text-shadow:0 1px 8px rgba(0,0,0,.7)}}
</style></head><body>
<div class="logo"><div class="ring">{inner}</div>
 <div class="txt"><div class="ar">إدارة النهضة</div><div class="en">AL NAHDA FOREX</div></div></div>
<div class="handle">{TG}<span>@Anas_Ryan_FX</span></div>
</body></html>""")
    render("overlay.html", "overlay.png", W, H, SS, transparent=True)
    ov = cv2.imread("overlay.png", cv2.IMREAD_UNCHANGED).astype(np.float32)
    ov = cv2.resize(ov, (W, H), interpolation=cv2.INTER_AREA)
    rgb = cv2.cvtColor(ov[..., :3].astype(np.uint8), cv2.COLOR_BGR2RGB).astype(np.float32)
    return rgb, ov[..., 3:4] / 255

def main():
    np.random.seed(1)
    poster = np.asarray(Image.open("poster.png").convert("RGB")).astype(np.float32)
    H, W = poster.shape[:2]
    prep_mobile(); build_dashboard()
    out = clean(poster)
    scr, a = warp_screen(poster)
    out = out * (1 - a) + scr * a
    # keep original notch / camera area of the laptop on top of the dashboard
    nx0, ny0, nx1, ny1 = 410, 710, 476, 726
    nm = np.zeros((H, W), np.float32); nm[ny0:ny1, nx0:nx1] = 1
    nm = cv2.GaussianBlur(nm, (0, 0), 1.5)[..., None] * (a > 0.5)
    out = out * (1 - nm) + poster * nm
    rgb, oa = build_overlay(W, H)
    out = out * (1 - oa) + rgb * oa
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save("poster-final.png", optimize=True)
    print("saved poster-final.png", (W, H))

if __name__ == "__main__":
    main()
