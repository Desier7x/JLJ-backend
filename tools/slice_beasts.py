"""
把「灵兽拼图」自动切成一只一只的透明底 PNG。

思路：
1. 近白像素视为候选背景；
2. 从图片四条边界 flood-fill，只有和边界连通的近白才算“外部背景”
   （这样白鹤/天鹅这类身体是白色、但被包在轮廓内部的白不会被抠掉）；
3. 前景 = 非外部背景，做连通域标注，每个连通块就是一只灵兽；
4. 过滤掉太小的碎块，按 bbox 裁切，alpha 用前景 mask。

用法：
    python3 tools/slice_beasts.py 灵兽图.png tools/beast_slices
"""
import sys
import os
import numpy as np
from PIL import Image
from scipy import ndimage

WHITE_THRESH = 238      # RGB 三通道都 >= 该值算“近白”
MIN_AREA = 1500         # 小于该像素面积的连通块丢弃（噪点/碎屑）
PAD = 6                 # 裁切时四周留白边距（像素）


def main(src_path, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    img = Image.open(src_path).convert("RGB")
    arr = np.asarray(img)
    h, w = arr.shape[:2]

    near_white = (arr[:, :, 0] >= WHITE_THRESH) & \
                 (arr[:, :, 1] >= WHITE_THRESH) & \
                 (arr[:, :, 2] >= WHITE_THRESH)

    # 从边界 flood-fill 近白，得到“外部背景”
    white_lbl, n_white = ndimage.label(near_white)
    border_labels = set(white_lbl[0, :]) | set(white_lbl[-1, :]) | \
                    set(white_lbl[:, 0]) | set(white_lbl[:, -1])
    border_labels.discard(0)
    outside_bg = np.isin(white_lbl, list(border_labels))

    foreground = ~outside_bg

    # 前景连通域 = 一只只灵兽
    fg_lbl, n_fg = ndimage.label(foreground)
    slices = ndimage.find_objects(fg_lbl)

    saved = []
    idx = 0
    for label_id, sl in enumerate(slices, start=1):
        if sl is None:
            continue
        region = (fg_lbl[sl] == label_id)
        area = int(region.sum())
        if area < MIN_AREA:
            continue

        y0, y1 = sl[0].start, sl[0].stop
        x0, x1 = sl[1].start, sl[1].stop
        # 加 padding
        yy0 = max(0, y0 - PAD); yy1 = min(h, y1 + PAD)
        xx0 = max(0, x0 - PAD); xx1 = min(w, x1 + PAD)

        crop_rgb = arr[yy0:yy1, xx0:xx1]
        # alpha：该块的前景像素才不透明
        crop_mask = (fg_lbl[yy0:yy1, xx0:xx1] == label_id)
        alpha = np.where(crop_mask, 255, 0).astype(np.uint8)

        rgba = np.dstack([crop_rgb, alpha])
        out = Image.fromarray(rgba, "RGBA")
        idx += 1
        name = f"beast_{idx:02d}.png"
        out.save(os.path.join(out_dir, name))
        saved.append((name, xx1 - xx0, yy1 - yy0, area, x0, y0))

    # 按位置（行、列）排序输出清单，方便肉眼核对
    saved_sorted = sorted(saved, key=lambda r: (round(r[5] / 120), r[4]))
    print(f"源图 {w}x{h}，切出 {len(saved)} 块（面积>={MIN_AREA}）：")
    for name, cw, ch, area, x, y in saved_sorted:
        print(f"  {name:14s} 尺寸 {cw:4d}x{ch:4d}  面积 {area:6d}  位置(x={x:4d},y={y:4d})")
    print(f"\n输出目录：{out_dir}")


if __name__ == "__main__":
    src = sys.argv[1] if len(sys.argv) > 1 else "灵兽图.png"
    out = sys.argv[2] if len(sys.argv) > 2 else "tools/beast_slices"
    main(src, out)
