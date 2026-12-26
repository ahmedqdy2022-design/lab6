// Lab 6: image filters in AssemblyScript (compiled to WebAssembly).
// Works directly on raw RGBA bytes in linear memory, using pointers given by JavaScript.

// Grayscale, in place. `pixels` = width * height.
export function grayscale(ptr: usize, pixels: i32): void {
  for (let i = 0; i < pixels; i++) {
    const p = ptr + ((<usize>i) << 2);
    const r = <u32>load<u8>(p);
    const g = <u32>load<u8>(p + 1);
    const b = <u32>load<u8>(p + 2);
    const y = <u8>((77 * r + 150 * g + 29 * b) >> 8);
    store<u8>(p, y);
    store<u8>(p + 1, y);
    store<u8>(p + 2, y);
  }
}

// Separable box blur with edge clamping: horizontal pass src -> tmp, vertical pass tmp -> dst.
export function blur(src: usize, tmp: usize, dst: usize, w: i32, h: i32, r: i32): void {
  const n = <u32>(2 * r + 1);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr: u32 = 0;
      let sg: u32 = 0;
      let sb: u32 = 0;
      for (let k = -r; k <= r; k++) {
        let xx = x + k;
        if (xx < 0) xx = 0;
        else if (xx >= w) xx = w - 1;
        const p = src + ((<usize>(y * w + xx)) << 2);
        sr += <u32>load<u8>(p);
        sg += <u32>load<u8>(p + 1);
        sb += <u32>load<u8>(p + 2);
      }
      const q = tmp + ((<usize>(y * w + x)) << 2);
      store<u8>(q, <u8>(sr / n));
      store<u8>(q + 1, <u8>(sg / n));
      store<u8>(q + 2, <u8>(sb / n));
      store<u8>(q + 3, 255);
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr: u32 = 0;
      let sg: u32 = 0;
      let sb: u32 = 0;
      for (let k = -r; k <= r; k++) {
        let yy = y + k;
        if (yy < 0) yy = 0;
        else if (yy >= h) yy = h - 1;
        const p = tmp + ((<usize>(yy * w + x)) << 2);
        sr += <u32>load<u8>(p);
        sg += <u32>load<u8>(p + 1);
        sb += <u32>load<u8>(p + 2);
      }
      const q = dst + ((<usize>(y * w + x)) << 2);
      store<u8>(q, <u8>(sr / n));
      store<u8>(q + 1, <u8>(sg / n));
      store<u8>(q + 2, <u8>(sb / n));
      store<u8>(q + 3, 255);
    }
  }
}
